/* Safecracker engine. A safe has a 3-dial code (digits 1-5) and some sensors.
   Each sensor looks at one fact about a code. Given a try, it says whether the
   try and the real code are the SAME on that fact. */
const Safe = (() => {
  const D = ['left', 'middle', 'right'], N = ['no', 'one', 'two', 'three'];
  const codes = [];
  for (let a = 1; a < 6; a++) for (let b = 1; b < 6; b++) for (let c = 1; c < 6; c++) codes.push([a, b, c]);
  const sign = n => n < 0 ? 0 : n ? 2 : 1;
  const facts = {};
  // id, tier, what the player reads, function to an answer index, phrase for each answer, short options line
  const add = (id, tier, name, f, say, opts) => facts[id] = { id, tier, name, f, say, opts };
  const C = D.map(d => d[0].toUpperCase() + d.slice(1));
  D.forEach((d, i) => {
    for (const n of [2, 3, 4]) add(`v${i}${n}`, 1, `${C[i]} dial compared with ${n}`, c => sign(c[i] - n),
      [`the ${d} dial is below ${n}`, `the ${d} dial is ${n}`, `the ${d} dial is above ${n}`], `below ${n} / is ${n} / above ${n}`);
    add(`e${i}`, 1, `${C[i]} dial: even or odd?`, c => c[i] % 2, [`the ${d} dial is even`, `the ${d} dial is odd`], 'even / odd');
  });
  for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) {
    add(`c${i}${j}`, 1, `${C[i]} dial compared with ${D[j]} dial`, c => sign(c[i] - c[j]),
      [`the ${D[i]} dial is lower than the ${D[j]}`, `the ${D[i]} and ${D[j]} dials match`, `the ${D[i]} dial is higher than the ${D[j]}`], 'lower / equal / higher');
    add(`p${i}${j}`, 2, `${C[i]} + ${D[j]} compared with 6`, c => sign(c[i] + c[j] - 6),
      [`${D[i]} plus ${D[j]} is less than 6`, `${D[i]} plus ${D[j]} is exactly 6`, `${D[i]} plus ${D[j]} is more than 6`], 'below 6 / is 6 / above 6');
  }
  for (const n of [1, 2, 3, 4, 5]) add(`n${n}`, 2, `How many ${n}s in the code?`, c => c.filter(x => x === n).length,
    N.map((w, k) => `the code has ${w} ${n}${k === 1 ? '' : 's'}`), 'none / one / two / three');
  add('ev', 2, 'How many even digits?', c => c.filter(x => x % 2 === 0).length,
    N.map((w, k) => `the code has ${w} even digit${k === 1 ? '' : 's'}`), 'none / one / two / three');
  add('se', 2, 'All three dials added up: even or odd?', c => (c[0] + c[1] + c[2]) % 2, ['the total is even', 'the total is odd'], 'even / odd');
  for (const n of [8, 9, 10]) add(`s${n}`, 2, `All three dials added up, compared with ${n}`, c => sign(c[0] + c[1] + c[2] - n),
    [`the total is below ${n}`, `the total is ${n}`, `the total is above ${n}`], `below ${n} / is ${n} / above ${n}`);
  const lone = pick => c => { const m = pick(...c), at = c.filter(x => x === m).length; return at > 1 ? 3 : c.indexOf(m); };
  add('hi', 3, 'Which dial is the highest?', lone(Math.max), [...D.map(d => `the ${d} dial is the highest`), 'there is a tie for highest'], 'left / middle / right / tie');
  add('lo', 3, 'Which dial is the lowest?', lone(Math.min), [...D.map(d => `the ${d} dial is the lowest`), 'there is a tie for lowest'], 'left / middle / right / tie');
  add('rp', 3, 'Does any digit repeat?', c => new Set(c).size - 1, ['all three digits match', 'exactly two digits match', 'all three digits are different'], 'all match / a pair / all different');
  add('or', 3, 'Do the dials climb, fall or neither, from left to right?', c => c[0] < c[1] && c[1] < c[2] ? 0 : c[0] > c[1] && c[1] > c[2] ? 1 : 2,
    ['the dials climb from left to right', 'the dials fall from left to right', 'the dials neither climb nor fall steadily'], 'climb / fall / neither');

  const ids = Object.keys(facts), val = {};
  for (const id of ids) val[id] = codes.map(facts[id].f);
  const LEVELS = {
    1: { sensors: 3, tiers: [1], double: false }, 2: { sensors: 4, tiers: [1, 2], double: false },
    3: { sensors: 5, tiers: [2, 3], double: false }, 4: { sensors: 4, tiers: [1, 2, 3], double: true }
  };
  const rnd = n => Math.floor(Math.random() * n), at = c => (c[0] - 1) * 25 + (c[1] - 1) * 5 + c[2] - 1;
  const matching = (list, s) => codes.filter((_, i) => list.every(id => val[id][i] === val[id][s]));
  // A sensor says yes when the try and the real code agree on the fact it watches.
  const ask = (sensor, code, secret) => { const v = val[sensor.facts[sensor.real]]; return v[at(code)] === v[at(secret)]; };

  // All (code, which-fact-is-live) stories that fit every answer so far.
  function stories(sensors, log) {
    const out = [], k = sensors.length;
    const opts = sensors.map((s, i) => s.facts.map(id => ({ id, tests: log.filter(t => t.sensor === i).map(t => [val[id][at(t.code)], t.yes]) })));
    for (let i = 0; i < 125; i++) {
      const ok = opts.map(o => o.map((x, j) => x.tests.every(([v, y]) => (v === val[x.id][i]) === y) ? j : -1).filter(j => j >= 0));
      if (ok.some(o => !o.length)) continue;
      const walk = (n, pick) => { if (n === k) out.push({ i, pick }); else for (const j of ok[n]) walk(n + 1, [...pick, j]); };
      walk(0, []);
    }
    return out;
  }
  const possible = (sensors, log) => [...new Set(stories(sensors, log).map(s => s.i))].map(i => codes[i]);

  // A careful player: how many tries does it need to pin the code down?
  function par(sensors, secret) {
    const log = [], k = sensors.length, trios = [];
    for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) for (let c = b + 1; c < k; c++) trios.push([a, b, c]);
    for (let tries = 1; tries < 12; tries++) {
      const st = stories(sensors, log);
      if (new Set(st.map(s => s.i)).size === 1) return tries - 1;
      let best = Infinity, move = null;
      for (let g = 0; g < 125; g++) {
        const sig = st.map(s => { let m = 0; for (let n = 0; n < k; n++) { const v = val[sensors[n].facts[s.pick[n]]]; if (v[g] === v[s.i]) m |= 1 << n; } return m; });
        for (const t of trios) {
          const n = Array(8).fill(0); for (const m of sig) n[(m >> t[0] & 1) | (m >> t[1] & 1) << 1 | (m >> t[2] & 1) << 2]++;
          const score = n.reduce((a, x) => a + x * x, 0); if (score < best) { best = score; move = [codes[g], t]; }
        }
      }
      for (const n of move[1]) log.push({ code: move[0], sensor: n, yes: ask(sensors[n], move[0], secret) });
    }
    return 12;
  }

  function generate(level) {
    const L = LEVELS[level], pool = ids.filter(id => L.tiers.includes(facts[id].tier));
    for (;;) {
      const s = rnd(125), pick = [];
      while (pick.length < L.sensors) { const id = pool[rnd(pool.length)]; if (!pick.some(p => p === id || (p[0] === 'v' && p.slice(0, 2) === id.slice(0, 2)))) pick.push(id); }
      if (matching(pick, s).length !== 1) continue;
      if (pick.some((_, i) => matching(pick.filter((_, j) => j !== i), s).length === 1)) continue;
      const used = new Set(pick);
      const sensors = pick.map(id => {
        if (!L.double) return { facts: [id], real: 0 };
        let other; do other = pool[rnd(pool.length)]; while (used.has(other)); used.add(other);
        const real = rnd(2); return { facts: real ? [other, id] : [id, other], real };
      });
      return { level, sensors, secret: codes[s], par: par(sensors, codes[s]) };
    }
  }
  return { generate, ask, possible, facts, codes };
})();
if (typeof module !== 'undefined') module.exports = Safe;

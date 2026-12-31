const S = require('../app/seats.js'), assert = require('assert');
// Counts answers by trying every arrangement, separately from the game's own solver.
function count(clues, n, w) {
  let found = 0; const at = [], last = Array.from({ length: n }, () => []); clues.forEach(c => last[Math.max(...S.party(c))].push(c));
  (function go(p, used) { if (found > 1) return; if (p === n) { found++; return; } for (let s = 0; s < n; s++) if (!(used >> s & 1)) { at[p] = s; if (last[p].every(c => S.holds(c, at, w))) go(p + 1, used | 1 << s); } at.length = p; })(0, 0);
  return found;
}
const RUNS = +process.argv[2] || 150;
for (const lv of [1, 2, 3, 4]) {
  const { rows, wide: w } = S.PLAN[lv], n = rows * w, sizes = {}, types = {}; let worst = 0, total = 0, rounds = 0, steps = 0;
  for (let i = 0; i < RUNS; i++) {
    const t = Date.now(), g = S.generate(lv), ms = Date.now() - t; worst = Math.max(worst, ms); total += ms;
    assert.deepEqual([...g.sol].sort((a, b) => a - b), [...Array(n).keys()]); assert.equal(new Set(g.cast).size, n);
    assert(g.clues.every(c => S.holds(c, g.sol, w)), 'a clue is false');
    assert.equal(count(g.clues, n, w), 1, 'not exactly one answer');
    assert(g.clues.every(c => c.t !== 'one' || S.fair(c, Array(n).fill((1 << n) - 1), w)), 'half a clue is noise');
    rounds += S.solve(g.clues, n, w).rounds; sizes[g.clues.length] = (sizes[g.clues.length] || 0) + 1; g.clues.forEach(c => { types[c.t] = (types[c.t] || 0) + 1; });
    // Hints alone must finish any puzzle and never be wrong.
    const at = Array(n).fill(-1), no = Array(n).fill(0);
    for (let k = 0; at.includes(-1); k++) {
      const taken = at.reduce((m, s) => s < 0 ? m : m | 1 << s, 0), can = at.map((s, p) => s >= 0 ? 1 << s : ((1 << n) - 1) & ~no[p] & ~taken);
      const h = S.hint(g.clues, can, at.map(s => s >= 0), w); assert(h && k < 300, 'hint ran dry'); steps++;
      if (h.kind === 'cut') h.cut.forEach(s => { assert.notEqual(g.sol[h.who], s); no[h.who] |= 1 << s; }); else { assert.equal(g.sol[h.who], h.seat); at[h.who] = h.seat; }
    }
    if (i === 0) { console.log(`\nlevel ${lv}`); g.clues.forEach(c => console.log('  ' + S.words(c, i => 'the ' + S.CAST[g.cast[i]][0], w), S.joke(c) && `(${S.joke(c)})`)); }
  }
  console.log(`seats ${lv}: clues ${JSON.stringify(sizes)} rounds ${(rounds / RUNS).toFixed(1)} hints ${(steps / RUNS).toFixed(1)} ms avg ${(total / RUNS).toFixed(1)} worst ${worst} ${JSON.stringify(types)}`);
}

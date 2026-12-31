/* Lost Luggage engine. One suspect took the bag. Each makes one statement: honest ones say something true, liars say
   something false. Every case has one answer, and can be solved with short "what if" steps, never a blind guess. */
const Liars = (() => {
  // told: does the player know how many are lying? deep: the longest "what if" chain a case may need.
  const PLAN = [null, { n: 4, told: true, deep: 3 }, { n: 5, told: true, deep: 4 }, { n: 6, told: false, deep: 5 }, { n: 7, told: false, deep: 5 }];
  // Add new items only at the END: a saved case remembers its item by position.
  const ITEMS = [['a suitcase full of cheese', '🧀', 'It thought the cheese was complimentary.'], ['a trumpet', '🎺', 'It has been practicing in the restroom since takeoff.'], ['a very fancy hat', '🎩', 'It fits perfectly, which is somehow worse.'],
    ['forty pairs of socks', '🧦', 'Cold feet, apparently.'], ['a birthday cake', '🎂', 'There is frosting on the ceiling.'], ['a crate of bananas', '🍌', 'It tried to slip away.'], ['a disco ball', '🪩', 'The back row had a lovely time.'],
    ['an inflatable canoe', '🛶', 'It is already inflated. That was the thud.'], ['one left shoe', '👞', 'Nobody knows why, and that includes the culprit.'], ['a magic wand', '🪄', 'Sadly, it could not make itself disappear.'],
    ['a cactus', '🌵', 'It regrets this already.'], ['a jar of pickles', '🥒', 'It just really likes pickles.'], ['an alarm clock', '⏰', 'It gave itself away at seven sharp.'], ['a bag of bowling balls', '🎳', 'It did not get far.']];
  const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
  // b, c: other suspects it names. bag: does it depend on who took the bag? ok(b, c, k, honest, thief, me): is it true?
  const T = {
    lie: { b: 1, ok: (b, c, k, h) => !h[b], say: b => `${b} is lying.` },
    honest: { b: 1, ok: (b, c, k, h) => h[b], say: b => `${b} is telling the truth.` },
    took: { b: 1, bag: 1, ok: (b, c, k, h, x) => x === b, say: b => `${b} took it.` },
    not: { b: 1, bag: 1, ok: (b, c, k, h, x) => x !== b, say: b => `${b} didn't take it.` },
    me: { bag: 1, ok: (b, c, k, h, x, me) => x !== me, say: () => 'I didn\'t take it.' },
    guilty: { bag: 1, ok: (b, c, k, h, x, me) => x === me, say: () => 'I took it.' },
    pair: { b: 1, c: 1, bag: 1, ok: (b, c, k, h, x) => x === b || x === c, say: (b, c) => `It was ${b} or ${c}.` },
    both: { b: 1, c: 1, ok: (b, c, k, h) => !h[b] && !h[c], say: (b, c) => `${b} and ${c} are both lying.` },
    split: { b: 1, c: 1, ok: (b, c, k, h) => h[b] !== h[c], say: (b, c) => `Either ${b} or ${c} is lying, but not both.` },
    count: { all: 1, k: 1, ok: (b, c, k, h) => h.filter(v => !v).length === k, say: (b, c, k) => `Exactly ${NUM[k]} of us ${k === 1 ? 'is' : 'are'} lying.` },
    thief: { bag: 1, who: 1, ok: (b, c, k, h, x) => !h[x], say: () => 'Whoever took it is lying.' }
  };
  const TYPES = Object.keys(T);
  // How often each kind of statement is offered, and the most of each a case may use.
  const MIX = [null,
    { lie: [4, 2], honest: [2, 1], took: [2, 1], not: [2, 1], me: [2, 1] },
    { lie: [4, 2], honest: [2, 1], took: [2, 1], not: [2, 1], me: [1, 1], pair: [3, 1], both: [1, 1] },
    { lie: [3, 2], honest: [2, 1], took: [1, 1], not: [2, 1], me: [1, 1], guilty: [1, 1], pair: [3, 2], both: [3, 1], split: [3, 1], count: [2, 1] },
    { lie: [2, 2], honest: [2, 1], took: [1, 1], not: [1, 1], me: [1, 1], guilty: [1, 1], pair: [3, 2], both: [3, 2], split: [3, 2], count: [2, 1], thief: [3, 1] }];
  const isTrue = (s, me, h, x) => !!T[s.t].ok(s.b, s.c, s.k, h, x, me);
  const upper = s => s[0].toUpperCase() + s.slice(1);
  const words = (s, name) => upper(T[s.t].say(s.b === undefined ? '' : name(s.b), s.c === undefined ? '' : name(s.c), s.k));
  const bits = m => { const out = []; for (let i = 0; m; i++, m >>= 1) if (m & 1) out.push(i); return out; };

  // Every way things could be, up to max. liars: how many are lying, or null when only "at least one" is known.
  function worlds(says, liars, max = Infinity) {
    const n = says.length, out = [], fixed = [...says.keys()].filter(i => !T[says[i].t].bag), loose = [...says.keys()].filter(i => T[says[i].t].bag);
    for (let m = 0; m < 1 << n; m++) {
      const h = []; let lying = 0; for (let i = 0; i < n; i++) { h.push(!!(m >> i & 1)); if (!h[i]) lying++; }
      if ((liars === null ? !lying : lying !== liars) || !fixed.every(i => isTrue(says[i], i, h, -1) === h[i])) continue;
      for (let x = 0; x < n; x++) if (loose.every(i => isTrue(says[i], i, h, x) === h[i])) { out.push({ h, x }); if (out.length >= max) return out; }
    }
    return out;
  }

  // What is known: h[i] as bits (1 could be lying, 2 could be honest) and bag, the suspects who could still have it.
  // Rules are the statements, plus 'count' for the number of liars. Gives what one rule leaves open.
  function apply(rule, says, liars, know) {
    const n = says.length, h = Array(n).fill(0); let bag = 0;
    if (rule === 'count') {
      const sure = know.h.filter(m => m === 1).length, open = know.h.filter(m => m === 3).length, lo = liars === null ? 1 : liars, hi = liars === null ? n : liars;
      if (sure > hi || sure + open < lo) return { bad: sure > hi ? 'many' : 'few' };
      return { h: know.h.map(m => m !== 3 ? m : sure === hi ? 2 : sure + open === lo ? 1 : 3), bag: know.bag, all: sure === hi && open === 0 };
    }
    const s = says[rule], k = T[s.t], xs = k.bag ? bits(know.bag) : [-1]; let ways = 0, fine = 0;
    for (const x of xs) {
      const need = k.all ? [...says.keys()] : [...new Set([rule, s.b, s.c, k.who ? x : undefined].filter(v => v !== undefined))];
      const at = Array(n).fill(true);
      (function go(j) {
        if (j === need.length) { ways++; if (isTrue(s, rule, at, x) !== at[rule]) return; fine++; if (x >= 0) bag |= 1 << x; for (let i = 0; i < n; i++) h[i] |= need.includes(i) ? (at[i] ? 2 : 1) : know.h[i]; return; }
        for (const v of [1, 2]) if (know.h[need[j]] & v) { at[need[j]] = v === 2; go(j + 1); }
      })(0);
    }
    return h.every(Boolean) ? { h, bag: k.bag ? bag : know.bag, all: ways === fine } : { bad: 'words' };
  }
  // Follow everything that has to be true until nothing more follows or something breaks.
  function follow(says, liars, start, guess) {
    const know = { h: [...start.h], bag: start.bag }, log = [];
    const put = (e, rule) => { e.rule = rule; e.id = log.length; log.push(e); if (e.bag) know.bag &= e.left; else know.h[e.i] = e.v; };
    put({ ...guess }, 'say');
    for (let moved = true; moved;) {
      moved = false;
      for (const rule of [...says.keys(), 'count']) {
        const r = apply(rule, says, liars, know);
        if (r.bad) return { log, bad: { kind: r.bad, rule, v: know.h[rule] } };
        r.h.forEach((v, i) => { if (v !== know.h[i]) { put({ i, v }, rule); moved = true; } });
        if (r.bag !== know.bag) { put({ bag: true, left: r.bag, cut: know.bag & ~r.bag }, rule); moved = true; }
      }
    }
    return { log, bad: null };
  }
  const withFacts = (start, facts) => { const k = { h: [...start.h], bag: start.bag }; for (const e of facts) if (e.bag) k.bag &= e.left; else k.h[e.i] = e.v; return k; };
  // Does this rule still give the same step (or the same contradiction) knowing only these facts?
  function gives(says, liars, start, facts, end) {
    const k = withFacts(start, facts), r = apply(end.rule, says, liars, k);
    return end.kind ? r.bad === end.kind && (end.kind !== 'words' || k.h[end.rule] === end.v) : !r.bad && (end.bag ? !(r.bag & ~end.left) : r.h[end.i] === end.v);
  }
  // Work back from the contradiction, keeping only the facts each step truly needs, so "so" always means so.
  function chain(says, liars, start, log, bad) {
    const need = (end, before) => { let keep = log.slice(0, before); for (const e of [...keep].reverse()) { const less = keep.filter(x => x !== e); if (gives(says, liars, start, less, end)) keep = less; } return keep; };
    bad.from = need(bad, log.length); const used = new Set(), todo = [...bad.from];
    while (todo.length) { const e = todo.pop(); if (used.has(e)) continue; used.add(e); e.from = e.rule === 'say' ? [] : need(e, e.id); todo.push(...e.from); }
    return [...used].sort((a, b) => a.id - b.id);
  }
  const finished = k => k.h.every(m => m !== 3) && bits(k.bag).length === 1;

  // The easiest next step: something that follows directly, or else the shortest "what if" that falls apart.
  function hint(says, liars, know) {
    let bag = null, other = null;
    for (const rule of ['count', ...says.keys()]) {
      const r = apply(rule, says, liars, know); if (r.bad) return null;
      const sure = know.h[rule] === 3 ? undefined : know.h[rule] === 2, plain = step => ({ kind: 'plain', step: { ...step, rule }, size: 0, sure });
      // The speaker comes first: later steps may depend on whether it is honest.
      const i = rule !== 'count' && r.h[rule] !== know.h[rule] ? rule : r.h.findIndex((v, i) => v !== know.h[i]);
      if (i >= 0) other ||= plain({ i, v: r.h[i] }); else if (r.bag !== know.bag) bag ||= plain({ bag: true, left: r.bag, cut: know.bag & ~r.bag });
    }
    if (other || bag) return other || bag;
    let best = null;
    const attempt = (guess, learn) => {
      const r = follow(says, liars, know, guess); if (!r.bad) return;
      const c = chain(says, liars, know, r.log, r.bad), size = c.length + (guess.bag ? .5 : 0);
      if (!best || size < best.size) best = { kind: 'if', guess, steps: c.filter(e => e.rule !== 'say'), bad: r.bad, step: learn, size };
    };
    know.h.forEach((m, i) => { if (m === 3) for (const v of [1, 2]) attempt({ i, v }, { i, v: 3 - v }); });
    const open = bits(know.bag); if (open.length > 1) for (const x of open) attempt({ bag: true, left: 1 << x, cut: know.bag & ~(1 << x) }, { bag: true, left: know.bag & ~(1 << x), cut: 1 << x });
    return best;
  }
  const learn = (know, e) => e.bag ? { h: know.h, bag: e.left } : { h: know.h.map((m, i) => i === e.i ? e.v : m), bag: know.bag };
  const blank = n => ({ h: Array(n).fill(3), bag: (1 << n) - 1 });
  function solve(says, liars) {
    let know = blank(says.length), steps = 0, ifs = 0, deep = 0;
    while (!finished(know)) { const h = hint(says, liars, know); if (!h) return null; know = learn(know, h.step); steps++; if (h.kind === 'if') { ifs++; deep = Math.max(deep, Math.floor(h.size)); } }
    return { know, steps, ifs, deep };
  }

  const same = (a, b) => a.t === b.t && ((a.b === b.b && a.c === b.c) || (a.b === b.c && a.c === b.b));
  function make(level, rnd) {
    const { n, told, deep } = PLAN[level], mix = MIX[level], bag = Object.entries(mix).flatMap(([t, [often]]) => Array(often).fill(t)), pick = a => a[Math.floor(rnd() * a.length)];
    const liars = level === 1 ? 1 : 2 + Math.floor(rnd() * (n - 3)), order = [...Array(n).keys()].sort(() => rnd() - .5), h = order.map(i => i >= liars), x = Math.floor(rnd() * n), says = [], used = {};
    for (let i = 0; i < n; i++) {
      let s = null;
      for (let tries = 0; tries < 60 && !s; tries++) {
        const t = pick(bag), k = T[t], c = { t }; if ((used[t] || 0) >= mix[t][1]) continue;
        const others = [...Array(n).keys()].filter(j => j !== i);
        if (k.b) c.b = pick(others); if (k.c) c.c = pick(others.filter(j => j !== c.b)); if (k.k) c.k = 1 + Math.floor(rnd() * (n - 1));
        if (isTrue(c, i, h, x) !== h[i] || says.some(o => same(o, c))) continue;
        s = c;
      }
      if (!s) return null; says.push(s); used[s.t] = (used[s.t] || 0) + 1;
    }
    if (!says.some(s => T[s.t].bag)) return null;
    const know = told ? liars : null; if (worlds(says, know, 2).length !== 1) return null;
    const how = solve(says, know); if (!how || how.deep > deep || how.deep < [0, 0, 3, 4, 4][level] || (level > 2 && how.ifs < level - 1)) return null;
    return { level, says, honest: h, thief: x };
  }
  function generate(level, cast, rnd = Math.random) {
    for (;;) { const g = make(level, rnd); if (g) { const who = [...Array(cast).keys()]; for (let i = who.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [who[i], who[j]] = [who[j], who[i]]; } return { ...g, cast: who.slice(0, g.says.length), item: Math.floor(rnd() * ITEMS.length) }; } }
  }

  // What the player already knows, as separate facts, and the few of them that a step rests on.
  const facts = know => { const n = know.h.length, left = bits(know.bag), out = know.h.map((v, i) => ({ i, v })).filter(e => e.v !== 3); return left.length === 1 ? [...out, { bag: true, left: know.bag }] : [...out, ...[...Array(n).keys()].filter(i => !(know.bag >> i & 1)).map(i => ({ bag: true, left: (1 << n) - 1 & ~(1 << i), cut: 1 << i }))]; };
  function rests(says, liars, known, extra, end) {
    let keep = [...known]; const all = blank(says.length);
    for (const e of known) { const less = keep.filter(x => x !== e); if (gives(says, liars, all, [...less, ...extra], end)) keep = less; }
    return keep;
  }
  // Put a hint into words. know: the player's marks. name(i) gives "the duck".
  function explain(says, liars, h, name, know) {
    const list = (a, w = 'and') => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ` ${w} ` + a.at(-1), known = facts(know);
    const it = (left, cut) => { const l = bits(left), c = bits(cut); return l.length === 1 ? `${name(l[0])} took it` : l.length < c.length ? `it was ${list(l.map(name), 'or')}` : `it wasn't ${list(c.map(name), 'or')}`; };
    const fact = e => e.bag ? it(e.left, e.cut) : `${name(e.i)} is ${e.v === 2 ? 'honest' : 'lying'}`;
    const both = "would be false if it's honest and true if it's lying";
    const group = es => { const say = v => { const a = es.filter(e => !e.bag && e.v === v).map(e => name(e.i)); return a.length ? [`${list(a)} ${a.length > 1 ? 'are' : 'is'} ${v === 2 ? 'honest' : 'lying'}`] : []; }, bag = es.filter(e => e.bag); return [...say(2), ...say(1), ...(!bag.length ? [] : bag[0].cut === undefined ? [fact(bag[0])] : [it((1 << know.h.length) - 1 & ~bag.reduce((m, e) => m | e.cut, 0), bag.reduce((m, e) => m | e.cut, 0))])]; };
    if (h.kind === 'plain') {
      const e = h.step, r = e.rule, base = rests(says, liars, known, [], e), why = list(group(base.filter(x => r === 'count' || x.i !== r))), so = why ? why + ', so ' : '';
      if (r === 'count') return upper(`${liars === null ? 'someone has to be lying' : `${NUM[liars]} ${liars === 1 ? 'is' : 'are'} lying in all`}${why ? `, and ${why}` : ''}. So ${fact(e)}.`);
      if (e.i === r) {
        const as = v => apply(r, says, liars, { h: know.h.map((m, i) => i === r ? v : m), bag: know.bag }), flat = as(e.v).all;
        return upper(e.v === 2 ? flat ? `${so}what ${name(r)} says is true. So ${name(r)} is honest.` : `${so}what ${name(r)} says would be true even if it were lying. So ${name(r)} is honest.` : flat ? `${so}what ${name(r)} says is false. So ${name(r)} is lying.` : `${so}what ${name(r)} says would be false even if it were honest. So ${name(r)} is lying.`);
      }
      if (h.sure === undefined || !base.some(x => x.i === r)) return upper(`${why ? why + '. ' : ''}${upper(`if ${e.bag ? it(e.cut, e.left) : `${name(e.i)} were ${e.v === 2 ? 'lying' : 'honest'}`}, what ${name(r)} says ${both}`)}. So ${fact(e)}.`);
      return upper(`${name(r)} is ${h.sure ? 'honest' : 'lying'}${why ? `, and ${why}` : ''}, so ${says[r].t === 'count' && !h.sure ? `it can't be exactly ${NUM[says[r].k]}. So ` : ''}${fact(e)}.`);
    }
    const g = h.guess, b = h.bad, who = b.kind === 'words' && name(b.rule);
    const end = b.kind === 'many' ? 'too many would be lying' : b.kind === 'few' ? (liars === null ? 'nobody would be lying' : 'too few would be lying')
      : b.v === 2 ? `${who} would be honest while saying something false` : b.v === 1 ? `${who} would be lying while saying something true` : `what ${who} says ${both}`;
    // "so" only joins a step to the one it came from. Marks the player already made come first, because the steps lean on them.
    const then = h.steps.map((e, i) => (!i ? '' : e.from.includes(h.steps[i - 1]) ? ', so ' : ', and ') + fact(e)).join('');
    const base = [...new Set([...h.steps, b].flatMap(x => rests(says, liars, known, x.from, x)))], given = group(base);
    return `${given.length ? `You know ${list(given)}. ` : ''}What if ${fact(g)}? ${then ? `Then ${then}. But then ` : 'Then '}${end}. So ${fact(h.step)}.`;
  }
  return { PLAN, ITEMS, NUM, T, TYPES, generate, worlds, solve, hint, follow, gives, apply, explain, words, isTrue, learn, blank, finished, bits };
})();
if (typeof module !== 'undefined') module.exports = Liars;

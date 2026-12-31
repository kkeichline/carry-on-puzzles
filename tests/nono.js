const N = require('../app/nono.js'), assert = require('assert');
// Counts solutions by brute force, separately from the game's own solver.
function count(clues, n) {
  const ok = (line, clue, full) => { const r = N.runs(line); if (full) return r.join() === clue.join(); const cut = line.at(-1) === 1; return r.length <= clue.length && r.every((v, i) => v === clue[i] || (cut && i === r.length - 1 && v < clue[i])); };
  const lines = [...Array(n)].map((_, r) => { const out = []; for (let m = 0; m < 1 << n; m++) { const l = [...Array(n)].map((_, k) => m >> k & 1); if (ok(l, clues[r], true)) out.push(l); } return out; });
  let found = 0; const g = [];
  (function go(r) { if (found > 1) return; if (r === n) { found++; return; } for (const l of lines[r]) { g.push(l); if (l.every((_, c) => ok(g.map(x => x[c]), clues[n + c], r === n - 1))) go(r + 1); g.pop(); } })(0);
  return found;
}
let bad = 0;
for (const lv of [1, 2, 3, 4]) {
  const n = N.SIZE[lv], names = new Set(), deep = [];
  N.PICS[lv].forEach(p => {
    assert.equal(p.art.length, n * n, p.name + ' has the wrong size'); assert(p.color, p.name); assert(/^[01]+$/.test(p.art)); assert(!names.has(p.name)); names.add(p.name);
    const c = N.cluesOf(p.art, n), s = N.solve(c, n), most = Math.max(...c.map(x => x.length)); deep.push(s.turns);
    if (!s.done || s.grid !== p.art || most > 5) { bad++; console.log('  FIX', lv, p.name, s.done ? '' : 'needs a guess, solutions: ' + count(c, n), most > 5 ? 'too many clues: ' + most : ''); }
  });
  let worst = 0, none = 0; const made = new Set(), turns = [];
  for (let i = 0; i < 60; i++) { const t = Date.now(), a = N.creature(n, Math.random); worst = Math.max(worst, Date.now() - t); if (!a) { none++; continue; } made.add(a); const s = N.solve(N.cluesOf(a, n), n); assert.equal(s.grid, a); turns.push(s.turns); if (i < 12) assert.equal(count(N.cluesOf(a, n), n), 1); }
  // Hints alone must finish any puzzle and never be wrong.
  for (let i = 0; i < 30; i++) {
    const p = N.generate(lv, []); let c = '0'.repeat(n * n), steps = 0; if (bad) break;
    while ([...p.sol].some((v, k) => v === '1' && c[k] !== '1')) { const h = N.hint(p.sol, n, c); assert(h, 'hint ran dry'); const a = [...c]; h.fill.forEach(k => { assert.equal(p.sol[k], '1'); a[k] = '1'; }); h.empty.forEach(k => { assert.equal(p.sol[k], '0'); a[k] = '2'; }); c = a.join(''); assert(++steps < 200); }
  }
  // Every picture turns up before any repeats.
  let seen = [], got = []; for (let i = 0; got.length < N.PICS[lv].length; i++) { const p = N.generate(lv, seen); seen = p.seen; if (p.pic >= 0) got.push(p.pic); assert(i < 2000); } assert.equal(new Set(got).size, got.length);
  const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log(`nono ${lv} ${n}x${n} pictures ${names.size} passes ${avg(deep)} | creatures ${made.size}/60 different, none ${none}, passes ${avg(turns)}, worst ms ${worst}`);
}
assert.equal(bad, 0);

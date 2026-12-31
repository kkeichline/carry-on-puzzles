const L = require('../app/liars.js'), assert = require('assert');
const A = ['the fox', 'the duck', 'the owl', 'the cat', 'the pig', 'the crab', 'the llama'], RUNS = +process.argv[2] || 150;
// Arguments: cases per level, then one level to test on its own.
for (const lv of process.argv[3] ? [+process.argv[3]] : [1, 2, 3, 4]) {
  const { n, told } = L.PLAN[lv], types = {}, depth = {}; let worst = 0, total = 0, steps = 0, ifs = 0, long = '';
  for (let i = 0; i < RUNS; i++) {
    const t = Date.now(), g = L.generate(lv, 30), ms = Date.now() - t; worst = Math.max(worst, ms); total += ms;
    const liars = g.honest.filter(h => !h).length, know = told ? liars : null; assert.equal(g.says.length, n); assert(liars > 0 && liars < n);
    // Checked without the solver: try every culprit and every mix of liars.
    let ways = 0; for (let x = 0; x < n; x++) for (let m = 0; m < 1 << n; m++) { const h = g.says.map((_, k) => !!(m >> k & 1)), c = h.filter(v => !v).length; if ((told ? c === liars : c > 0) && g.says.every((s, k) => L.isTrue(s, k, h, x) === h[k])) { ways++; assert.deepEqual(h, g.honest); assert.equal(x, g.thief); } }
    assert.equal(ways, 1);
    // Following hints alone solves it, and no hint is ever wrong.
    let k = L.blank(n), said = [], c = 0;
    while (!L.finished(k)) {
      const h = L.hint(g.says, know, k); assert(h && c++ < 60, 'hint ran dry'); const e = h.step;
      if (e.bag) assert(e.left >> g.thief & 1); else assert.equal(e.v === 2, g.honest[e.i]);
      // Every step of a "what if" follows from the facts it names, and needs each one of them.
      if (h.kind === 'if') for (const end of [...h.steps, h.bad]) {
        assert(L.gives(g.says, know, k, end.from, end)); for (const f of end.from) { assert(!L.gives(g.says, know, k, end.from.filter(x => x !== f), end)); assert(f.rule === 'say' || h.steps.includes(f)); }
      }
      const w = L.explain(g.says, know, h, x => A[x], k); said.push(w); if (w.length > long.length) long = w; k = L.learn(k, e); steps++; if (h.kind === 'if') { ifs++; const d = Math.floor(h.size); depth[d] = (depth[d] || 0) + 1; }
    }
    g.says.forEach(s => { types[s.t] = (types[s.t] || 0) + 1; });
    if (i === 0) { console.log(`\nlevel ${lv}: ${told ? liars + ' lying' : 'at least one lying'}`); g.says.forEach((s, x) => console.log(`  ${A[x]}: "${L.words(s, y => A[y])}"`)); said.forEach(s => console.log('    > ' + s)); }
  }
  console.log(`liars ${lv}: steps ${(steps / RUNS).toFixed(1)} what-ifs ${(ifs / RUNS).toFixed(1)} depth ${JSON.stringify(depth)} ms avg ${(total / RUNS).toFixed(1)} worst ${worst} ${JSON.stringify(types)}\n   longest: ${long}`);
}

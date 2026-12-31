const B = require('../app/bins.js'), assert = require('assert');
const RUNS = +process.argv[2] || 60;
// Arguments: bins per level, then one level to test on its own.
for (const lv of process.argv[3] ? [+process.argv[3]] : [1, 2, 3, 4]) {
  const ms = [], n = [], work = []; let unsure = 0, stuckMs = 0, first = null;
  for (let i = 0; i < RUNS; i++) {
    const t = Date.now(), p = B.generate(lv, 12); ms.push(Date.now() - t); first ||= p; n.push(p.count ?? -1); work.push(p.work ?? -1);
    // The bags fill the bin exactly, all in one piece and all different.
    const seen = new Set(p.full); p.bags.forEach((b, k) => { const c = B.covers(p, k, p.sol[k][1], p.sol[k][0]); assert(c); c.forEach(x => { assert(!seen.has(x)); seen.add(x); });
      const got = new Set(['' + b[0]]), todo = [b[0]]; while (todo.length) { const [r, q] = todo.pop(); for (const o of b) if (Math.abs(o[0] - r) + Math.abs(o[1] - q) === 1 && !got.has('' + o)) { got.add('' + o); todo.push(o); } } assert.equal(got.size, b.length);
      for (let j = 0; j < k; j++) assert(!B.same(b, p.bags[j])); });
    assert.equal(seen.size, p.rows * p.cols); assert.equal(new Set(p.look).size, p.bags.length);
    // Place bags at random, as a player might, then ask whether the rest still fits.
    const at = p.bags.map(() => -1), turn = p.bags.map(() => 0), by = B.ways(p);
    for (let k = 0; k < p.bags.length; k++) { const g = B.gridOf(p, at, turn), b = k, o = by[b].flat().filter(w => w.c.every(x => !g[x])); if (!o.length || Math.random() < .5) continue; const w = o[Math.floor(Math.random() * o.length)]; at[b] = w.pos; turn[b] = w.t;
      const s = Date.now(), f = B.finish(p, at, turn); stuckMs = Math.max(stuckMs, Date.now() - s); if (f === null) unsure++; if (f) { const a2 = [...at], t2 = [...turn]; f.forEach(x => { a2[x.b] = x.pos; t2[x.b] = x.t; }); assert(B.gridOf(p, a2, t2).every(Boolean)); assert(a2.every(x => x >= 0)); } }
  }
  const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1];
  console.log(`bins ${lv}: ms mid ${mid(ms)} worst ${Math.max(...ms)} | ways to fit mid ${mid(n)} max ${Math.max(...n)} unknown ${n.filter(x => x < 0).length} | search mid ${mid(work)} max ${Math.max(...work)} | "still fits?" worst ${stuckMs}ms unsure ${unsure}`);
  const g = B.gridOf(first, first.bags.map(() => -1), []).map(x => x ? '#' : '.'); first.bags.forEach((_, b) => B.covers(first, b, first.sol[b][1], first.sol[b][0]).forEach(x => { g[x] = 'ABCDEFGHIJKL'[b]; }));
  for (let r = 0; r < first.rows; r++) console.log('   ' + g.slice(r * first.cols, (r + 1) * first.cols).join(' '));
}

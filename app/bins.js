/* Overhead Bin engine. Odd-shaped bags fill a bin exactly. A bin is made by cutting a full one into bags, so it always
   fits, and any way of filling it counts. Bags can be turned but not flipped. */
const Bins = (() => {
  // sizes: how many squares each bag covers. full: squares taken by safety gear. most: how many ways to fit it a level allows.
  const PLAN = [null, { rows: 4, cols: 5, sizes: [3, 4, 4, 4, 5], full: 0, turns: false, most: 6 }, { rows: 5, cols: 5, sizes: [3, 4, 4, 4, 5, 5], full: 0, turns: true, most: 40 },
    { rows: 5, cols: 7, sizes: [3, 4, 4, 4, 4, 5, 5, 5], full: 1, turns: true, most: 20, budget: 40000 }, { rows: 6, cols: 8, sizes: [4, 4, 4, 4, 5, 5, 5, 5, 5, 5], full: 2, turns: true, most: 100, budget: 120000 }];
  const pack = cells => { const r0 = Math.min(...cells.map(c => c[0])), c0 = Math.min(...cells.map(c => c[1])); return cells.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  const turn = cells => pack(cells.map(([r, c]) => [c, -r]));
  const turned = (cells, t) => { let s = pack(cells); for (let i = 0; i < t; i++) s = turn(s); return s; };
  const key = cells => cells.map(c => c.join()).join(' ');
  const same = (a, b) => [0, 1, 2, 3].some(t => key(turned(a, t)) === key(pack(b)));
  // The squares a bag covers with its top left corner at square pos, or null if it sticks out.
  function covers(p, bag, t, pos) { const r0 = Math.floor(pos / p.cols), c0 = pos % p.cols, out = []; for (const [r, c] of turned(p.bags[bag], t)) { if (r + r0 >= p.rows || c + c0 >= p.cols) return null; out.push((r + r0) * p.cols + c + c0); } return out; }

  // Every way to place each bag, listed under the first square it covers.
  function ways(p) {
    const n = p.rows * p.cols, by = p.bags.map(() => Array.from({ length: n }, () => []));
    p.bags.forEach((_, b) => { const seen = new Set(); for (let t = 0; t < (p.turns ? 4 : 1); t++) { const k = key(turned(p.bags[b], t)); if (seen.has(k)) continue; seen.add(k); for (let pos = 0; pos < n; pos++) { const c = covers(p, b, t, pos); if (c) by[b][c[0]].push({ t, pos, c }); } } });
    return by;
  }
  // Fill what is left. grid: 1 where taken. left: bags still to place. Stops at max answers or when the budget runs out.
  function fill(p, grid, left, max = 1, budget = 200000) {
    const by = ways(p), g = Uint8Array.from(grid), n = g.length, open = new Set(left), now = [], out = [], mark = new Uint8Array(n), stack = []; let used = 0;
    // An empty pocket must be the size of some set of the bags that are left.
    function pockets() {
      let sums = 1n; for (const b of open) sums |= sums << BigInt(p.bags[b].length);
      mark.fill(0);
      for (let i = 0; i < n; i++) if (!g[i] && !mark[i]) {
        let size = 0; stack.push(i); mark[i] = 1;
        while (stack.length) { const x = stack.pop(), c = x % p.cols; size++; for (const y of [c ? x - 1 : -1, c < p.cols - 1 ? x + 1 : -1, x - p.cols, x + p.cols]) if (y >= 0 && y < n && !g[y] && !mark[y]) { mark[y] = 1; stack.push(y); } }
        if (!(sums >> BigInt(size) & 1n)) return false;
      }
      return true;
    }
    (function go(from) {
      while (from < n && g[from]) from++;
      if (from === n) { if (!open.size) out.push(now.map(x => ({ ...x }))); return; }
      if (++used > budget || !pockets()) return;
      for (const b of [...open]) for (const w of by[b][from]) {
        if (w.c.some(x => g[x])) continue;
        for (const x of w.c) g[x] = 1; open.delete(b); now.push({ b, t: w.t, pos: w.pos });
        go(from + 1);
        now.pop(); open.add(b); for (const x of w.c) g[x] = 0;
        if (out.length >= max || used > budget) return;
      }
    })(0);
    return { found: out, sure: used <= budget, used };
  }

  // Cut the bin into connected bags of the sizes a level asks for.
  function cut(L, rnd) {
    const n = L.rows * L.cols, g = Array(n).fill(-1), near = x => { const c = x % L.cols; return [c ? x - 1 : -1, c < L.cols - 1 ? x + 1 : -1, x - L.cols, x + L.cols].filter(y => y >= 0 && y < n); };
    const full = []; while (full.length < L.full) { const x = Math.floor(rnd() * n); if (full.every(f => f !== x && !near(f).includes(x))) { full.push(x); g[x] = 99; } }
    const sizes = [...L.sizes].sort(() => rnd() - .5), bags = [];
    for (const size of sizes) {
      // Start in the tightest corner so no single squares are left behind.
      const free = [...g.keys()].filter(x => g[x] < 0), room = x => near(x).filter(y => g[y] < 0).length, low = Math.min(...free.map(room)), start = free.filter(x => room(x) === low), cells = [start[Math.floor(rnd() * start.length)]]; g[cells[0]] = bags.length;
      while (cells.length < size) { const edge = [...new Set(cells.flatMap(near).filter(y => g[y] < 0))]; if (!edge.length) return null; const tight = edge.filter(x => room(x) < 2), from = tight.length && rnd() < .6 ? tight : edge, x = from[Math.floor(rnd() * from.length)]; g[x] = bags.length; cells.push(x); }
      bags.push(cells);
    }
    const shapes = bags.map(b => pack(b.map(x => [Math.floor(x / L.cols), x % L.cols])));
    // No two bags alike, and no plain bars longer than three.
    for (let i = 0; i < shapes.length; i++) { const s = shapes[i]; if (s.length > 3 && (s.every(c => !c[0]) || s.every(c => !c[1]))) return null; for (let j = 0; j < i; j++) if (same(s, shapes[j])) return null; }
    const pos = bags.map(b => Math.min(...b.map(x => Math.floor(x / L.cols))) * L.cols + Math.min(...b.map(x => x % L.cols)));
    return { full, shapes, pos };
  }
  const gridOf = (p, at, turns) => { const g = Array(p.rows * p.cols).fill(0); p.full.forEach(x => { g[x] = 1; }); at.forEach((pos, b) => { if (pos >= 0) covers(p, b, turns[b], pos).forEach(x => { g[x] = 1; }); }); return g; };
  function generate(level, looks, rnd = Math.random) {
    const L = PLAN[level]; let spare = null;
    for (let tries = 1; ; tries++) {
      let c = null; while (!c) c = cut(L, rnd);
      // Each bag starts turned at random; sol remembers how far to turn it back.
      const by = c.shapes.map(() => L.turns ? Math.floor(rnd() * 4) : 0), bags = c.shapes.map((s, b) => turned(s, by[b])), look = [...Array(looks).keys()].sort(() => rnd() - .5).slice(0, bags.length);
      const p = { level, rows: L.rows, cols: L.cols, turns: L.turns, full: c.full, bags, look, sol: c.pos.map((pos, b) => [pos, (4 - by[b]) % 4]) };
      const r = fill(p, gridOf(p, bags.map(() => -1), []), bags.keys(), L.most + 1, L.budget || 40000);
      if (r.sure && r.found.length <= L.most) return { ...p, count: r.found.length, work: r.used };
      spare ||= p; if (tries >= (level > 3 ? 8 : 40)) return spare;
    }
  }
  // Can the rest still fit? Gives a full plan, false, or null when it is too big a job to tell.
  function finish(p, at, turns, budget) { const r = fill(p, gridOf(p, at, turns), [...at.keys()].filter(b => at[b] < 0), 1, budget); return r.found[0] || (r.sure ? false : null); }
  return { PLAN, generate, fill, finish, gridOf, covers, turned, same, ways };
})();
if (typeof module !== 'undefined') module.exports = Bins;

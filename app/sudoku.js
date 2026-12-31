/* Sudoku engine. Puzzles are dug out only while a human-style solver can still
   finish them, so every puzzle has one solution and never needs guessing.
   Difficulty is the hardest technique required. */
const Sudoku = (() => {
  const ALL = 511, rows = [], cols = [], boxes = [];
  for (let i = 0; i < 9; i++) {
    rows.push([...Array(9)].map((_, j) => i * 9 + j));
    cols.push([...Array(9)].map((_, j) => j * 9 + i));
    boxes.push([...Array(9)].map((_, j) => (Math.floor(i / 3) * 3 + Math.floor(j / 3)) * 9 + (i % 3) * 3 + j % 3));
  }
  const units = [...boxes, ...rows, ...cols];
  const peers = [...Array(81)].map((_, c) => [...new Set(units.filter(u => u.includes(c)).flat())].filter(x => x !== c));
  const bits = n => { let k = 0; while (n) { n &= n - 1; k++; } return k; };
  const digit = b => 32 - Math.clz32(b);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const combos = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => combos(a.slice(i + 1), k - 1).map(r => [x, ...r]));
  const sees = (a, b) => peers[a].includes(b);

  function fullGrid() {
    const g = Array(81).fill(0);
    const fill = () => {
      let best = -1, mask = 0, n = 10;
      for (let c = 0; c < 81; c++) if (!g[c]) {
        let m = ALL; for (const p of peers[c]) if (g[p]) m &= ~(1 << (g[p] - 1));
        const k = bits(m); if (k < n) { n = k; best = c; mask = m; if (k < 2) break; }
      }
      if (best < 0) return true;
      for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (mask & 1 << (d - 1)) { g[best] = d; if (fill()) return true; }
      g[best] = 0; return false;
    };
    fill(); return g;
  }

  // Returns {solved, level, grid}. Levels: 1 box scanning, 2 all singles,
  // 3 pairs and pointing, 4 triples, X-wing and XY-wing.
  function solve(puzzle, max = 4) {
    const g = puzzle.slice(), cand = Array(81).fill(0);
    let left = 0, level = 1;
    for (let c = 0; c < 81; c++) if (!g[c]) {
      left++; cand[c] = ALL;
      for (const p of peers[c]) if (g[p]) cand[c] &= ~(1 << (g[p] - 1));
    }
    const put = (c, b) => { g[c] = digit(b); cand[c] = 0; left--; for (const p of peers[c]) cand[p] &= ~b; };
    const strip = (cells, b) => { let hit = false; for (const c of cells) if (cand[c] & b) { cand[c] &= ~b; hit = true; } return hit; };
    const hidden = us => {
      for (const u of us) for (let b = 1; b < 512; b <<= 1) {
        let at = -1, n = 0; for (const c of u) if (cand[c] & b) { at = c; n++; }
        if (n === 1) { put(at, b); return true; }
      }
      return false;
    };
    const naked = () => { for (let c = 0; c < 81; c++) if (cand[c] && !(cand[c] & cand[c] - 1)) { put(c, cand[c]); return true; } return false; };
    const locked = () => {
      for (const u of units) for (let b = 1; b < 512; b <<= 1) {
        const at = u.filter(c => cand[c] & b); if (at.length < 2 || at.length > 3) continue;
        for (const v of units) if (v !== u && at.every(c => v.includes(c)) && strip(v.filter(c => !at.includes(c)), b)) return true;
      }
      return false;
    };
    const subset = k => {
      for (const u of units) {
        const open = u.filter(c => cand[c]); if (open.length <= k) continue;
        for (const s of combos(open.filter(c => bits(cand[c]) <= k), k)) {
          const m = s.reduce((a, c) => a | cand[c], 0);
          if (bits(m) === k && strip(open.filter(c => !s.includes(c)), m)) return true;
        }
        const ds = []; for (let b = 1; b < 512; b <<= 1) { const n = open.filter(c => cand[c] & b).length; if (n && n <= k) ds.push(b); }
        for (const s of combos(ds, k)) {
          const m = s.reduce((a, b) => a | b, 0), at = open.filter(c => cand[c] & m);
          if (at.length === k && strip(at, ALL & ~m)) return true;
        }
      }
      return false;
    };
    const xwing = () => {
      for (const [A, B] of [[rows, cols], [cols, rows]]) for (let b = 1; b < 512; b <<= 1) {
        const pos = A.map(u => u.reduce((m, c, i) => cand[c] & b ? m | 1 << i : m, 0));
        for (let i = 0; i < 9; i++) if (bits(pos[i]) === 2) for (let j = i + 1; j < 9; j++) if (pos[j] === pos[i]) {
          const cells = []; for (let k = 0; k < 9; k++) if (pos[i] & 1 << k) cells.push(...B[k]);
          if (strip(cells.filter(c => !A[i].includes(c) && !A[j].includes(c)), b)) return true;
        }
      }
      return false;
    };
    const xywing = () => {
      const two = []; for (let c = 0; c < 81; c++) if (bits(cand[c]) === 2) two.push(c);
      for (const p of two) {
        const near = two.filter(c => sees(p, c) && bits(cand[c] & cand[p]) === 1);
        for (const [a, b] of combos(near, 2)) {
          const z = cand[a] & cand[b] & ~cand[p];
          if (z && (cand[a] | cand[b] | cand[p]) === (cand[p] | z) && (cand[a] & cand[p]) !== (cand[b] & cand[p]) &&
              strip(peers[a].filter(c => c !== p && sees(c, b)), z)) return true;
        }
      }
      return false;
    };
    const steps = [[1, () => hidden(boxes)], [2, () => hidden(units)], [2, naked], [3, locked], [3, () => subset(2)], [4, () => subset(3)], [4, xwing], [4, xywing]];
    next: while (left) {
      for (const [lv, f] of steps) { if (lv > max) break; if (f()) { level = Math.max(level, lv); continue next; } }
      return { solved: false, level, grid: g };
    }
    return { solved: true, level, grid: g };
  }

  const FLOOR = { 1: 37, 2: 29, 3: 0, 4: 0 };
  function generate(want) {
    let best = null;
    const end = Date.now() + 6000;
    do {
      const solution = fullGrid(), p = solution.slice();
      let clues = 81;
      for (const c of shuffle([...Array(81).keys()])) {
        if (clues <= FLOOR[want]) break;
        const v = p[c]; p[c] = 0;
        if (solve(p, want).solved) clues--; else p[c] = v;
      }
      const level = solve(p, want).level;
      if (!best || level > best.level) best = { puzzle: p, solution, level, clues };
    } while (best.level < want && Date.now() < end);
    return best;
  }
  // The easiest next square, with the reason in words.
  function hint(g, solution) {
    const can = c => { let m = ALL; for (const p of peers[c]) if (g[p]) m &= ~(1 << (g[p] - 1)); return m; };
    const names = [[boxes, 'box'], [rows, 'row'], [cols, 'column']];
    for (const [us, name] of names) for (const u of us) for (let d = 1; d < 10; d++) {
      if (u.some(c => g[c] === d)) continue;
      const at = u.filter(c => !g[c] && can(c) & 1 << (d - 1));
      if (at.length === 1) return { c: at[0], text: `In this ${name}, ${d} can only go here.` };
    }
    const open = [...g.keys()].filter(c => !g[c]).sort((a, b) => bits(can(a)) - bits(can(b))), c = open[0];
    return { c, text: bits(can(c)) === 1 ? `Every other digit is blocked, so this is ${solution[c]}.` : `This one takes pencil notes to prove. It is ${solution[c]}.` };
  }
  return { generate, solve, hint, peers, units };
})();
if (typeof module !== 'undefined') module.exports = Sudoku;

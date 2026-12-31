/* Seating Chart engine. Passengers fill every seat of a small cabin, and written clues say who sits where.
   Every puzzle has one answer and can be finished one clue at a time, with no guessing. */
const Seats = (() => {
  // Rows run front to back. Two-wide cabins are window then aisle; four-wide ones have the aisle in the middle.
  const PLAN = [null, { rows: 3, wide: 2 }, { rows: 2, wide: 4 }, { rows: 2, wide: 4 }, { rows: 3, wide: 4 }];
  // Add new passengers only at the END: a saved puzzle remembers them by position.
  const CAST = [['duck', '🦆'], ['octopus', '🐙'], ['penguin', '🐧'], ['sloth', '🦥'], ['frog', '🐸'], ['cat', '🐱'], ['dog', '🐶'], ['fox', '🦊'], ['panda', '🐼'], ['koala', '🐨'], ['tiger', '🐯'], ['cow', '🐮'],
    ['pig', '🐷'], ['monkey', '🐵'], ['chicken', '🐔'], ['owl', '🦉'], ['rabbit', '🐰'], ['mouse', '🐭'], ['unicorn', '🦄'], ['turtle', '🐢'], ['hedgehog', '🦔'], ['flamingo', '🦩'], ['llama', '🦙'], ['raccoon', '🦝'],
    ['snail', '🐌'], ['crab', '🦀'], ['shark', '🦈'], ['alien', '👽'], ['robot', '🤖'], ['ghost', '👻']];
  const COL = 'ABCD', rowOf = (s, w) => Math.floor(s / w), seatName = (s, w) => `${rowOf(s, w) + 1}${COL[s % w]}`;
  const isWin = (s, w) => s % w === 0 || (w === 4 && s % w === 3), half = (s, w) => w === 4 && s % w > 1 ? 1 : 0;
  // n: how many passengers it names. v: how many extra values it can take in a cabin. ok: is it true? say: the words. joke: optional aside.
  const T = {
    at: { n: 1, v: (R, w) => R * w, ok: (a, _, v) => a === v, say: (a, _, v, w) => `${a} is in seat ${seatName(v, w)}.`, joke: ['Boarding pass checked twice.', 'The seat number was printed very large.'] },
    row: { n: 1, v: R => R, ok: (a, _, v, w) => rowOf(a, w) === v, say: (a, _, v) => `${a} is in row ${v + 1}.`, joke: ['Counted the rows out loud.', 'Paid extra for it, too.'] },
    win: { n: 1, ok: (a, _, v, w) => isWin(a, w), say: a => `${a} has a window seat.`, joke: ['Wants to wave at the clouds.', 'Has already fogged up the glass.', 'Brought a tiny telescope.'] },
    aisle: { n: 1, ok: (a, _, v, w) => !isWin(a, w), say: a => `${a} has an aisle seat.`, joke: ['Has been up four times already.', 'First in line for snacks.', 'Afraid of clouds.'] },
    side: { n: 1, v: (R, w) => w === 4 ? 2 : 0, ok: (a, _, v, w) => half(a, w) === v, say: (a, _, v) => `${a} is on the ${v ? 'right' : 'left'} side of the plane.`, joke: ['Says it has better clouds.'] },
    next: { n: 2, ok: (a, b, v, w) => rowOf(a, w) === rowOf(b, w) && half(a, w) === half(b, w), say: (a, b) => `${a} is right next to ${b}.`, joke: ['The armrest war is on.', 'They have started sharing pretzels.', 'Someone is snoring.'] },
    across: { n: 2, wide: 1, ok: (a, b, v, w) => rowOf(a, w) === rowOf(b, w) && a !== b && !isWin(a, w) && !isWin(b, w), say: (a, b) => `${a} is just across the aisle from ${b}.`, joke: ['Peanuts have been thrown.', 'They are playing cards.'] },
    behind: { n: 2, ok: (a, b, v, w) => a - b === w, say: (a, b) => `${a} is directly behind ${b}.`, joke: ['Seat-kicking has begun.', 'Somebody is about to recline.', 'Tray tables are rattling.'] },
    far: { n: 2, ok: (a, b, v, w) => rowOf(a, w) > rowOf(b, w), say: (a, b) => `${a} is farther back than ${b}.`, joke: ['Boarding groups were involved.', 'Neither has noticed yet.'] },
    same: { n: 2, wide: 1, ok: (a, b, v, w) => rowOf(a, w) === rowOf(b, w), say: (a, b) => `${a} and ${b} are in the same row.`, joke: ['They booked together.'] },
    apart: { n: 2, ok: (a, b, v, w) => rowOf(a, w) !== rowOf(b, w), say: (a, b) => `${a} and ${b} are in different rows.`, joke: ['There was an incident at the gate.', 'It is better this way.'] },
    view: { n: 2, ok: (a, b, v, w) => isWin(a, w) !== isWin(b, w), say: (a, b) => `Either ${a} or ${b} has a window seat, not both.`, joke: ['They flipped a coin for it.'] }
  };
  const TYPES = Object.keys(T);
  // How often each kind of clue is offered, and the most of each a puzzle may use.
  const MIX = [null,
    { at: [2, 1], row: [3, 2], win: [3, 2], aisle: [3, 2], next: [4, 2], behind: [4, 3], far: [2, 1] },
    { at: [1, 1], row: [2, 2], win: [2, 2], aisle: [2, 2], side: [2, 2], next: [4, 3], across: [4, 1], behind: [4, 3], same: [2, 1], far: [1, 1] },
    { side: [1, 1], next: [2, 1], across: [2, 1], behind: [2, 2], same: [3, 2], far: [2, 2], apart: [3, 2], view: [4, 2], one: [6, 3] },
    { at: [1, 1], row: [1, 1], win: [1, 1], side: [1, 1], next: [3, 2], across: [3, 2], behind: [4, 3], same: [3, 2], far: [3, 3], apart: [2, 2], view: [3, 2], one: [6, 3] }];

  const party = c => c.t === 'one' ? [...new Set(c.of.flatMap(party))] : c.b === undefined ? [c.a] : [c.a, c.b];
  // at: seat of each passenger, by passenger number.
  const holds = (c, at, w) => c.t === 'one' ? holds(c.of[0], at, w) !== holds(c.of[1], at, w) : T[c.t].ok(at[c.a], at[c.b], c.v, w);
  const upper = s => s[0].toUpperCase() + s.slice(1);
  // name turns a passenger into words, such as "the duck".
  const line = (c, name, w) => T[c.t].say(name(c.a), c.b === undefined ? '' : name(c.b), c.v, w);
  const words = (c, name, w) => c.t === 'one' ? `One of these is true and the other is false: ${c.of.map(x => line(x, name, w).slice(0, -1)).join(', or ')}.` : upper(line(c, name, w));
  const joke = c => c.t !== 'one' && c.j >= 0 ? T[c.t].joke[c.j] : '';

  const bits = m => { const out = []; for (let i = 0; m; i++, m >>= 1) if (m & 1) out.push(i); return out; };
  const size = m => bits(m).length;
  // What one clue leaves open. can: for each passenger, the seats still possible, as bits.
  function apply(c, can, w) {
    const who = party(c), left = who.map(() => 0), at = [];
    (function go(k, used) {
      if (k === who.length) { if (holds(c, at, w)) who.forEach((p, i) => { left[i] |= 1 << at[p]; }); return; }
      for (const s of bits(can[who[k]] & ~used)) { at[who[k]] = s; go(k + 1, used | 1 << s); }
    })(0, 0);
    return who.map((p, i) => [p, left[i]]);
  }
  // In a two-statement clue, either statement must be able to be the true one, or half of it is just noise.
  function fair(c, can, w) {
    const who = party(c), at = [], seen = [false, false];
    (function go(k, used) {
      if (k === who.length) { const [x, y] = c.of.map(o => holds(o, at, w)); if (x !== y) seen[x ? 0 : 1] = true; return; }
      for (const s of bits(can[who[k]] & ~used)) { if (seen[0] && seen[1]) return; at[who[k]] = s; go(k + 1, used | 1 << s); }
    })(0, 0);
    return seen[0] && seen[1];
  }
  // Settle what follows from everyone having their own seat.
  function tidy(can) {
    for (let moved = true; moved;) {
      moved = false;
      can.forEach((m, p) => { if (size(m) === 1) can.forEach((o, q) => { if (q !== p && o & m) { can[q] = o & ~m; moved = true; } }); });
      for (let s = 0; s < can.length; s++) { const fit = can.map((m, p) => m >> s & 1 ? p : -1).filter(p => p >= 0); if (fit.length === 1 && can[fit[0]] !== 1 << s) { can[fit[0]] = 1 << s; moved = true; } }
    }
  }
  function solve(clues, n, w, start) {
    const can = start ? [...start] : Array(n).fill((1 << n) - 1); let rounds = 0;
    for (let moved = true; moved;) {
      moved = false; rounds++;
      for (const c of clues) for (const [p, m] of apply(c, can, w)) if (m !== can[p]) { can[p] = m; moved = true; }
      tidy(can); if (can.some(m => !m)) return null;
    }
    return { can, rounds, done: can.every(m => size(m) === 1) };
  }

  const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function plain(t, n, plan, rnd) {
    const { n: k, v, wide } = T[t], w = plan.wide; if (wide && w < 4) return null;
    const c = { t, a: Math.floor(rnd() * n) };
    if (k === 2) { c.b = Math.floor(rnd() * (n - 1)); if (c.b >= c.a) c.b++; }
    if (v) { const top = v(plan.rows, w); if (!top) return null; c.v = Math.floor(rnd() * top); }
    return c;
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function make(level, rnd) {
    const plan = PLAN[level], w = plan.wide, n = plan.rows * w, sol = shuffle([...Array(n).keys()], rnd), mix = MIX[level];
    const bag = Object.entries(mix).flatMap(([t, [often]]) => Array(often).fill(t)), used = {}, clues = [];
    let now = solve([], n, w);
    for (let tries = 0; tries < 900 && !now.done; tries++) {
      const t = pick(bag, rnd); if ((used[t] || 0) >= mix[t][1]) continue;
      let c;
      if (t === 'one') {                       // two statements about the same passenger, only one of them true
        const a = plain(pick(['next', 'behind', 'far', 'across', 'row'], rnd), n, plan, rnd), b = plain(pick(['next', 'behind', 'win', 'aisle', 'row', 'side'], rnd), n, plan, rnd);
        b.a = a.a; if (b.b === b.a || a.t === b.t || (a.b !== undefined && a.b === b.b)) continue; c = { t, of: [a, b] };
      } else c = plain(t, n, plan, rnd);
      if (!c || !holds(c, sol, w) || (t === 'one' && !fair(c, Array(n).fill((1 << n) - 1), w))) continue;
      const next = solve([...clues, c], n, w, now.can); if (next.can.every((m, i) => m === now.can[i])) continue;
      clues.push(c); used[t] = (used[t] || 0) + 1; now = next;
    }
    if (!now.done) return null;
    for (const c of shuffle([...clues], rnd)) { const rest = clues.filter(x => x !== c); if (solve(rest, n, w).done) clues.splice(clues.indexOf(c), 1); }
    const named = new Set(clues.flatMap(party)); if (named.size < n) return null;
    // Nor may a simple clue give half of a two-statement clue away. Hard and up must have enough either/or thinking.
    const simple = Array(n).fill((1 << n) - 1); for (const c of clues) if (party(c).length === 1 && c.t !== 'one') for (const [p, m] of apply(c, simple, w)) simple[p] = m;
    if (clues.some(c => c.t === 'one' && !fair(c, simple, w))) return null;
    if (level > 2 && clues.filter(c => c.t === 'one' || c.t === 'view').length < 3) return null;
    shuffle(clues, rnd);
    // About half the clues get an aside, never the same one twice.
    const told = new Set(); for (const c of clues) { c.j = -1; if (c.t === 'one' || rnd() < (level === 4 ? .75 : .4)) continue; const j = Math.floor(rnd() * T[c.t].joke.length); if (!told.has(c.t + j)) { told.add(c.t + j); c.j = j; } }
    return { level, sol, clues };
  }
  function generate(level, rnd = Math.random) {
    for (;;) { const g = make(level, rnd); if (g) return { ...g, cast: shuffle([...CAST.keys()], rnd).slice(0, g.sol.length) }; }
  }
  // The next thing that can be proved from what is on the board. can: seats each passenger could still take.
  function hint(clues, can, seated, w) {
    const one = p => ({ who: p, seat: bits(can[p])[0] });
    for (let p = 0; p < can.length; p++) if (!seated[p] && size(can[p]) === 1) return { kind: 'last', ...one(p) };
    let best = null;
    clues.forEach((c, k) => { for (const [p, m] of apply(c, can, w)) if (m && m !== can[p]) {
      const cut = bits(can[p] & ~m), score = (size(m) === 1 ? 100 : 0) + cut.length;
      if (!best || score > best.score) best = { kind: size(m) === 1 ? 'clue' : 'cut', who: p, clue: k, cut, seat: bits(m)[0], score };
    } });
    if (best?.kind === 'clue') return best;
    for (let s = 0; s < can.length; s++) { const fit = can.map((m, p) => m >> s & 1 ? p : -1).filter(p => p >= 0); if (fit.length === 1 && !seated[fit[0]]) return { kind: 'only', who: fit[0], seat: s }; }
    return best;
  }
  return { PLAN, CAST, TYPES, T, generate, solve, hint, holds, fair, party, line, words, joke, seatName, isWin, bits };
})();
if (typeof module !== 'undefined') module.exports = Seats;

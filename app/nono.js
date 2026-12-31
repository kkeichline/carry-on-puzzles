/* Nonograms: pictures hidden behind number clues. Every puzzle can be finished one line at a time, with no guessing. */
const Nono = (() => {
  const SIZE = [0, 5, 8, 10, 12];
  const C = { red: '#e8553d', orange: '#f0802f', gold: '#e0a100', green: '#3f9f5f', blue: '#2a9bd6', purple: '#8a63d2', pink: '#e86aa0', brown: '#a86b3c', teal: '#1fa39a', grey: '#6f8aa3' };
  // name | one-liner | color | rows. Add new ones only at the END of a level: pictures already seen are remembered by position.
  const PICS = [[], `
a heart|Aw. The feeling is mutual.|red|.#.#./#####/#####/.###./..#..
an arrow|This way up.|orange|..#../.###./#.#.#/..#../..#..
a pine tree|Smells like a car air freshener.|green|..#../.###./#####/..#../..#..
a plane|Your ride is here.|blue|..#../..#../#####/..#../.###.
a cat|It was sitting on the puzzle the whole time.|orange|#...#/#####/#.#.#/#####/.###.
a smiley face|It likes your work.|gold|.#.#./.#.#./#...#/#...#/.###.
a musical note|Of note.|purple|..###/..#../..#../###../###..
an envelope|You've got mail.|blue|#####/##.##/#.#.#/#...#/#####
a cactus|Do not hug.|green|..#.#/#.###/###../..#../..#..
a lightning bolt|Shocking.|gold|..##./.##../####./..#../.#...
an ice cream cone|Quick, before it melts.|pink|.###./#####/.###./.###./..#..
a skull|Alas, poor whoever.|grey|.###./#.#.#/##.##/.###./.#.#.
a tulip|Fresh from the grid.|pink|#.#.#/#####/.###./..#../.##..
an hourglass|No rush. Really.|brown|#####/.###./..#../.###./#####
a check mark|Correct!|green|....#/...##/#.##./####./.##..
a bow tie|Very formal, for a plane.|purple|#...#/##.##/#####/##.##/#...#
a flag|Planted. This grid is yours.|red|####./#####/####./#..../#....
a trophy|First place, seat division.|gold|#####/.###./.###./..#../.###.
a candle|Please don't light it on board.|orange|..#../..#../...../.###./.###.
a T-shirt|One size fits five by five.|teal|##.##/#####/.###./.###./.###.
a crescent moon|A phase it's going through.|gold|.###./##.../##.../##.../.###.`, `
an apple|Keeps the doctor in another row.|red|....##../...#..../.##.###./########/########/########/.######./..#..#..
a sailboat|Slower than a plane. Better snacks.|blue|...#..../...##.../...###../...####./...#..../########/.######./..####..
an umbrella|Pack it and it won't rain.|purple|...##.../.######./########/########/...##.../...##.../##.##.../.####...
a key|Fits nothing you own.|gold|..####../..#..#../..#..#../..####../...##.../...##.../...####./...##...
a ghost|Boo. That's the whole speech.|grey|..####../.######./##.##.##/##.##.##/########/########/########/#.#..#.#
a toadstool|Look, don't lick.|red|..####../.##..##./########/##.##.##/########/...##.../...##.../..####..
a duck|A relative of the one in the safe.|gold|..###.../.#.##.../####..../..##...#/..######/.#######/.######./..####..
a cottage|Window seat included.|brown|...##.../..####../.######./########/.#.##.#./.######./.##..##./.##..##.
a mug of tea|Careful, it's hot.|teal|.#..#.../..#..#../######../########/######.#/########/######../.####...
an anchor|Not much use at 30,000 feet.|grey|..####../..#..#../..####../...##.../.######./#..##..#/########/.######.
a butterfly|Also flies without wifi.|pink|##....##/###..###/########/.######./..####../.######./###..###/##....##
a crown|Your Majesty.|gold|#..##..#/#..##..#/##.##.##/########/########/########/#.#..#.#/########
a snowman|Enjoys the air conditioning.|blue|..####../..####../########/..#..#../..####../.######./########/.######.
a tooth|The whole tooth.|grey|.##..##./########/########/########/.######./.##..##./.##..##./.#....#.
an ice pop|Brain freeze not included.|pink|..####../.######./.######./.######./.######./.######./...##.../...##...
a whale|Having a whale of a time.|blue|#.#...../.#....../.###..##/######.#/#.######/########/#######./.#####..`, `
a teapot|Short and stout.|teal|....##..../...####.../..######../#.########/########.#/.#######.#/..########/..######../..######../...####...
a patient cat|Dinner was four minutes ago.|orange|#..#....../####....../#.##.....#/####.....#/.####....#/.######..#/.#######.#/.#########/.#######../.##.####..
an airliner|Somebody down there is waving.|blue|....##..../....##..../...####.../.########./##########/##..##..##/....##..../...####.../..######../....##....
an octopus|Great at high fives. Well, eights.|purple|...####.../..######../.########./.##.##.##./.##.##.##./.########./..######../.#.#..#.#./#.##..##.#/..#....#..
a hot-air balloon|Legroom: excellent.|red|...####.../.########./###.##.###/###.##.###/###.##.###/.##.##.##./..#.##.#../...#..#.../...####.../...####...
a camera|Say cheese.|grey|.##......./.##.####../##########/###....###/##..##..##/##.####.##/##.####.##/##..##..##/###....###/##########
a penguin|Cannot fly. Has a ticket.|blue|...####.../..######../..#.##.#../..##..##../.########./##.#..#.##/##.#..#.##/##.#..#.##/..##..##../.###..###.
a strawberry|Pick of the bunch.|red|...#..#.../....##..../.########./###.######/#######.##/##.#######/.####.###./.########./..#.####../...####...
a suitcase|Carry-on size, naturally.|brown|...####.../...#..#.../##########/#.######.#/#.######.#/#.######.#/#.######.#/#.######.#/##########/.##....##.
a robot|It solved this in 0.002 seconds.|teal|....##..../.########./.#..##..#./.########./.##....##./...####.../##########/#.######.#/#.######.#/..##..##..
a lighthouse|Light reading.|red|....##..../...####.../##.#..#.##/...####.../...####.../...#..#.../..######../..##..##../..######../##########
a dinosaur|Older than that sandwich in the safe.|green|.....####./.....#.###/.....#####/#....####./#...####../##.######./########.#/.#######../..#####.../..##.##...
a frog|Hopped the whole way here.|green|.##....##./#.##..##.#/####..####/##########/##.####.##/###....###/.########./.########./##.####.##/##..##..##`, `
a castle|Mostly drafts, honestly.|grey|#.#......#.#/###......###/###.#..#.###/#.#.####.#.#/############/###.####.###/############/####.##.####/############/####....####/####....####/####....####
an owl|Who? You. Well done.|brown|.#........#./.###....###./.##########./.#...##...#./.#.#.##.#.#./.#...##...#./.####..####./############/###.#..#.###/####.##.####/.##########./...##..##...
an elephant|It packed its own trunk.|grey|..####....../.########.../###########./##.#########/############/############/##.#########/##.#######.#/##.#######../#..###.###../#..###.###../##.###.###..
a space rocket|A slightly higher window seat.|red|.....##...../....####..../...######.../...##..##.../...##..##.../...######.../...######.../..########../.##########./###.####.###/##...##...##/.....##.....
a giraffe|Always gets the aisle.|gold|..#.#......./..####....../.##.##....../#####......./..####....../...###....../...####...../...#########/...#########/...###..###./...#.#..#.#./...#.#..#.#.
a steam train|Right on time, for once.|red|.......#####/.##.....#.#./.##.....#.#./.##..##.#.#./.##..##.####/############/############/#.##########/############/############/.##..##..##./.##..##..##.
a bear|Do not wake before landing.|brown|.###....###./#####..#####/############/.##########./.##.####.##./.##.####.##./####....####/###..##..###/###.####.###/###..##..###/.####..####./..########..
a birthday cake|Make a wish. Preferably an upgrade.|pink|..##.##.##../..##.##.##../..##.##.##../.##########./############/#.##.##.##.#/#...#...#..#/############/############/#..........#/############/.##########.
a sailing ship|No middle seats.|blue|.....##...../.....###..../..##.####.../.###.#####../####.######./####.#######/.....#....../############/.##########./.##.##.##.#./..########../#.##.##.##.#
a cup of coffee|Refills on the next cart.|brown|...#..#...../..#..#....../...#..#...../............/#########.../############/#########..#/#########..#/############/#########.../.#######..../############
a fox|Clever. Takes one to know one.|orange|#..........#/##........##/###......###/####....####/############/##..####..##/##..####..##/############/.####..####./..###..###../...######.../.....##.....
a taxi|The meter's running.|gold|....####..../..########../..#..##..#../.##..##..##./############/############/#.########.#/############/############/.###....###./.###....###./.##......##.`]
    .map(t => typeof t === 'string' ? t.trim().split('\n').map(l => { const [name, line, color, art] = l.split('|'); return { name, line, color: C[color], art: art.replace(/\//g, '').replace(/#/g, '1').replace(/\./g, '0') }; }) : t);
  // Past the pictures there are visitors: made-up creatures, so there is always a fresh puzzle.
  const FIRST = ['Zor', 'Bli', 'Mox', 'Quib', 'Plon', 'Wub', 'Gleep', 'Fizz', 'Orb', 'Tka', 'Snor', 'Yim'], LAST = ['blax', 'bo', 'zle', 'nok', 'dor', 'ble', 'vix', 'tron', 'mo', 'wick', 'pip', 'loo'];
  const LINES = ['Just visiting.', 'It says it comes in peace.', 'Seat 14C.', 'It would like the window.', 'Traveling light-years, traveling light.', 'It asked if you were going to finish your pretzels.', 'It has never seen a nonogram either.', 'Take me to your loyalty desk.'];
  const ONEWAY = ['a check mark', 'a musical note'];
  const COLORS = Object.values(C), CREW = FIRST.length * LAST.length * LINES.length * COLORS.length;

  const row = (s, n, r) => [...s.slice(r * n, r * n + n)].map(Number), col = (s, n, c) => [...Array(n)].map((_, r) => +s[r * n + c]);
  const runs = line => { const out = []; let k = 0; for (const v of [...line, 0]) if (v === 1) k++; else if (k) { out.push(k); k = 0; } return out; };
  // Lines 0..n-1 are rows, n..2n-1 are columns.
  const cellsOf = (n, i) => [...Array(n)].map((_, k) => i < n ? i * n + k : k * n + i - n);
  const lineOf = (s, n, i) => i < n ? row(s, n, i) : col(s, n, i - n);
  const cluesOf = (s, n) => [...Array(2 * n)].map((_, i) => runs(lineOf(s, n, i)));
  const cache = new Map();
  function ways(clue, n) {                     // every way to lay this clue along a line of n squares
    const key = n + ':' + clue; if (cache.has(key)) return cache.get(key);
    const out = [];
    (function put(k, at, line) {
      if (k === clue.length) { out.push([...line, ...Array(n - line.length).fill(0)]); return; }
      const rest = clue.slice(k).reduce((a, b) => a + b + 1, -1);
      for (let s = at; s + rest <= n; s++) { const l = [...line, ...Array(s - line.length).fill(0), ...Array(clue[k]).fill(1)]; put(k + 1, s + clue[k] + 1, l); }
    })(0, 0, []);
    cache.set(key, out); return out;
  }
  // What one line proves. know: 0 unknown, 1 filled, 2 empty. Gives null if nothing fits.
  function deduce(clue, know) {
    const fit = ways(clue, know.length).filter(w => w.every((v, k) => !know[k] || (know[k] === 1) === (v === 1)));
    return fit.length ? { ways: fit.length, line: know.map((k, x) => k || (fit.every(w => w[x]) ? 1 : fit.some(w => w[x]) ? 0 : 2)) } : null;
  }
  function solve(clues, n) {
    const g = Array(n * n).fill(0); let turns = 0;
    for (let moved = true; moved;) {
      moved = false; turns++;
      for (let i = 0; i < 2 * n; i++) { const at = cellsOf(n, i), d = deduce(clues[i], at.map(c => g[c])); if (!d) return null; at.forEach((c, k) => { if (g[c] !== d.line[k]) { g[c] = d.line[k]; moved = true; } }); }
    }
    return { done: g.every(Boolean), grid: g.map(v => v === 1 ? 1 : 0).join(''), turns };
  }
  // The line that proves the most right now, best for a hint. Squares you filled count most.
  function hint(sol, n, cells) {
    const clues = cluesOf(sol, n); let best = null;
    for (let i = 0; i < 2 * n; i++) {
      const at = cellsOf(n, i), know = at.map(c => +cells[c]), d = deduce(clues[i], know); if (!d) continue;
      const fill = at.filter((c, k) => !know[k] && d.line[k] === 1), empty = at.filter((c, k) => !know[k] && d.line[k] === 2);
      const score = fill.length * 20 + empty.length - (d.ways > 1 ? .5 : 0); if (score > 0 && (!best || score > best.score)) best = { i, fill, empty, only: d.ways === 1, clue: clues[i], score };
    }
    return best;
  }
  const flip = (s, n) => [...Array(n)].map((_, r) => row(s, n, r).reverse().join('')).join('');
  const whole = (s, n) => {                    // all one piece, touching all four sides
    const on = [...s].map((v, i) => v === '1' ? i : -1).filter(i => i >= 0), seen = new Set([on[0]]), todo = [on[0]];
    while (todo.length) { const c = todo.pop(), x = c % n; for (const d of [c - n, c + n, x ? c - 1 : -1, x < n - 1 ? c + 1 : -1]) if (s[d] === '1' && !seen.has(d)) { seen.add(d); todo.push(d); } }
    return seen.size === on.length;
  };
  function creature(n, rnd) {
    const h = Math.ceil(n / 2), mid = n / 2;
    for (let tries = 0; tries < 4000; tries++) {
      const half = [...Array(n)].map((_, r) => [...Array(h)].map((_, c) => rnd() < (r === 0 || r === n - 1 ? .42 : .9 - .35 * Math.abs((h - 1 - c) / h) ** 2 - .3 * Math.abs((r + .5 - mid) / mid) ** 3) ? 1 : 0));
      const eye = Math.floor(n * .3), ex = Math.max(1, Math.floor(h / 2)); half[eye][ex] = 0; for (const [y, x] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (half[eye + y]?.[ex + x] !== undefined) half[eye + y][ex + x] = 1;
      const s = half.map(r => { const m = r.slice().reverse(); return [...r, ...(n % 2 ? m.slice(1) : m)].join(''); }).join('');
      const clues = cluesOf(s, n);
      if (clues.some(c => !c.length || c.length > 5) || !whole(s, n)) continue;
      if (solve(clues, n)?.done) return s;
    }
    return null;
  }
  function generate(level, seen, rnd = Math.random) {
    const n = SIZE[level], pics = PICS[level], known = (Array.isArray(seen) ? seen : []).filter(i => Number.isInteger(i) && i >= 0 && i < pics.length);
    const fresh = pics.map((_, i) => i).filter(i => !known.includes(i)), alien = rnd() < (fresh.length ? .25 : .5) && creature(n, rnd);
    if (alien) return { level, n, sol: alien, pic: -1, crew: Math.floor(rnd() * CREW), seen: known };
    const pool = fresh.length ? fresh : pics.map((_, i) => i).filter(i => i !== known.at(-1)), pic = pool[Math.floor(rnd() * pool.length)];
    // Some pictures come facing the other way, unless that would be wrong.
    return { level, n, sol: rnd() < .5 && !ONEWAY.includes(pics[pic].name) ? flip(pics[pic].art, n) : pics[pic].art, pic, crew: 0, seen: fresh.length ? [...known, pic] : [pic] };
  }
  const label = g => {
    if (g.pic >= 0) return PICS[g.level][g.pic];
    let k = g.crew; const take = a => { const v = a[k % a.length]; k = Math.floor(k / a.length); return v; };
    return { name: take(FIRST) + take(LAST), line: take(LINES), color: take(COLORS), alien: true };
  };
  return { SIZE, PICS, CREW, generate, solve, hint, cluesOf, cellsOf, lineOf, runs, label, creature, flip };
})();
if (typeof module !== 'undefined') module.exports = Nono;

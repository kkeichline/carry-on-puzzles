{
const $ = id => document.getElementById(id), KEY = 'carry-on-1';
const GAMES = ['cq', 'su', 'sa', 'pi', 'sc', 'll', 'ob'];
const NAMES = { cq: ['', 'Easy', 'Medium', 'Hard', 'Expert'], su: ['', 'Easy', 'Medium', 'Hard', 'Expert'], sa: ['', 'Starter', 'Tricky', 'Hard', 'Fiendish'], pi: ['', 'Easy', 'Medium', 'Hard', 'Expert'], sc: ['', 'Easy', 'Medium', 'Hard', 'Expert'], ll: ['', 'Easy', 'Medium', 'Hard', 'Expert'], ob: ['', 'Easy', 'Medium', 'Hard', 'Expert'] };
const TITLE = { cq: 'Cryptoquip', su: 'Sudoku', sa: 'Safecracker', pi: 'nonogram', sc: 'seating', ll: 'lost luggage', ob: 'overhead bin' };
let S = { view: 'home', cq: null, seen: {}, su: null, sa: null, pi: null, sc: null, ll: null, ob: null, helped: false, helpedPi: false, helpedSc: false, helpedLl: false, helpedOb: false };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- shell ---------- */
document.querySelectorAll('[data-view]').forEach(v => { v.innerHTML = Art.window(v.dataset.view); });
$('trail').innerHTML = Art.trail;
for (const g of GAMES) $(g).querySelector('.bar').insertAdjacentHTML('beforeend', Art.flight(g));
const fly = (g, part) => $(g).style.setProperty('--fly', Math.max(0, Math.min(1, part)).toFixed(3));
function show(view) {
  dropStroke(); dropBag();
  S.view = view; if (view !== 'home') S.last = view; save();
  for (const v of ['home', ...GAMES]) $(v).hidden = v !== view;
  scrollTo(0, 0);
  const open = GAMES.filter(g => S[g] && !S[g].done), newest = open.includes(S.last) ? S.last : open[0];
  if (view === 'home') for (const g of GAMES) { const live = S[g] && !S[g].done; $(g + '-resume').hidden = !live; $(g + '-resume').classList.toggle('last', g === newest); if (live) $(g + '-resume').textContent = `Continue ${NAMES[g][S[g].level]} puzzle`; }
  if (view === 'cq') { layCq(); drawCq(); }
  if (view === 'su') drawSu();
  if (view === 'sa') drawSa();
  if (view === 'pi') { layPi(); drawPi(); }
  if (view === 'sc') { laySc(); drawSc(); }
  if (view === 'll') { layLl(); drawLl(); }
  if (view === 'ob') { layOb(); drawOb(); }
}
function ask(h, p, yes, no, onYes, onNo) {
  $('ask-h').textContent = h; $('ask-p').textContent = p; $('ask-yes').textContent = yes; $('ask-no').textContent = no;
  $('ask-yes').onclick = () => { $('ask').close(); onYes(); }; $('ask-no').onclick = () => { $('ask').close(); onNo?.(); };
  $('ask').showModal();
}
// Games with rules explain themselves the first time.
const RULES = { sa: ['help', 'helped'], pi: ['pi-help', 'helpedPi'], sc: ['sc-help', 'helpedSc'], ll: ['ll-help', 'helpedLl'], ob: ['ob-help', 'helpedOb'] };
const rules = g => { const [id, flag] = RULES[g]; S[flag] = true; save(); $(id).showModal(); };
function start(g, level) {
  const go = () => { dropStroke(); dropBag(); S[g] = { cq: newCq, su: newSu, sa: newSa, pi: newPi, sc: newSc, ll: newLl, ob: newOb }[g](level); show(g); if (RULES[g] && !S[RULES[g][1]]) rules(g); };
  if (S[g] && !S[g].done && S[g].touched) ask('Start a new puzzle?', `Your ${NAMES[g][S[g].level]} ${TITLE[g]} puzzle isn't finished.`, 'Start new', 'Keep the old one', go, () => show(g));
  else go();
}
// Winning happens on the game screen itself: the controls give way to the result.
for (const [g, host] of [['cq', '.desk'], ['su', '.side'], ['sa', '.left'], ['pi', '.side'], ['sc', '.side'], ['ll', '.side'], ['ob', '.side']]) {
  const w = document.createElement('section'); w.className = 'win'; w.id = g + '-win';
  w.innerHTML = (Art.scenes[g] || '') + '<h2 tabindex="-1"></h2><p></p><div class="row"><button class="go">Play another</button><button>Menu</button></div>';
  $(g).querySelector(host).append(w);
  const [again, menu] = w.querySelectorAll('button');
  again.onclick = () => start(g, S[g].level); menu.onclick = () => show('home');
}
const over = g => $(g).classList.toggle('over', !!S[g].done);
function won(g, head, text) {
  const w = $(g + '-win'); const h = w.querySelector('h2'); h.textContent = head; w.querySelector('p').textContent = text;
  over(g); h.focus({ preventScroll: true });
  if (g === 'sa' || g === 'pi' || g === 'sc' || g === 'll' || g === 'ob') scrollTo(0, 0); else w.scrollIntoView({ block: 'nearest' });
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pop = (els, wait = (_, i) => i * 45) => { if (!calm.matches) els.forEach((el, i) => el.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 260, delay: wait(el, i), easing: 'ease-out' })); };
for (const g of GAMES) {
  $(g + '-lv').innerHTML = NAMES[g].slice(1).map((n, i) => `<button data-n="${i + 1}">${n}</button>`).join('');
  $(g + '-lv').onclick = e => { const n = e.target.closest('button')?.dataset.n; if (n) start(g, +n); };
  $(g + '-resume').onclick = () => { try { show(g); } catch { S[g] = null; show('home'); } };
  $(g + '-new').onclick = () => start(g, S[g].level);
}
document.querySelectorAll('[data-home]').forEach(b => b.onclick = () => show('home'));
document.querySelectorAll('[data-rules]').forEach(b => b.onclick = () => { dropBag(); rules(b.dataset.rules); });
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

/* ---------- cryptoquips ---------- */
function newCq(level) {
  const { seen, ...q } = Quip.generate(level, S.seen[level]); S.seen[level] = seen;
  const guess = Object.fromEntries(q.given.map(c => [c, q.key[c]]));
  return { ...q, guess, sel: [...q.cipher].find(c => q.key[c] && !guess[c]), undo: [], hints: 0, check: false, done: false, touched: false };
}
$('keys').innerHTML = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map(r => `<div>${[...r].map(c => `<button data-k="${c}">${c}</button>`).join('')}</div>`).join('');
const isL = c => c >= 'A' && c <= 'Z';
function layCq() {
  // A hyphen may end a line; words never break anywhere else.
  const parts = S.cq.cipher.split(' ').map(w => w.split(/(?<=-)/));
  $('quote').style.setProperty('--n', Math.max(...parts.flat().map(p => p.length)));
  $('quote').innerHTML = parts.map(w => `<span class="word">${w.map(p => `<span class="part">${[...p].map(c => isL(c) ? `<button data-c="${c}"><b></b><small>${c}</small></button>` : `<i>${c}</i>`).join('')}</span>`).join('')}</span>`).join('');
}
let cqMsg = '';
function drawCq() {
  const g = S.cq, used = Object.values(g.guess);
  over('cq'); { const all = lettersCq(g); fly('cq', all.filter(c => g.guess[c]).length / all.length); } $('cq-title').textContent = NAMES.cq[g.level] + ' cryptoquip';
  document.querySelectorAll('#quote button').forEach(b => {
    const c = b.dataset.c, v = g.guess[c], bad = g.check && v && v !== g.key[c];
    b.firstChild.textContent = v || ''; b.classList.toggle('sel', c === g.sel && !g.done); b.classList.toggle('given', g.given.includes(c)); b.classList.toggle('bad', !!bad);
    b.setAttribute('aria-label', `Code ${c}, ${v ? 'is ' + v : 'empty'}${bad ? ', mistake' : ''}`);
  });
  document.querySelectorAll('#keys button').forEach(b => { const u = used.includes(b.dataset.k); b.classList.toggle('used', u); b.classList.toggle('fixed', g.given.some(c => g.guess[c] === b.dataset.k)); b.setAttribute('aria-label', b.dataset.k + (u ? ', used' : '')); });
  const n = [...g.cipher].filter(c => c === g.sel).length;
  $('cq-say').textContent = g.done ? 'Solved!' : cqMsg ? cqMsg : g.given.includes(g.sel) ? `${g.sel} is already solved. It stands for ${g.guess[g.sel]}.` : `What does ${g.sel} stand for? It appears ${n === 1 ? 'once' : n + ' times'}.`;
  cqMsg = '';
  $('cq-undo').disabled = !g.undo.length || g.done; $('cq-erase').disabled = $('cq-hint').disabled = g.done; $('cq-check').setAttribute('aria-pressed', g.check);
}
const lettersCq = g => [...new Set([...g.cipher].filter(isL))];
function setCq(change) {
  const g = S.cq; if (g.done) return;
  g.undo.push([{ ...g.guess }, g.sel]); if (g.undo.length > 60) g.undo.shift(); g.touched = true;
  change(g);
  settleCq();
}
function reveal() {                           // the keyboard may be covering the next letter
  const b = [...document.querySelectorAll('#quote .sel')], top = document.querySelector('#cq .desk').getBoundingClientRect().top;
  if (b.length && !b.some(x => { const r = x.getBoundingClientRect(); return r.top >= 0 && r.bottom <= top; })) scrollBy(0, b[0].getBoundingClientRect().bottom - top + 12);
}
function settleCq() {
  const g = S.cq, all = lettersCq(g), before = [...document.querySelectorAll('#quote button')].filter(b => b.firstChild.textContent === g.guess[b.dataset.c]).map(b => b.dataset.c);
  g.done = all.every(c => g.guess[c] === g.key[c]);
  if (!g.done && g.guess[g.sel]) {           // move on to the next empty letter
    const text = [...g.cipher].filter(isL), at = text.indexOf(g.sel);
    g.sel = [...text.slice(at), ...text].find(c => !g.guess[c]) || g.sel;
  }
  drawCq(); save(); if (!g.done) reveal();
  pop([...document.querySelectorAll('#quote button')].filter(b => g.guess[b.dataset.c] && !before.includes(b.dataset.c)).map(b => b.firstChild));
  if (g.done) won('cq', Quip.raw[g.id], g.hints ? `Solved with ${g.hints} hint${g.hints > 1 ? 's' : ''}.` : 'Solved with no hints.');
  else if (all.every(c => g.guess[c])) ask('Not quite', 'Every letter is filled in, but something is off.', 'Show mistakes', 'Keep looking', () => { g.check = true; drawCq(); save(); });
}
const typeCq = k => {
  const g = S.cq, from = Object.keys(g.guess).find(c => g.guess[c] === k); if (g.done) return;
  if (g.given.includes(g.sel)) return drawCq();
  if (g.given.includes(from)) { cqMsg = `${k} is already placed for you.`; return drawCq(); }
  if (from && from !== g.sel) cqMsg = `${k} moved from ${from} to ${g.sel}.`;
  setCq(g => { for (const c in g.guess) if (g.guess[c] === k) delete g.guess[c]; g.guess[g.sel] = k; });
};
const eraseCq = () => { const g = S.cq; if (g.guess[g.sel] && !g.given.includes(g.sel)) setCq(g => { delete g.guess[g.sel]; }); };
$('quote').onclick = e => { const b = e.target.closest('button'); if (b && !S.cq.done) { S.cq.sel = b.dataset.c; drawCq(); save(); } };
$('keys').onclick = e => { const b = e.target.closest('button'); if (b) typeCq(b.dataset.k); };
$('cq-erase').onclick = eraseCq;
$('cq-undo').onclick = () => { const g = S.cq, was = JSON.stringify(g.guess); if (g.done || !g.undo.length) return; do [g.guess, g.sel] = g.undo.pop(); while (g.undo.length && JSON.stringify(g.guess) === was); const at = g.sel; g.done = lettersCq(g).every(c => g.guess[c] === g.key[c]); if (g.done) settleCq(); else { g.sel = at; drawCq(); save(); } };
$('cq-check').onclick = () => { S.cq.check = !S.cq.check; drawCq(); save(); };
$('cq-hint').onclick = () => {
  const g = S.cq, right = c => g.guess[c] === g.key[c], c = right(g.sel) ? lettersCq(g).find(c => !right(c)) : g.sel;
  if (!c || g.done) return;
  // A hint is permanent, so write it into the undo history as well.
  const k = g.key[c]; for (const s of [g.guess, ...g.undo.map(u => u[0])]) { for (const x in s) if (s[x] === k) delete s[x]; s[c] = k; }
  g.sel = c; g.given.push(c); g.hints++; g.touched = true; settleCq();
};
addEventListener('keydown', e => {
  if (S.view !== 'cq' || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const g = S.cq, m = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (/^[a-z]$/i.test(e.key)) typeCq(e.key.toUpperCase());
  else if (e.key === 'Backspace' || e.key === 'Delete') eraseCq();
  else if (m) { const all = lettersCq(g); g.sel = all[(all.indexOf(g.sel) + m + all.length) % all.length]; drawCq(); save(); }
});

/* ---------- sudoku ---------- */
const newSu = level => { const p = Sudoku.generate(level); return { level, puzzle: p.puzzle, solution: p.solution, val: p.puzzle.slice(), notes: Array(81).fill(0), undo: [], sel: p.puzzle.indexOf(0), pen: false, check: false, done: false, touched: false }; };
$('board').innerHTML = [...Array(81)].map((_, c) => `<button data-c="${c}" class="${c % 9 === 2 || c % 9 === 5 ? 'r' : ''} ${[2, 5].includes(Math.floor(c / 9)) ? 'b' : ''}"></button>`).join('');
$('pad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}<small></small></button>`).join('') + '<button id="erase">Erase</button>';
const cells = [...$('board').children];
let suMsg = '';
function drawSu() {
  const g = S.su, v = g.val[g.sel];
  over('su'); fly('su', g.val.filter((v, c) => v && !g.puzzle[c]).length / g.puzzle.filter(v => !v).length); $('su-title').textContent = `${NAMES.su[g.level]} Sudoku`;
  cells.forEach((b, c) => {
    const n = g.val[c], bad = n && (g.check && n !== g.solution[c] || !g.puzzle[c] && Sudoku.peers[c].some(p => g.val[p] === n));
    b.innerHTML = n ? n : g.notes[c] ? `<span class="mini">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<span>${g.notes[c] >> d & 1 ? d : ''}</span>`).join('')}</span>` : '';
    const on = (k, t) => b.classList.toggle(k, !!t);
    on('given', g.puzzle[c]); on('bad', bad); on('sel', c === g.sel); on('same', c !== g.sel && v && n === v); on('near', c !== g.sel && Sudoku.peers[g.sel].includes(c));
    const marks = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => g.notes[c] >> d & 1);
    b.setAttribute('aria-label', `Row ${Math.floor(c / 9) + 1} column ${c % 9 + 1}, ${n || (marks.length ? 'notes ' + marks.join(' ') : 'empty')}${bad ? ', mistake' : ''}`);
  });
  $('su-say').textContent = g.done ? 'Solved!' : suMsg; suMsg = '';
  $('pad').querySelectorAll('[data-d]').forEach((b, i) => { const left = 9 - g.val.filter(x => x === i + 1).length; b.lastChild.textContent = left > 0 ? left + ' left' : 'done'; b.style.opacity = left > 0 ? 1 : .45; });
  $('notes').setAttribute('aria-pressed', g.pen); $('check').setAttribute('aria-pressed', g.check); $('undo').disabled = !g.undo.length || g.done; $('erase').disabled = $('su-hint').disabled = g.done;
}
function enter(d) {
  const g = S.su, c = g.sel; if (g.done || g.puzzle[c]) return;
  if (!d && !g.val[c] && !g.notes[c]) return;
  if (d && g.pen && g.val[c]) return;
  g.undo.push([g.val.slice(), g.notes.slice()]); if (g.undo.length > 60) g.undo.shift(); g.touched = true;
  if (!d) { g.val[c] = 0; g.notes[c] = 0; }
  else if (g.pen) g.notes[c] ^= 1 << d;
  else if (g.val[c] === d) g.val[c] = 0;
  else { g.val[c] = d; g.notes[c] = 0; for (const p of Sudoku.peers[c]) g.notes[p] &= ~(1 << d); }
  if (g.val.every((x, i) => x === g.solution[i])) g.done = true;
  drawSu(); save();
  if (d && !g.pen) {                        // a finished row, column or box gives a little ripple
    const full = Sudoku.units.filter(u => u.includes(c) && new Set(u.map(x => g.val[x]).filter(Boolean)).size === 9);
    pop([...new Set(g.done ? cells.keys() : full.flat())].sort((a, b) => a - b).map(x => cells[x]).slice(0, 27));
  }
  if (g.done) won('su', 'Landed!', `Every square in its place. That's ${g.level === 1 || g.level === 4 ? 'an' : 'a'} ${NAMES.su[g.level]} puzzle solved.`);
  else if (g.val.every(Boolean)) ask('Not quite', 'The board is full, but something is off.', 'Show mistakes', 'Keep looking', () => { g.check = true; drawSu(); save(); });
}
$('board').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { S.su.sel = +b.dataset.c; drawSu(); save(); } };
$('pad').onclick = e => { const b = e.target.closest('[data-d]'); if (b) enter(+b.dataset.d); };
$('erase').onclick = () => enter(0);
$('su-hint').onclick = () => {
  const g = S.su; if (g.done) return;
  const bad = g.val.findIndex((v, c) => v && v !== g.solution[c]);
  if (bad >= 0) { g.sel = bad; suMsg = `${g.val[bad]} is wrong here. Fix this one first.`; }
  else { const h = Sudoku.hint(g.val, g.solution); g.sel = h.c; suMsg = h.text; }
  drawSu(); save();
};
$('undo').onclick = () => { const g = S.su, u = g.undo.pop(); if (u && !g.done) { [g.val, g.notes] = u; drawSu(); save(); } };
$('notes').onclick = () => { S.su.pen = !S.su.pen; drawSu(); save(); };
$('check').onclick = () => { S.su.check = !S.su.check; drawSu(); save(); };
addEventListener('keydown', e => {
  if (S.view !== 'su' || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey) return;
  const g = S.su, m = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (m) { e.preventDefault(); if (Math.abs(m) === 1 ? Math.floor((g.sel + m) / 9) === Math.floor(g.sel / 9) && g.sel + m >= 0 : g.sel + m >= 0 && g.sel + m < 81) g.sel += m; drawSu(); cells[g.sel].focus(); }
  else if (/^[1-9]$/.test(e.key) && !e.repeat) enter(+e.key);
  else if (e.key === 'Backspace' || e.key === 'Delete') enter(0);
  else if (e.key === 'n') $('notes').click();
});

/* ---------- safecracker ---------- */
const newSa = level => ({ ...Safe.generate(level), dials: [1, 1, 1], log: [], wrong: [], cross: [0, 0, 0], out: {}, say: level === 4 ? 'Each sensor shows two questions but watches only one. Tap a question to cross it out.' : 'Set any code on the dials, then check it with a sensor.', done: false, touched: false });
const LOOT = [
  ['a rubber duck', 'All that security, for this.', '<path d="M66 72q-8-20 6-14 8 6 22 4-10-26 12-30 22-2 20 20 14 6 8 24-6 16-32 16-30 0-36-20z" fill="#ffd94a"/><path d="M125 44l16 4q-4 9-16 7z" fill="#ff7a33"/><circle cx="113" cy="43" r="3.5" fill="#10233f"/><path d="M84 72q10 10 24 2" fill="none" stroke="#e0b020" stroke-width="4" stroke-linecap="round"/>'],
  ['one missing sock', 'So that is where it went.', '<path d="M84 24h30v34q0 6 6 9l16 8q10 6 5 14-4 5-12 4l-32-6q-13-3-13-17z" fill="#27b2e0"/><path d="M84 24h30v11H84z" fill="#fff"/><path d="M84 42h30v7H84z" fill="#ff7a33"/><path d="M129 71q-9 8-7 19l7 2q8 1 12-4 5-8-5-14z" fill="#fff"/>'],
  ['a very old sandwich', 'Close the door. Quickly.', '<path d="M58 56q0-26 42-26t42 26z" fill="#e2a55b"/><path d="M54 58q8 9 15 0 8 9 15 0 8 9 16 0 8 9 15 0 8 9 16 0 7 9 15 0v7H54z" fill="#7cc35a"/><path d="M58 65h84v7H58z" fill="#ff8d7a"/><path d="M58 73h84v5q0 12-12 12H70q-12 0-12-12z" fill="#e2a55b"/>'],
  ['a spare key to the safe', 'That would have been handy.', '<circle cx="76" cy="60" r="19" fill="none" stroke="#ffd94a" stroke-width="10"/><path d="M95 55h54v10h-7v12h-9V65h-7v9h-9v-9H95z" fill="#ffd94a"/>']
];
const DIAL = ['Left', 'Middle', 'Right'], same = (a, b) => a.join() === b.join();
$('dials').innerHTML = DIAL.map((d, i) => `<div class="dial"><b>${d}</b><button data-i="${i}" data-s="1" aria-label="${d} dial up">▲</button><div class="face"><i></i><span></span></div><button data-i="${i}" data-s="-1" aria-label="${d} dial down">▼</button></div>`).join('');
$('grid').innerHTML = DIAL.map((d, i) => `<div><span>${d}</span>${[1, 2, 3, 4, 5].map(n => `<button data-i="${i}" data-n="${n}" aria-label="${d} ${n}">${n}</button>`).join('')}</div>`).join('');
// The winning code never counts, but only once the safe is open: a count that didn't go up would give it away.
const tries = g => new Set([...g.log.map(t => t.code), ...g.wrong].filter(c => !g.done || !same(c, g.secret)).map(c => c.join())).size;
const fits = g => Safe.possible(g.sensors, g.log).filter(c => !g.wrong.some(w => same(w, c)));
const phrase = (id, code) => { const f = Safe.facts[id]; return f.say[f.f(code)]; };
// Which question the player believes a sensor watches: the only one, or the one left after crossing out.
const live = (g, i) => { const f = g.sensors[i].facts; return f.length === 1 ? f[0] : g.out?.[i] == null ? null : f[1 - g.out[i]]; };
// Mark each possible answer 'yes', 'no' or '' from the checks so far.
const marks = (id, tests) => { const f = Safe.facts[id], yes = tests.filter(t => t.yes).map(t => f.f(t.code)), no = tests.filter(t => !t.yes).map(t => f.f(t.code)); const m = f.say.map((_, k) => no.includes(k) ? 'no' : yes.includes(k) ? 'yes' : yes.length ? 'no' : ''); return m.filter(x => x !== 'no').length === 1 ? m.map(x => x || 'yes') : m; };
// Two different answers can't both be the secret's: the wrong question was crossed out.
const clash = (id, tests) => { const f = Safe.facts[id].f, yes = new Set(tests.filter(t => t.yes).map(t => f(t.code))); return yes.size > 1 || tests.some(t => !t.yes && yes.has(f(t.code))); };
function learned(g, i, t) {
  const id = live(g, i);
  if (!id) { const [a, b] = g.sensors[i].facts.map(f => phrase(f, t.code)); return `At least one of these is ${t.yes ? 'true' : 'false'}: ${a}, or ${b}.`; }
  if (marks(id, g.log.filter(x => x.sensor === i)).every(m => m === 'no') || clash(id, g.log.filter(x => x.sensor === i))) return 'That can\'t be right, so this sensor must be watching the other question. Tap to un-cross it.';
  if (t.yes) return `In the secret code, ${phrase(id, t.code)}.`;
  const m = marks(id, g.log.filter(x => x.sensor === i)), rest = Safe.facts[id].say.filter((_, k) => m[k] !== 'no');
  return rest.length && rest.length < 3 ? `So in the secret code, ${rest.join(', or ')}.` : `So this is not true of the secret code: ${phrase(id, t.code)}.`;
}
let saFlash = '';
function drawSa() {
  const g = S.sa, now = g.log.filter(t => same(t.code, g.dials)), left = 3 - now.length, code = g.dials.join(' '), n = tries(g), f = fits(g).length;
  over('sa'); fly('sa', g.done ? 1 : Math.min(.9, tries(g) / (g.par + 1))); $('inside').hidden = !g.done; $('sa-title').textContent = NAMES.sa[g.level] + ' safe';
  document.querySelectorAll('#dials .face').forEach((el, i) => { el.lastChild.textContent = g.dials[i]; el.firstChild.style.transform = `rotate(${g.dials[i] * 72}deg)`; });
  $('lights').innerHTML = [0, 1, 2].map(i => `<i class="${i < left ? 'on' : ''}"></i>`).join('') + `<span>${saFlash ? saFlash : left ? `${left} check${left > 1 ? 's' : ''} left` : 'Change a dial'}</span>`;
  saFlash = '';
  $('lead').textContent = `Test codes used: ${n}. Good target: ${g.par}.` + (g.wrong.length ? ` Not the code: ${g.wrong.map(w => w.join(' ')).join(', ')}.` : '') + (g.level === 1 && !g.done ? ` ${f} code${f === 1 ? ' matches' : 's match'} your answers so far.` : '');
  $('say').textContent = g.say;
  $('sensors').innerHTML = g.sensors.map((s, i) => {
    const t = now.find(t => t.sensor === i), known = g.log.filter(t => t.sensor === i), id = live(g, i), two = s.facts.length > 1;
    const q = s.facts.map((fid, j) => {
      const F = Safe.facts[fid], out = two && g.out?.[i] === j, m = fid === id ? marks(fid, known) : [];
      const chips = F.opts.split(' / ').map((o, k) => `<span class="${m[k] || ''} ${F.f(g.dials) === k ? 'mine' : ''}">${o}</span>`).join('');
      return `${two ? `<button class="name" data-q="${i},${j}" aria-pressed="${out}">${F.name}</button>` : `<h3>${F.name}</h3>`}<div class="chips ${out ? 'out' : ''}">${chips}</div>`;
    }).join('<em>or (only one is being watched)</em>');
    const list = !known.length ? '' : id ? `<p class="done">${known.map(t => `${t.code.join(' ')} ${t.yes ? 'same' : 'different'}`).join(', ')}${two && (marks(id, known).every(m => m === 'no') || clash(id, known)) ? '. <b>That can\'t be right. It must be watching the other question.</b>' : ''}</p>`
      : `<ul>${known.map(t => `<li><b>${t.code.join(' ')} ${t.yes ? 'same' : 'different'}.</b> ${learned(g, i, t)}</li>`).join('')}</ul>`;
    return `<div class="sensor"><div class="top"><div class="q">${q}</div>${t ? `<span class="ans ${t.yes ? 'yes' : 'no'}">${t.yes ? 'Same' : 'Different'}</span>` : `<button class="chk" data-i="${i}" ${!left || g.done ? 'disabled' : ''}>Check<br>${code}</button>`}</div>${list}</div>`;
  }).join('');
  document.querySelectorAll('#grid button').forEach(b => { const x = g.cross[b.dataset.i] >> b.dataset.n & 1; b.classList.toggle('x', !!x); b.setAttribute('aria-label', `${DIAL[b.dataset.i]} ${b.dataset.n}${x ? ', crossed off' : ''}`); });
  const show = f > 1 && f < 6 && (g.peek || g.level === 1);
  $('hint').textContent = show ? 'Show me those codes' : 'Hint: how many codes still fit?';
  $('open').disabled = g.done; $('hint').hidden = g.done || (g.level === 1 && !show);
}
const upSa = say => { if (say) S.sa.say = say; drawSa(); save(); };
$('dials').onclick = e => { const b = e.target.closest('button'), g = S.sa; if (!b || g.done) return; g.dials[b.dataset.i] = (g.dials[b.dataset.i] - 1 + +b.dataset.s + 5) % 5 + 1; upSa(); };
$('grid').onclick = e => { const b = e.target.closest('button'); if (b) { S.sa.cross[b.dataset.i] ^= 1 << b.dataset.n; S.sa.touched = true; upSa(); } };
$('sensors').onclick = e => {
  const b = e.target.closest('button'), g = S.sa; if (!b || b.disabled || g.done) return;
  if (b.dataset.q) { const [i, j] = b.dataset.q.split(',').map(Number); g.out ??= {}; if (g.out[i] === j) delete g.out[i]; else g.out[i] = j; g.touched = true; return upSa(); }
  const i = +b.dataset.i, t = { code: g.dials.slice(), sensor: i, yes: Safe.ask(g.sensors[i], g.dials, g.secret) };
  g.log.push(t); g.touched = true; g.peek = false; upSa(`${t.yes ? 'Same.' : 'Different.'} ${learned(g, i, t)}`);
};
$('hint').onclick = () => {
  const g = S.sa, f = fits(g);
  if (f.length > 1 && f.length < 6 && (g.peek || g.level === 1)) upSa(`Still possible: ${f.map(c => c.join(' ')).join(', ')}.`);
  else { g.peek = true; upSa(f.length === 1 ? 'Only one code still fits. You have enough to work it out!' : `${f.length} codes still fit what you know.`); }
  $('say').scrollIntoView({ block: 'center' });
};
$('open').onclick = () => {
  const g = S.sa; g.touched = true;
  if (!same(g.dials, g.secret)) { if (g.wrong.some(w => same(w, g.dials))) { saFlash = 'Already tried'; return upSa(`You already tried ${g.dials.join(' ')}.`); } g.wrong.push(g.dials.slice()); saFlash = `Not ${g.dials.join(' ')}`; return upSa(`${g.dials.join(' ')} isn't the code.`); }
  g.done = true; upSa(`Open! The code was ${g.secret.join(' ')}.`);
  const n = tries(g);
  const loot = LOOT[g.secret.reduce((a, b) => a * 5 + b, 0) % LOOT.length];
  $('inside').innerHTML = `<svg viewBox="0 0 200 110" role="img" aria-label="${loot[0]}"><rect x="30" y="4" width="140" height="102" rx="12" fill="#0f1c30"/><path d="M30 92h140v2q0 12-12 12H42q-12 0-12-12z" fill="#1b2d49"/>${loot[2]}</svg><div class="door" aria-hidden="true"><i></i></div>`;
  won('sa', `Inside: ${loot[0]}!`, `${loot[1]} The code was ${g.secret.join(' ')}. ${!n ? 'You guessed it straight off!' : `You cracked it after ${plural(n, 'test code')}${n < g.par ? `, better than the target of ${g.par}` : n === g.par ? ', right on target' : `. Good target: ${g.par}`}.`}`);
};

/* ---------- nonograms ---------- */
// Squares are kept as a string: 0 untouched, 1 filled, 2 marked empty.
const newPi = level => { const { seen, ...p } = Nono.generate(level, S.seen['p' + level]); S.seen['p' + level] = seen; return { ...p, cells: '0'.repeat(p.n * p.n), undo: [], sel: 0, mark: '1', check: false, done: false, touched: false }; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
// A few picture colors need to be lighter on the night theme.
const NIGHT = { '#a86b3c': '#c98a55', '#8a63d2': '#a688ea', '#6f8aa3': '#93adc6' };
let piTip = null, piMsg = '', piClues = [], pix = [], clueEls = [];
const lineName = (n, i) => i < n ? `Row ${i + 1}` : `Column ${i - n + 1}`;
const lineDone = (g, i) => Nono.runs(Nono.lineOf(g.cells, g.n, i)).join() === piClues[i].join();
function layPi() {
  const g = S.pi, n = g.n; $('pix').setAttribute('aria-label', 'Nonogram grid'); piClues = Nono.cluesOf(g.sol, n); piTip = null;
  const num = c => (c.length ? c : [0]), a = Math.max(...piClues.slice(0, n).map(c => num(c).reduce((w, x) => w + String(x).length * .34 + .28, .1))), b = Math.max(...piClues.slice(n).map(c => num(c).length)) * .64 + .16;
  const box = $('pix'); for (const [k, v] of [['--n', n], ['--a', a.toFixed(2)], ['--b', b.toFixed(2)]]) box.style.setProperty(k, v);
  const lines = first => `minmax(0,${first.toFixed(2)}fr) repeat(${n},minmax(0,1fr))`; box.style.gridTemplateColumns = lines(a); box.style.gridTemplateRows = lines(b);
  const clue = i => `<div class="clue ${i < n ? 'rowc' : 'colc'}" role="note" aria-label="${lineName(n, i)}: ${num(piClues[i]).join(' ')}">${num(piClues[i]).map(x => `<span>${x}</span>`).join('')}</div>`;
  const step = n === 8 ? 4 : 5;
  let h = '<div></div>'; for (let c = 0; c < n; c++) h += clue(n + c);
  for (let r = 0; r < n; r++) { h += clue(r); for (let c = 0; c < n; c++) h += `<button data-c="${r * n + c}" class="${(c + 1) % step && c !== n - 1 ? '' : 'r'} ${(r + 1) % step && r !== n - 1 ? '' : 'b'} ${c ? '' : 'l'} ${r ? '' : 't'}"></button>`; }
  box.innerHTML = h; pix = [...box.querySelectorAll('button')]; const cl = [...box.querySelectorAll('.clue')]; clueEls = [...cl.slice(n), ...cl.slice(0, n)];
}
function drawPi() {
  const g = S.pi, n = g.n, on = (el, k, t) => el.classList.toggle(k, !!t), need = [...g.sol].filter(v => v === '1').length;
  over('pi'); $('pi-title').textContent = NAMES.pi[g.level] + ' nonogram'; fly('pi', g.done ? 1 : Math.min(.95, [...g.cells].filter(v => v === '1').length / need));
  const color = Nono.label(g).color; $('pix').style.setProperty('--pic', color); $('pix').style.setProperty('--pic-night', NIGHT[color] || color);
  const line = new Set(piTip?.at), aim = new Set(piTip?.fill?.length ? piTip.fill : piTip?.empty), live = g.touched && !g.done;
  pix.forEach((b, c) => {
    const v = g.cells[c], bad = !g.done && (v === '1' && g.sol[c] === '0' || v === '2' && g.sol[c] === '1') && (g.check || piTip?.bad === c);
    on(b, 'f', v === '1'); on(b, 'x', v === '2' && !g.done); on(b, 'bad', bad); on(b, 'near', line.size ? line.has(c) : live && (c % n === g.sel % n || Math.floor(c / n) === Math.floor(g.sel / n))); on(b, 'tip', aim.has(c)); b.tabIndex = c === g.sel ? 0 : -1;
    b.setAttribute('aria-label', `Row ${Math.floor(c / n) + 1} column ${c % n + 1}, ${['blank', 'filled', 'marked empty'][v]}${bad ? ', mistake' : ''}`);
  });
  clueEls.forEach((el, i) => { on(el, 'ok', lineDone(g, i)); on(el, 'on', live && !line.size && (i < n ? Math.floor(g.sel / n) === i : g.sel % n === i - n)); });
  $('pi-say').textContent = piMsg || piTip?.say || (!g.done && [...g.cells].filter(v => v === '1').length >= need ? "That's enough squares, but something's off. Try Show mistakes." : ''); piMsg = '';
  $('pi-undo').disabled = !g.undo.length || g.done; $('pi-hint').disabled = g.done; $('pi-check').setAttribute('aria-pressed', g.check);
  $('pi-mode').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === g.mark));
}
// One stroke, however many squares it covers, is one step to undo.
function settlePi(was) {
  const g = S.pi; if (g.cells === was) return drawPi();
  g.undo.push(was); if (g.undo.length > 60) g.undo.shift(); g.touched = true; piTip = null;
  const before = piClues.map((_, i) => Nono.runs(Nono.lineOf(was, g.n, i)).join() === piClues[i].join());
  g.done = [...g.sol].every((v, c) => (v === '1') === (g.cells[c] === '1'));
  drawPi(); save();
  if (g.done) {
    const l = Nono.label(g); $('pix').setAttribute('aria-label', 'The finished picture: ' + l.name);
    pop(pix.filter((_, c) => g.sol[c] === '1'), b => (Math.floor(b.dataset.c / g.n) + b.dataset.c % g.n) * 28); won('pi', `It's ${l.name}!`, l.alien ? `A visitor from far away. ${l.line}` : l.line);
  } else piClues.forEach((c, i) => { if (c.length && !before[i] && lineDone(g, i)) pop(Nono.cellsOf(g.n, i).map(c => pix[c])); });
}
// A stroke starts on one square and runs along its row or column. A tap can clear a square, but a drag only ever adds,
// and it never paints over the other kind of mark.
let stroke = null, handled = 0;
function brush(base, from, to, mark) {
  const g = S.pi, n = g.n, a = [...base], set = from === to && base[from] === mark ? '0' : mark;
  const across = Math.floor(from / n) === Math.floor(to / n), step = (across ? 1 : n) * Math.sign(to - from);
  a[from] = set; let k = 1; for (let c = from; c !== to;) { c += step; k++; if (base[c] === '0') a[c] = set; }
  g.cells = a.join(''); g.sel = to; return k;
}
const box = $('pix');
box.onpointerdown = e => {
  const b = e.target.closest('[data-c]'), g = S.pi; if (!b || g.done || stroke || e.button > 2) return;
  const at = +b.dataset.c; stroke = { id: e.pointerId, from: at, to: at, base: g.cells, sel: g.sel, mark: e.button === 2 ? (g.mark === '1' ? '2' : '1') : g.mark, axis: '' };
  try { box.setPointerCapture(e.pointerId); } catch {}
  handled = Date.now(); piTip = null; brush(g.cells, at, at, stroke.mark); drawPi();
};
box.onpointermove = e => {
  if (!stroke || e.pointerId !== stroke.id) return;
  const n = S.pi.n, one = pix[0].getBoundingClientRect(), last = pix[n * n - 1].getBoundingClientRect(), clamp = v => Math.max(0, Math.min(n - 1, v));
  let r = clamp(Math.floor((e.clientY - one.top) / (last.bottom - one.top) * n)), c = clamp(Math.floor((e.clientX - one.left) / (last.right - one.left) * n));
  const r0 = Math.floor(stroke.from / n), c0 = stroke.from % n;
  if (!stroke.axis && (r !== r0 || c !== c0)) stroke.axis = Math.abs(c - c0) >= Math.abs(r - r0) ? 'x' : 'y';
  if (stroke.axis === 'y') c = c0; else r = r0;
  const to = r * n + c; if (to === stroke.to) return;
  stroke.to = to; const k = brush(stroke.base, stroke.from, to, stroke.mark); piMsg = k > 1 ? plural(k, 'square') : ''; drawPi();
};
box.onpointerup = e => { if (!stroke || e.pointerId !== stroke.id) return; const was = stroke.base; stroke = null; handled = Date.now(); settlePi(was); };
const dropStroke = () => { if (!stroke) return; S.pi.cells = stroke.base; S.pi.sel = stroke.sel; stroke = null; drawPi(); };
box.onpointercancel = dropStroke;
box.oncontextmenu = e => e.preventDefault();
const tapPi = (c, mark) => { const g = S.pi, was = g.cells; if (g.done || stroke) return; brush(was, c, c, mark); settlePi(was); };
// Keyboards and VoiceOver send a click without a stroke.
box.onclick = e => { const b = e.target.closest('[data-c]'); if (b && Date.now() - handled > 400) tapPi(+b.dataset.c, S.pi.mark); };
$('pi-mode').onclick = e => { const b = e.target.closest('button'); if (b) { dropStroke(); S.pi.mark = b.dataset.m; drawPi(); save(); } };
$('pi-undo').onclick = () => { dropStroke(); const g = S.pi; if (g.done || !g.undo.length) return; g.cells = g.undo.pop(); piTip = null; drawPi(); save(); };
$('pi-check').onclick = () => { dropStroke(); const g = S.pi; g.check = !g.check; if (g.check && ![...g.cells].some((v, c) => v === '1' && g.sol[c] === '0' || v === '2' && g.sol[c] === '1')) piMsg = 'No mistakes so far.'; drawPi(); save(); };
$('pi-hint').onclick = () => {
  dropStroke();
  const g = S.pi, n = g.n; if (g.done) return;
  if (piTip?.fill && piTip.cells === g.cells) { const was = g.cells, a = [...was]; piTip.fill.forEach(c => { a[c] = '1'; }); if (piTip.both) piTip.empty.forEach(c => { a[c] = '2'; }); g.cells = a.join(''); return settlePi(was); }
  const bad = [...g.cells].findIndex((v, c) => v === '1' && g.sol[c] === '0' || v === '2' && g.sol[c] === '1');
  if (bad >= 0) { g.sel = bad; g.touched = true; piTip = { at: [], bad, say: `Row ${Math.floor(bad / n) + 1}, column ${bad % n + 1} is wrong. Clear it first.` }; return drawPi(); }
  const h = Nono.hint(g.sol, n, g.cells); if (!h) return;
  const where = lineName(n, h.i), clue = h.clue.join(' '), f = h.fill.length, k = h.empty.length, these = x => x === 1 ? 'this square' : `these ${x} squares`;
  piTip = { at: Nono.cellsOf(n, h.i), fill: h.fill, empty: h.empty, both: !f || h.only, cells: g.cells };
  piTip.say = (!clue ? `${where}: 0 means it's all empty.` : f ? h.only ? `${where}: ${clue} fits only one way.` : `${where}: wherever ${clue} goes, it covers ${these(f)}.`
    : lineDone(g, h.i) ? `${where} has all its squares. The rest are empty.` : `${where}: wherever ${clue} goes, ${these(k)} ${k === 1 ? 'stays' : 'stay'} empty.`) + ' Tap Hint again and I\'ll do it.';
  drawPi();
};
addEventListener('keydown', e => {
  if (S.view !== 'pi' || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || stroke || S.pi.done) return;
  const g = S.pi, n = g.n, r = Math.floor(g.sel / n), c = g.sel % n, m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (m) { e.preventDefault(); g.sel = Math.max(0, Math.min(n - 1, r + m[0])) * n + Math.max(0, Math.min(n - 1, c + m[1])); drawPi(); pix[g.sel].focus(); }
  else if (e.key === 'x' && !e.repeat) tapPi(g.sel, '2');
});

/* ---------- seating chart ---------- */
// at: seat of each passenger, or -1. no: seats ruled out for each passenger, as bits. sel: the passenger in hand, or -1.
const newSc = level => { const g = Seats.generate(level), n = g.sol.length; return { ...g, at: Array(n).fill(-1), no: Array(n).fill(0), sel: -1, mode: 'seat', undo: [], check: false, done: false, touched: false }; };
let scTip = null, scMsg = '';
const wideSc = () => Seats.PLAN[S.sc.level].wide, whoSc = p => 'the ' + Seats.CAST[S.sc.cast[p]][0], faceSc = p => Seats.CAST[S.sc.cast[p]][1], seatSc = s => Seats.seatName(s, wideSc());
const listed = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
function laySc() {
  const g = S.sc, w = wideSc(), n = g.sol.length, deck = $('deck'); scTip = null;
  deck.className = 'w' + w; deck.classList.toggle('tall', n > 8);
  const mid = w / 2 + (w === 2 ? 1 : 0), cell = (s, c) => `<button data-s="${s}" class="seat${Seats.isWin(s, w) ? c ? ' pane-l rt' : ' pane-l' : ''}"><span></span></button>`;
  let h = ''; const line = (f, aisle) => { for (let c = 0; c < w; c++) { if (c === mid) h += aisle; h += f(c); } if (mid === w) h += aisle; };
  h += '<b class="nose">Front of plane</b>'; line(c => `<b>${'ABCD'[c]}</b>`, '<b></b>');
  for (let r = 0; r < n / w; r++) line(c => cell(r * w + c, c), `<b class="num">${r + 1}</b>`);
  deck.innerHTML = h;
  $('crew').className = 'n' + n; $('crew').innerHTML = g.sol.map((_, p) => `<button data-p="${p}"><span>${faceSc(p)}</span><i class="dots w${w}">${'<i></i>'.repeat(n)}</i></button>`).join('');
  const name = p => `the <i aria-hidden="true">${faceSc(p)}</i>&nbsp;<b>${Seats.CAST[g.cast[p]][0]}</b>`;
  $('clues').innerHTML = g.clues.map(c => { const j = Seats.joke(c); return `<li><p>${c.t === 'one' ? 'One is true, one is false:' + c.of.map(x => `<span class="half">${cap(Seats.line(x, name, w))}</span>`).join('') : Seats.words(c, name, w)}${j ? ` <small>${j}</small>` : ''}</p><span class="mark"></span></li>`; }).join('');
}
// true, false, or null while someone in the clue is still standing
const fitsSc = c => Seats.party(c).every(p => S.sc.at[p] >= 0) ? Seats.holds(c, S.sc.at, wideSc()) : null;
const badNo = (g, p) => g.at[p] < 0 && !!(g.no[p] >> g.sol[p] & 1);
function drawSc() {
  const g = S.sc, w = wideSc(), on = (el, k, t) => el.classList.toggle(k, !!t), sel = g.done ? -1 : g.sel, all = !g.at.includes(-1);
  over('sc'); $('sc-title').textContent = NAMES.sc[g.level] + ' seating chart'; fly('sc', g.done ? 1 : Math.min(.95, g.at.filter(s => s >= 0).length / g.at.length));
  $('deck').querySelectorAll('.seat').forEach((b, s) => {
    const p = g.at.indexOf(s), x = sel >= 0 && p < 0 && g.at[sel] < 0 && g.no[sel] >> s & 1, bad = !g.done && g.check && (p >= 0 ? g.sol[p] !== s : x && g.sol[sel] === s);
    b.firstChild.textContent = p >= 0 ? faceSc(p) : ''; on(b, 'full', p >= 0); on(b, 'x', x); on(b, 'sel', p >= 0 && p === sel); on(b, 'bad', bad); on(b, 'tip', !g.done && scTip?.seats?.includes(s)); on(b, 'free', sel >= 0 && p < 0 && !x);
    b.setAttribute('aria-label', `Seat ${seatSc(s)}, ${Seats.isWin(s, w) ? 'window' : 'aisle'}, ${p >= 0 ? whoSc(p) : x ? `ruled out for ${whoSc(sel)}` : 'empty'}${bad ? ', mistake' : ''}`);
  });
  $('crew').querySelectorAll('button').forEach((b, p) => {
    const out = g.sol.map((_, s) => g.no[p] >> s & 1 || (g.at.includes(s) && g.at[p] !== s));
    on(b, 'in', g.at[p] >= 0); on(b, 'tip', scTip?.with?.includes(p)); on(b, 'bad', g.check && badNo(g, p)); b.setAttribute('aria-pressed', p === sel);
    [...b.lastChild.children].forEach((d, s) => on(d, 'out', out[s]));
    b.setAttribute('aria-label', cap(whoSc(p)) + (g.at[p] >= 0 ? `, in seat ${seatSc(g.at[p])}` : `, ${plural(out.filter(o => !o).length, 'seat')} possible`));
  });
  [...$('clues').children].forEach((li, k) => { const f = fitsSc(g.clues[k]); on(li, 'ok', f); on(li, 'bad', f === false); on(li, 'tip', scTip?.clue === k); li.lastChild.textContent = f === null ? '' : f ? 'Fits so far' : "Doesn't fit"; });
  const me = sel >= 0 && whoSc(sel), out = g.mode === 'x';
  $('sc-say').textContent = scMsg || scTip?.say || (all && !g.done ? "Everyone has a seat, but the red clues don't fit yet. " + (me ? `Tap a seat to swap ${me} into it.` : 'Tap two passengers to swap them.')
    : !me ? g.at.every(s => s < 0) ? 'Tap a passenger, then a seat.' : '' : g.at[sel] >= 0 ? out ? `Turn off Rule out to move ${me}.` : `Tap a new seat for ${me}, or tap ${me} again to take it out.` : out ? `Tap seats ${me} can't have.` : `Tap a seat for ${me}.`);
  scMsg = '';
  $('sc-undo').disabled = !g.undo.length || g.done; $('sc-hint').disabled = g.done; $('sc-check').setAttribute('aria-pressed', g.check);
  $('sc-mode').setAttribute('aria-pressed', out);
}
function setSc(change) {
  const g = S.sc; if (g.done) return;
  g.undo.push([[...g.at], [...g.no]]); if (g.undo.length > 60) g.undo.shift(); g.touched = true; scTip = null;
  change(g); g.done = g.at.every((s, p) => s === g.sol[p]);
  drawSc(); save();
  if (g.done) {
    const p = Math.floor(Math.random() * g.sol.length), w = wideSc();
    pop([...$('deck').querySelectorAll('.seat')], b => (Math.floor(b.dataset.s / w) * 2 + b.dataset.s % w) * 70);
    won('sc', 'Cleared for takeoff!', `Everyone's buckled in, and ${whoSc(p)} ${['has already asked for snacks', 'is asleep before the safety talk', 'would like to swap seats', 'clapped, and we have not even left yet', 'is asking for the wifi password'][Math.floor(Math.random() * 5)]}.`);
  }
}
$('deck').onclick = e => {
  const b = e.target.closest('.seat'), g = S.sc; if (!b || g.done) return;
  const s = +b.dataset.s, p = g.at.indexOf(s), me = g.sel;
  if (me < 0 && p < 0) { scMsg = 'Tap a passenger first.'; return drawSc(); }
  if (p >= 0 && (me < 0 || (p !== me && g.mode === 'x'))) { g.sel = p; scTip = null; drawSc(); return save(); }
  if (p >= 0 && p !== me) {                    // someone is sitting there: swap, or take their place
    scMsg = g.at[me] >= 0 ? `${cap(whoSc(me))} and ${whoSc(p)} swapped seats.` : `${cap(whoSc(me))} took the seat. ${cap(whoSc(p))} needs a new one.`;
    return setSc(() => { g.at[p] = g.at[me]; if (g.at[p] >= 0) g.no[p] &= ~(1 << g.at[p]); g.at[me] = s; g.no[me] &= ~(1 << s); g.sel = -1; });
  }
  if (p >= 0) return setSc(() => { g.at[me] = -1; });
  if (g.mode === 'seat') return setSc(() => { g.at[me] = s; g.no[me] &= ~(1 << s); g.sel = -1; });
  if (g.at[me] >= 0) return drawSc();
  setSc(() => { g.no[me] ^= 1 << s; });
};
$('crew').onclick = e => { const b = e.target.closest('button'), g = S.sc; if (!b || g.done) return; const p = +b.dataset.p; g.sel = g.sel === p ? -1 : p; scTip = null; drawSc(); save(); };
$('sc-mode').onclick = () => { const g = S.sc; if (g.done) return; g.mode = g.mode === 'x' ? 'seat' : 'x'; drawSc(); save(); };
$('sc-undo').onclick = () => { const g = S.sc; if (g.done || !g.undo.length) return; [g.at, g.no] = g.undo.pop(); scTip = null; drawSc(); save(); };
$('sc-check').onclick = () => { const g = S.sc; g.check = !g.check; if (g.check && !g.at.some((s, p) => s >= 0 && s !== g.sol[p] || badNo(g, p))) scMsg = 'No mistakes so far.'; drawSc(); save(); };
$('sc-hint').onclick = () => {
  const g = S.sc, n = g.sol.length; if (g.done) return;
  if (scTip?.act) { const act = scTip.act; return setSc(() => { act(); }); }
  const wrong = g.at.findIndex((s, p) => s >= 0 && s !== g.sol[p]), crossed = g.at.findIndex((_, p) => badNo(g, p));
  if (wrong >= 0) { g.sel = wrong; g.mode = 'seat'; scTip = { seats: [g.at[wrong]], act: () => { g.at[wrong] = -1; }, say: `${cap(whoSc(wrong))} is in the wrong seat. Move ${whoSc(wrong)}, or tap Hint again to take it out.` }; drawSc(); return save(); }
  if (crossed >= 0) { g.sel = crossed; scTip = { seats: [g.sol[crossed]], act: () => { g.no[crossed] &= ~(1 << g.sol[crossed]); }, say: `${cap(whoSc(crossed))} could still have ${seatSc(g.sol[crossed])}. Tap Hint again to clear the cross.` }; drawSc(); return save(); }
  const taken = g.at.reduce((m, s) => s < 0 ? m : m | 1 << s, 0), can = g.at.map((s, p) => s >= 0 ? 1 << s : (1 << n) - 1 & ~g.no[p] & ~taken);
  const h = Seats.hint(g.clues, can, g.at.map(s => s >= 0), wideSc()); if (!h) { scMsg = 'No hint for this one. Try New.'; return drawSc(); }
  const who = whoSc(h.who), at = seatSc(h.seat), cut = h.kind === 'cut', left = cut && Seats.bits(can[h.who]).filter(s => !h.cut.includes(s)), few = cut && h.cut.length < Math.min(4, left.length);
  // Say why: a clue about two passengers depends on where the other one can sit.
  const others = h.clue === undefined ? [] : Seats.party(g.clues[h.clue]).filter(p => p !== h.who), standing = others.filter(p => g.at[p] < 0);
  const why = !others.length ? '' : standing.length ? `wherever ${listed(standing.map(whoSc))} ${standing.length > 1 ? 'sit' : 'sits'}, ` : `with ${listed(others.map(p => `${whoSc(p)} in ${seatSc(g.at[p])}`))}, `, clue = `Clue ${h.clue + 1}: ${why}${who}`;
  // The seats that light up are always the ones the words name.
  g.sel = h.who; scTip = { clue: h.clue, with: standing, seats: !cut ? [h.seat] : few ? h.cut : left, act: cut ? () => { h.cut.forEach(s => { g.no[h.who] |= 1 << s; }); g.sel = -1; } : () => { g.at[h.who] = h.seat; g.no[h.who] &= ~(1 << h.seat); g.sel = -1; },
    say: { last: `Only one seat is left for ${who}: ${at}.`, only: `Nobody else can have ${at}, so it goes to ${who}.`, clue: `${clue} must be in ${at}.`, cut: cut && (few ? `${clue} can't be in ${listed(h.cut.map(seatSc)).replace(' and ', ' or ')}.` : `${clue} must be in ${listed(left.map(seatSc)).replace(' and ', ' or ')}.`) }[h.kind] + ' Tap Hint again to do it.' };
  drawSc(); save();
  for (const [k, el] of [['--top', '.top'], ['--low', '.side']]) $('sc').style.setProperty(k, $('sc').querySelector(el).offsetHeight + 'px');
  $('clues').children[h.clue]?.scrollIntoView({ block: 'nearest' });
};

/* ---------- lost luggage ---------- */
// h: 0 unmarked, 1 lying, 2 honest. no: suspects ruled out, as bits. took: who is marked as the thief, or -1.
// trial: while testing a guess, the marks (and undo steps) from before it began.
const newLl = level => { const g = Liars.generate(level, Seats.CAST.length); return { ...g, h: Array(g.says.length).fill(0), no: 0, took: -1, trial: null, undo: [], check: false, done: false, touched: false }; };
let llTip = null, llMsg = '';
const whoLl = p => 'the ' + Seats.CAST[S.ll.cast[p]][0], faceLl = p => Seats.CAST[S.ll.cast[p]][1];
const countLl = g => Liars.PLAN[g.level].told ? g.honest.filter(h => !h).length : null;
const knowLl = g => { const all = (1 << g.says.length) - 1; return { h: g.h.map(m => m || 3), bag: g.took >= 0 ? 1 << g.took : all & ~g.no }; };
const marksLl = g => [[...g.h], g.no, g.took];
// Every suspect but this one is ruled out.
const lastLl = (g, p) => (g.no | 1 << p) === (1 << g.says.length) - 1;
const wrongLl = (g, p) => g.h[p] > 0 && (g.h[p] === 2) !== g.honest[p], wrongBag = (g, p) => g.took === p ? p !== g.thief : !!(g.no >> p & 1) && p === g.thief;
function layLl() {
  const g = S.ll, name = p => `the <i aria-hidden="true">${faceLl(p)}</i>&nbsp;<b>${Seats.CAST[g.cast[p]][0]}</b>`; llTip = null;
  $('suspects').innerHTML = g.says.map((s, p) => `<li><div class="mug"><span aria-hidden="true">${faceLl(p)}</span><b>${Seats.CAST[g.cast[p]][0]}</b></div><div class="told"><p class="bubble">${Liars.words(s, name)}</p><p class="oops"></p><div class="marks"><button data-p="${p}" data-v="2">Honest</button><button data-p="${p}" data-v="1">Lying</button><button data-p="${p}" data-v="took">Took it</button><button data-p="${p}" data-v="not">Not it</button></div></div></li>`).join('');
}
// What is wrong with the marks as they stand, in words, for one statement or for the number of liars.
const clashLl = (g, rule) => { const r = Liars.apply(rule, g.says, countLl(g), knowLl(g)); if (!r.bad) return r.all ? 'fits' : ''; return r.bad === 'many' ? 'Too many are marked as lying.' : r.bad === 'few' ? countLl(g) === null ? 'Someone has to be lying.' : 'Too many are marked as honest.' : g.h[rule] === 2 ? "Marked honest, but this can't be true." : g.h[rule] === 1 ? "Marked lying, but this can't be false." : "This doesn't fit either way."; };
function drawLl() {
  const g = S.ll, n = g.says.length, on = (el, k, t) => el.classList.toggle(k, !!t), was = g.trial, liars = countLl(g), marked = g.h.filter(m => m === 1).length, item = Liars.ITEMS[g.item];
  over('ll'); $('ll-title').textContent = NAMES.ll[g.level] + ' lost luggage'; fly('ll', g.done ? 1 : Math.min(.95, (g.h.filter(Boolean).length + (g.took >= 0)) / (n + 1)));
  const count = clashLl(g, 'count'), off = count && count !== 'fits';
  $('case').innerHTML = `<span aria-hidden="true">${item[1]}</span><p>Someone took ${item[0]}. <b>${cap(liars === null ? 'at least one' : Liars.NUM[liars])} of the ${Liars.NUM[n]} ${liars === null || liars === 1 ? 'is' : 'are'} lying${liars === null ? ', maybe more' : ''}.</b> <small>${off ? count : marked ? `Marked so far: ${marked}.` : ''}</small></p>`; on($('case'), 'bad', off && !g.done);
  let broken = off ? count : '';
  [...$('suspects').children].forEach((li, p) => {
    const c = clashLl(g, p), bad = !g.done && c && c !== 'fits', bag = g.took === p ? 2 : g.no >> p & 1, tip = !g.done && llTip?.who?.includes(p);
    if (bad && !broken) broken = `${cap(whoLl(p))} would be ${g.h[p] === 2 ? 'honest while saying something false' : g.h[p] === 1 ? 'lying while saying something true' : 'neither honest nor lying'}.`;
    on(li, 'true', g.h[p] === 2); on(li, 'lie', g.h[p] === 1); on(li, 'bad', bad); on(li, 'tip', tip); on(li, 'thief', bag === 2);
    li.querySelector('.oops').textContent = bad ? c : '';
    li.querySelectorAll('button').forEach(b => {
      const v = b.dataset.v, down = v === 'took' ? bag === 2 : v === 'not' ? bag === 1 : g.h[p] === +v, slip = !g.done && g.check && !was && down && (+v ? wrongLl(g, p) : wrongBag(g, p));
      b.setAttribute('aria-pressed', down); on(b, 'slip', slip); on(b, 'maybe', was && down && (v === 'took' ? was.took !== p : v === 'not' ? !(was.no >> p & 1) : was.h[p] !== g.h[p]));
      b.setAttribute('aria-label', `${cap(whoLl(p))} ${{ 2: 'is honest', 1: 'is lying', took: 'took the bag', not: "didn't take the bag" }[v]}${slip ? ', mistake' : ''}`);
    });
  });
  const full = g.h.every(Boolean), tested = was && JSON.stringify(marksLl(g)) !== JSON.stringify([was.h, was.no, was.took]);
  const first = tested && broken && guessLl(g), left = g.h.filter(m => !m).length;
  $('ll-say').textContent = llMsg || llTip?.say || (was ? !tested ? 'Pretend one animal is lying, or honest. Mark it, then mark what that would mean for the others.' : !broken ? 'No clash yet. What else would have to be true?'
    : first?.wrong ? `That can't work. ${broken} So your guess was wrong.` : `That can't work. ${broken} Check the marks you added after your guess, and the ones before it.`
    : full && g.took >= 0 && !g.done ? "Everyone is marked, but something doesn't add up yet." : full && !g.done ? 'Now, who took it?' : left < n || g.no || g.took >= 0 ? `${cap(Liars.NUM[left])} left to mark honest or lying.` : "Who's honest, who's lying, and who took it?");
  if (!llMsg && llTip?.end) { const b = document.createElement('b'); b.textContent = llTip.end; $('ll-say').append(b); }
  $('ll-say').classList.toggle('long', $('ll-say').textContent.length > 90); $('ll-hint').textContent = llTip?.go || 'Hint'; $('ll-hint').classList.toggle('ready', !!llTip?.go);
  llMsg = '';
  $('ll-tools').classList.toggle('trying', !!was); for (const [id, show] of [['ll-if', !was], ['ll-hint', !was], ['ll-check', !was], ['ll-clear', was], ['ll-keep', was]]) $(id).hidden = !show;
  $('ll-undo').disabled = !g.undo.length || g.done; $('ll-hint').disabled = $('ll-if').disabled = g.done; $('ll-keep').disabled = !tested || !!broken; $('ll-clear').textContent = tested ? 'Clear guess' : 'Cancel'; $('ll-tools').classList.toggle('failed', !!(tested && broken)); $('ll-check').setAttribute('aria-pressed', g.check);
}
const backLl = (g, [h, no, took]) => { g.h = [...h]; g.no = no; g.took = took; };
function setLl(change) {
  const g = S.ll; if (g.done) return;
  g.undo.push(marksLl(g)); if (g.undo.length > 60) g.undo.shift(); g.touched = true; llTip = null;
  change(g); g.done = g.took === g.thief && g.h.every((m, p) => (m === 2) === g.honest[p] && m > 0); if (g.done) g.trial = null;
  drawLl(); save();
  if (g.done) {
    const item = Liars.ITEMS[g.item]; $('ll-scene').innerHTML = `<div class="belt">${Art.scenes.belt}<span>${faceLl(g.thief)}</span><span>${item[1]}</span></div><div class="lineup">${g.honest.map((h, p) => `<i class="${h ? 'true' : 'lie'}">${faceLl(p)}</i>`).join('')}</div>`;
    won('ll', `${cap(whoLl(g.thief))} took it!`, `${item[2]} ${g.honest[g.thief] ? 'And it was honest the whole time.' : 'And it lied about it, too.'}`); if (!calm.matches) $('ll-scene').querySelectorAll('.belt span').forEach(el => el.animate?.([{ transform: 'translateX(-260px)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' }));
  }
}
// The first mark of a "What if?", and whether it truly leads to a contradiction. That is only claimed when every earlier mark is right.
function guessLl(g) {
  const t = g.trial, [h, no, took] = g.undo[1] || marksLl(g), i = h.findIndex((m, p) => m !== t.h[p] && m), out = no & ~t.no, all = (1 << g.says.length) - 1;
  const mark = i >= 0 ? { i, v: h[i] } : took >= 0 && took !== t.took ? { bag: true, left: 1 << took } : out ? { bag: true, left: all & ~out } : null; if (!mark) return null;
  const sound = t.h.every((m, p) => !m || (m === 2) === g.honest[p]) && (t.took < 0 || t.took === g.thief) && !(t.no >> g.thief & 1);
  return { mark, wrong: sound && !!Liars.follow(g.says, countLl(g), knowLl({ ...t, says: g.says }), mark).bad };
}
const tookLl = (g, p) => { g.took = p; g.no &= ~(1 << p); };
$('suspects').onclick = e => {
  const b = e.target.closest('button'), g = S.ll; if (!b || g.done) return; const p = +b.dataset.p, v = b.dataset.v;
  if (v === 'not' && !(g.no >> p & 1) && lastLl(g, p)) { llTip = null; llMsg = `Everyone else is ruled out, so it has to be ${whoLl(p)}.`; return drawLl(); }
  setLl(() => { if (+v) g.h[p] = g.h[p] === +v ? 0 : +v; else if (v === 'took') { if (g.took === p) g.took = -1; else tookLl(g, p); } else { if (g.took === p) g.took = -1; g.no ^= 1 << p; } });
};
$('ll-undo').onclick = () => { const g = S.ll; if (g.done || !g.undo.length) return; backLl(g, g.undo.pop()); llTip = null; drawLl(); save(); };
$('ll-if').onclick = () => { const g = S.ll; if (g.done || g.trial) return; if ([...g.says.keys(), 'count'].some(r => !['', 'fits'].includes(clashLl(g, r)))) { llTip = null; llMsg = 'Two of your marks already clash. Sort that out before you test a guess.'; return drawLl(); } g.trial = { h: [...g.h], no: g.no, took: g.took, undo: g.undo }; g.undo = []; llTip = null; drawLl(); save(); };
const endLl = keep => { const g = S.ll, t = g.trial; if (!t || g.done) return; const first = !keep && g.undo.length ? guessLl(g) : null; g.trial = null; g.undo = keep ? [...t.undo, [t.h, t.no, t.took]].slice(-60) : t.undo; if (!keep) backLl(g, [t.h, t.no, t.took]); llTip = null; llMsg = keep ? 'Kept your guess.' : 'Back to where you were.';
  // A failed guess teaches something: say what, and offer to mark it.
  if (first?.wrong) { const { i, v, left } = first.mark, x = left && Liars.bits(left); llMsg = '';
    if (!x) llTip = { who: [i], say: 'Your guess was wrong.', end: ` So ${whoLl(i)} is ${v === 2 ? 'lying' : 'honest'}.`, act: () => { g.h[i] = 3 - v; }, go: 'Mark it' };
    else if (x.length === 1) llTip = { who: x, say: 'Your guess was wrong.', end: ` So it wasn't ${whoLl(x[0])}.`, act: () => { g.no |= 1 << x[0]; }, go: 'Mark it' };
    else { const p = g.h.findIndex((_, p) => !(left >> p & 1)); llTip = { who: [p], say: 'Your guess was wrong.', end: ` So ${whoLl(p)} took it.`, act: () => tookLl(g, p), go: 'Mark it' }; } }
  drawLl(); save(); };
$('ll-clear').onclick = () => endLl(false); $('ll-keep').onclick = () => endLl(true);
$('ll-check').onclick = () => { const g = S.ll; g.check = !g.check; llTip = null; if (g.check && !g.h.some((_, p) => wrongLl(g, p) || wrongBag(g, p))) llMsg = 'No mistakes so far.'; drawLl(); save(); };
$('ll-hint').onclick = () => {
  const g = S.ll, n = g.says.length, liars = countLl(g); if (g.done || g.trial) return;
  if (llTip?.act) return setLl(llTip.act);
  const tell = (who, say, act) => { const cut = say.lastIndexOf(' So '); llTip = { who, say: cut < 0 ? say : say.slice(0, cut), end: cut < 0 ? '' : say.slice(cut), act: act.fix || act, go: act.fix ? 'Clear it' : 'Mark it' }; };
  const slip = g.h.findIndex((_, p) => wrongLl(g, p)), bag = g.h.findIndex((_, p) => wrongBag(g, p));
  if (slip >= 0) tell([slip], `The mark on ${whoLl(slip)} isn't right.`, { fix: () => { g.h[slip] = 0; } });
  else if (bag >= 0) tell([bag], g.took === bag ? `${cap(whoLl(bag))} isn't the thief.` : `${cap(whoLl(bag))} shouldn't be ruled out yet.`, { fix: () => { if (g.took === bag) g.took = -1; else g.no &= ~(1 << bag); } });
  else {
    const know = knowLl(g), left = Liars.bits(know.bag);
    if (g.took < 0 && left.length === 1) tell(left, `Everyone else is ruled out, so ${whoLl(left[0])} took it.`, () => tookLl(g, left[0]));
    else {
      const h = Liars.hint(g.says, liars, know); if (!h) { llMsg = 'No hint for this one. Try New.'; return drawLl(); }
      const e = h.step, about = h.kind === 'if' ? h.guess : e, one = about.bag ? Liars.bits(about.left).length === 1 ? Liars.bits(about.left) : [] : [about.i];
      tell([...new Set([...one, ...(typeof e.rule === 'number' ? [e.rule] : [])])], Liars.explain(g.says, liars, h, whoLl, know), () => { if (!e.bag) g.h[e.i] = e.v; else { const r = Liars.bits(e.left); if (r.length === 1) tookLl(g, r[0]); else g.no |= e.cut; } });
    }
  }
  drawLl();
  $('ll').style.setProperty('--low', $('ll').querySelector('.side').offsetHeight + 'px');
  // The animal the hint is about scrolls last, so it always ends up in view.
  for (const p of [...llTip.who].reverse()) $('suspects').children[p].scrollIntoView({ block: 'nearest' });
};

/* ---------- overhead bin ---------- */
// at: the square under each bag's top left corner, or -1 in the tray. turn: quarter turns from how it was dealt. sel: the bag in hand, or -1.
const newOb = level => { const p = Bins.generate(level, Art.BAGS.length), n = p.bags.length; return { level, rows: p.rows, cols: p.cols, turns: p.turns, full: p.full, bags: p.bags, look: p.look, sol: p.sol, at: Array(n).fill(-1), turn: Array(n).fill(0), sel: -1, undo: [], done: false, touched: false }; };
let obTip = null, obMsg = '', held = null, obTap = 0, obOut = 0, obC = 40, obM = 16;
const nameOb = b => `the ${Art.BAGS[S.ob.look[b]].name} bag`, shapeOb = (b, t = S.ob.turn[b]) => Bins.turned(S.ob.bags[b], t), spanOb = s => [Math.max(...s.map(c => c[0])) + 1, Math.max(...s.map(c => c[1])) + 1];
const gridWithout = b => { const g = S.ob; return Bins.gridOf(g, g.at.map((x, i) => i === b ? -1 : x), g.turn); };
const fitsOb = (b, pos, t = S.ob.turn[b], grid = gridWithout(b)) => { const c = pos >= 0 && Bins.covers(S.ob, b, t, pos); return !!c && c.every(x => !grid[x]); };
// Size the squares so the bin, the tray and the buttons share one screen.
function sizeOb() {
  const g = S.ob, el = $('ob'), play = el.querySelector('.play'), css = getComputedStyle(play), wide = play.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), across = innerWidth >= 540 && innerWidth > innerHeight;
  const head = el.querySelector('.bar').offsetHeight, n = g.bags.length, big = Math.max(...g.bags.map(b => Math.max(...spanOb(b)))), low = across && innerHeight <= 500, right = low ? Math.min(380, Math.max(290, wide * .42)) : Math.min(380, Math.max(260, wide * .36)), tools = low ? 86 : across ? 190 : 112;
  el.classList.toggle('across', across); el.style.setProperty('--right', right + 'px');
  const w = across ? wide - right - 24 : wide, h = Math.max(across ? 180 : 320, innerHeight - head - (across ? low ? 26 : 60 : tools + 24)), trayW = across ? right : Math.min(w, 640), trayH = across ? h - tools : h * .4;
  // Try a few tray layouts. The bin comes first, then the biggest bags.
  let best = null;
  for (let per = 3; per <= 6; per++) {
    const lines = Math.ceil(n / per), m = Math.max(9, Math.min(46, ((trayW - (per - 1) * 6) / per - 10) / big, ((trayH - (lines - 1) * 6) / lines - 10) / big));
    const c = Math.floor(Math.max(24, Math.min(130, (w - 28) / g.cols, (h - 44 - (across ? 0 : lines * (m * big + 16))) / g.rows)));
    if (!best || c > best.c || c === best.c && m > best.m) best = { per, m, c };
  }
  obM = best.m; obC = best.c;
  for (const [k, v] of [['--c', obC], ['--slot', obM * big + 10]]) el.style.setProperty(k, v + 'px'); el.style.setProperty('--per', best.per); el.style.setProperty('--cols', g.cols);
}
// The handle stays on its own square of the bag, and turns with it.
const drawBag = (b, unit, t = S.ob.turn[b]) => { const s = shapeOb(b, t), [h, w] = spanOb(s); let at = S.ob.bags[b][0]; for (let i = 0; i < t; i++) at = [at[1], spanOb(shapeOb(b, i))[0] - 1 - at[0]]; return Art.bag(s, S.ob.look[b], w * unit, h * unit, at, t); };
const rowsOb = b => { const s = shapeOb(b); return Array.from({ length: spanOb(s)[0] }, (_, r) => `row ${r + 1}, column${s.filter(c => c[0] === r).length > 1 ? 's' : ''} ${s.filter(c => c[0] === r).map(c => c[1] + 1).join(' and ')}`).join('; '); };
function layOb() {
  const g = S.ob; obTip = null; sizeOb();
  $('spots').innerHTML = Array.from({ length: g.rows * g.cols }, (_, x) => g.full.includes(x) ? '<div class="gear">🦺</div>' : `<button class="spot" data-x="${x}"></button>`).join('');
  $('tray').innerHTML = g.bags.map((_, b) => `<div class="slot" data-b="${b}" role="button" tabindex="0"></div>`).join('');
}
function drawOb() {
  const g = S.ob, on = (el, k, t) => el.classList.toggle(k, !!t), grid = Bins.gridOf(g, g.at, g.turn), out = g.at.filter(x => x < 0).length;
  over('ob'); $('ob-title').textContent = NAMES.ob[g.level] + ' overhead bin';
  fly('ob', g.done ? 1 : Math.min(.95, g.bags.reduce((a, c, b) => a + (g.at[b] < 0 ? 0 : c.length), 0) / (g.rows * g.cols - g.full.length)));
  $('packed').innerHTML = g.at.map((pos, b) => pos < 0 ? '' : `<div class="bag" data-b="${b}" role="button" tabindex="0" aria-label="${cap(nameOb(b))}, in the bin. Tap to take it out.">${drawBag(b, obC)}</div>`).join('') + (obTip?.pos >= 0 && !g.done ? `<div class="ghost" aria-hidden="true">${drawBag(obTip.b, obC, obTip.t)}</div>${obTip.x >= 0 ? '<div class="key" aria-hidden="true"></div>' : ''}` : '');
  const place = (el, pos) => { el.style.left = pos % g.cols * obC + 'px'; el.style.top = Math.floor(pos / g.cols) * obC + 'px'; };
  $('packed').querySelectorAll('.bag').forEach(el => { const b = +el.dataset.b; place(el, g.at[b]); on(el, 'tip', obTip?.b === b); on(el, 'away', held?.b === b && held.live); });
  const ghost = $('packed').querySelector('.ghost'); if (ghost) { place(ghost, obTip.pos); if (obTip.x >= 0) place(ghost.nextElementSibling, obTip.x); }
  [...$('tray').children].forEach((el, b) => {
    const gone = g.at[b] >= 0; el.innerHTML = gone ? '' : drawBag(b, obM); on(el, 'gone', gone); on(el, 'sel', !gone && g.sel === b && !g.done); on(el, 'tip', !gone && obTip?.b === b); on(el, 'away', held?.b === b && held.live);
    el.tabIndex = gone ? -1 : 0; el.setAttribute('aria-hidden', gone); el.setAttribute('aria-label', `${cap(nameOb(b))}, ${g.bags[b].length} squares: ${rowsOb(b)}.${g.turns ? ' Tap to turn it.' : ' Tap to pick it up.'}`);
  });
  $('spots').querySelectorAll('.spot').forEach(el => { const x = +el.dataset.x; el.setAttribute('aria-label', `Row ${Math.floor(x / g.cols) + 1}, square ${x % g.cols + 1}, ${grid[x] ? 'taken' : 'empty'}`); el.tabIndex = grid[x] ? -1 : 0; });
  const stuck = out && !g.done && !g.bags.some((_, b) => g.at[b] < 0 && [0, 1, 2, 3].slice(0, g.turns ? 4 : 1).some(t => grid.some((_, x) => fitsOb(b, x, t, grid))));
  $('ob-say').textContent = obMsg || obTip?.say || (stuck ? 'Nothing left fits these gaps. Take a bag out and try another way.' : g.sel >= 0 && !g.done ? g.turns ? 'Tap again to turn it. Drag it, or tap a square in the bin.' : `You're holding ${nameOb(g.sel)}. Drag it, or tap a square in the bin.` : out === g.bags.length ? g.turns ? 'Tap a bag to turn it. Drag it into the bin.' : 'Drag the bags into the bin.' : `${plural(out, 'bag')} to go.`);
  obMsg = '';
  $('ob-undo').disabled = !g.undo.length || g.done; $('ob-empty').disabled = out === g.bags.length || g.done; $('ob-hint').disabled = $('ob-check').disabled = g.done; $('ob-hint').textContent = obTip?.go || 'Hint'; on($('ob-hint'), 'ready', obTip?.go);
}
function setOb(change) {
  const g = S.ob; if (g.done) return;
  g.undo.push([[...g.at], [...g.turn]]); if (g.undo.length > 60) g.undo.shift(); g.touched = true; obTip = null;
  change(g); g.done = g.at.every(x => x >= 0); if (g.done) g.sel = -1; drawOb(); save();
  if (g.done) won('ob', 'Doors closed!', ['Not an inch to spare. The flight attendant is a little bit in love.', 'Everything fits. Please do not touch it, or breathe near it.', 'And you did it without sitting on anything.', 'Contents may have shifted. Not today, though.', 'The people behind you are clapping. Slowly, but still.'][Math.floor(Math.random() * 5)]);
}
const placeOb = (b, pos, t = S.ob.turn[b]) => { setOb(g => { g.at[b] = pos; g.turn[b] = t; g.sel = -1; }); if (!S.ob.done) pop([...$('packed').querySelectorAll(`[data-b="${b}"] svg`)]); };
// A tap turns a bag in the tray, or takes one out of the bin.
function tapOb(b) {
  const g = S.ob; if (g.done) return;
  if (g.at[b] >= 0) { obOut = Date.now(); return setOb(() => { g.at[b] = -1; g.sel = b; }); }
  if (!g.turns) { g.sel = g.sel === b ? -1 : b; obTip = null; drawOb(); return save(); }
  g.sel = b; setOb(() => { g.turn[b] = (g.turn[b] + 1) % 4; });
  $('ob-sr').textContent = `Turned: ${rowsOb(b)}.`;
  if (!calm.matches) $('tray').children[b].firstChild?.animate?.([{ transform: 'rotate(-90deg)' }, { transform: 'none' }], { duration: 160, easing: 'ease-out' });
}
// The rules picture: two bags that lock together into a full two by three bin.
{ const a = Art.bag([[0, 0], [0, 1], [1, 0]], 0, 52, 52), b = Art.bag([[0, 1], [1, 0], [1, 1]], 1, 52, 52); $('ob-eg').innerHTML = `<div class="packing"><span>${a}</span><b>+</b><span>${b}</span><b>=</b><span class="both">${a}${b}</span></div>`; }
const endHold = () => { if (!held) return; $('carry').hidden = true; $('carry').innerHTML = ''; aimOb(-1); held = null; };
const dropBag = () => { if (!held) return; endHold(); if (S.ob) drawOb(); };
function aimOb(pos) { const c = pos >= 0 && held ? Bins.covers(S.ob, held.b, S.ob.turn[held.b], pos) : null; $('spots').childNodes.forEach((el, x) => el.classList.toggle('aim', !!c && c.includes(x))); }
// Where the carried bag would land: the nearest place it fits, if that is close enough.
function landOb(x, y) {
  const g = S.ob, box = $('spots').getBoundingClientRect(), col = (x - held.w * obC / 2 - box.left) / obC, row = (y - held.h * obC / 2 - box.top) / obC; let best = -1, near = .85;
  for (let r = Math.max(0, Math.floor(row) - 1); r <= Math.min(g.rows - held.h, Math.ceil(row) + 1); r++) for (let c = Math.max(0, Math.floor(col) - 1); c <= Math.min(g.cols - held.w, Math.ceil(col) + 1); c++) { const d = Math.hypot(r - row, c - col); if (d < near && fitsOb(held.b, r * g.cols + c, undefined, held.grid)) { near = d; best = r * g.cols + c; } }
  held.over = row > -held.h && col > -held.w && row < g.rows && col < g.cols; return best;
}
const field = $('ob').querySelector('.play');
field.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-b]'), g = S.ob; if (!el || g.done || held || e.button) return; const b = +el.dataset.b; if (el.classList.contains('gone')) return;
  const [h, w] = spanOb(shapeOb(b)); held = { id: e.pointerId, b, x: e.clientX, y: e.clientY, h, w, live: false, far: false, lift: e.pointerType === 'mouse' ? 0 : Math.max(46, h * obC / 2 + 22), pos: -1, grid: gridWithout(b) };
  try { field.setPointerCapture(e.pointerId); } catch {}
});
field.addEventListener('pointermove', e => {
  if (!held || e.pointerId !== held.id) return;
  if (!held.live) { if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < (e.pointerType === 'mouse' ? 6 : 12)) return; held.live = true; obTip = null; S.ob.sel = -1; $('carry').innerHTML = drawBag(held.b, obC); $('carry').hidden = false; drawOb(); }
  const x = e.clientX, y = e.clientY - held.lift, c = $('carry').style; c.left = x - held.w * obC / 2 + 'px'; c.top = y - held.h * obC / 2 + 'px';
  // A small wobble is still a tap. Over the tray, the bag goes back to the tray.
  held.far ||= Math.hypot(e.clientX - held.x, e.clientY - held.y) >= (e.pointerType === 'mouse' ? 6 : 18);
  const t = $('tray').getBoundingClientRect(), home = e.clientY > t.top + 16 && e.clientY < t.bottom && e.clientX > t.left && e.clientX < t.right;
  held.pos = held.far && !home ? landOb(x, y) : -1; if (home) held.over = false; aimOb(held.pos); $('carry').classList.toggle('no', held.far && held.pos < 0 && !!held.over);
});
field.addEventListener('pointerup', e => {
  if (!held || e.pointerId !== held.id) return; const { b, far, pos, over: inside } = held, was = S.ob.at[b]; obTap = Date.now(); endHold();
  if (!far) return tapOb(b);
  if (pos >= 0 && pos !== was) return placeOb(b, pos);
  if (pos < 0 && was >= 0 && !inside) return setOb(g => { g.at[b] = -1; });
  if (pos < 0 && inside) obMsg = "It doesn't fit there."; drawOb();
});
field.addEventListener('pointercancel', e => { if (held?.id === e.pointerId) dropBag(); });
field.addEventListener('contextmenu', e => { if (e.target.closest('[data-b]')) e.preventDefault(); });
// Tapping a square puts the bag in hand there. Keyboards and VoiceOver also reach the bags through clicks.
field.addEventListener('click', e => {
  const g = S.ob; if (g.done || held) return; const el = e.target.closest('[data-b]'), spot = e.target.closest('.spot');
  if (el) { if (Date.now() - obTap > 400 && !el.classList.contains('gone')) tapOb(+el.dataset.b); return; }
  if (e.target.closest('.gear')) { obMsg = 'That space is taken.'; return drawOb(); }
  // The second half of a double tap must not put the bag straight back.
  if (!spot || Date.now() - obTap < 60 || Date.now() - obOut < 400) return; const x = +spot.dataset.x, b = g.sel;
  if (b < 0) { obMsg = g.at.some(p => p < 0) ? 'Pick a bag first.' : ''; return drawOb(); }
  const grid = gridWithout(b), r = Math.floor(x / g.cols), c = x % g.cols, mid = pos => { const s = Bins.covers(g, b, g.turn[b], pos); return Math.hypot(s.reduce((a, y) => a + Math.floor(y / g.cols), 0) / s.length - r, s.reduce((a, y) => a + y % g.cols, 0) / s.length - c); };
  const can = [...grid.keys()].filter(pos => fitsOb(b, pos, undefined, grid) && Bins.covers(g, b, g.turn[b], pos).includes(x)).sort((p, q) => mid(p) - mid(q));
  if (can.length) placeOb(b, can[0]); else { obMsg = g.turns ? "It doesn't fit there this way round." : "It doesn't fit there."; drawOb(); }
});
field.addEventListener('keydown', e => { const el = e.target.closest('[data-b]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const b = +el.dataset.b; tapOb(b); $('tray').children[b]?.focus(); } });
addEventListener('resize', () => { if (S.view === 'ob' && S.ob) { endHold(); sizeOb(); drawOb(); } });
$('ob-undo').onclick = () => { dropBag(); const g = S.ob; if (g.done || !g.undo.length) return; [g.at, g.turn] = g.undo.pop(); g.sel = -1; obTip = null; drawOb(); save(); };
$('ob-empty').onclick = () => { dropBag(); if (S.ob.at.some(x => x >= 0)) setOb(g => { g.at = g.at.map(() => -1); g.sel = -1; }); };
$('ob-check').onclick = () => { dropBag(); const g = S.ob; if (g.done) return; const f = Bins.finish(g, g.at, g.turn); obTip = null; obMsg = f ? 'Yes! The rest can still fit.' : f === false ? 'No. Something in the bin has to move.' : "Too early to say. Keep going."; drawOb(); };
$('ob-hint').onclick = () => {
  dropBag(); const g = S.ob; if (g.done) return; if (obTip?.act) return obTip.act();
  const fresh = g.at.every(x => x < 0), f = fresh ? g.sol.map(([pos, t], b) => ({ b, pos, t })) : Bins.finish(g, g.at, g.turn);
  if (f) {
    // Point at the tightest square: the one the fewest bags could cover.
    const grid = Bins.gridOf(g, g.at, g.turn), who = grid.map(() => new Set()), ways = grid.map(() => 0);
    Bins.ways(g).forEach((by, b) => { if (g.at[b] < 0) by.flat().forEach(w => { if (w.c.every(x => !grid[x])) w.c.forEach(x => { who[x].add(b); ways[x]++; }); }); });
    const x = [...grid.keys()].filter(x => !grid[x]).sort((a, b) => who[a].size - who[b].size || ways[a] - ways[b])[0], m = f.find(m => Bins.covers(g, m.b, m.t, m.pos).includes(x)), only = who[x].size === 1;
    obTip = { ...m, x: only ? x : -1, say: only ? `Only ${nameOb(m.b)} can fill the ringed square.` : `${cap(nameOb(m.b))} can go here.`, go: 'Place it', act: () => placeOb(m.b, m.pos, m.t) };
  } else {
    const inside = [...g.at.keys()].filter(b => g.at[b] >= 0), without = b => Bins.finish(g, g.at.map((x, i) => i === b ? -1 : x), g.turn); let b = inside.find(without);
    if (b === undefined) { const at = g.at.map(() => -1); b = inside.find(i => { at[i] = g.at[i]; if (Bins.finish(g, at, g.turn)) return false; at[i] = -1; return true; }); }
    if (b === undefined) { obMsg = 'No hint yet. Try placing or moving a bag.'; return drawOb(); }
    obTip = { b, say: `The rest can't fit while ${nameOb(b)} is there.`, go: 'Take it out', act: () => setOb(() => { g.at[b] = -1; }) };
  }
  drawOb();
};

/* ---------- boot: pick up where you left off ---------- */
const boot = data => {
  let old = data?.view ? data : null;
  if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (old?.view) S = { ...S, ...old };
  // Older or damaged saves: fill gaps, drop anything unplayable.
  if (!S.seen || typeof S.seen !== 'object' || Array.isArray(S.seen)) S.seen = {};
  for (const n in S.seen) if (!Array.isArray(S.seen[n])) delete S.seen[n];
  // Every saved value is checked before it reaches the page, so an altered save can't run code or freeze the app.
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), str = x => typeof x === 'string';
  const nums = (a, n, lo, hi) => Array.isArray(a) && a.length === n && a.every(x => Number.isInteger(x) && x >= lo && x <= hi);
  const code = a => nums(a, 3, 1, 5), letters = o => obj(o) && Object.entries(o).every(e => e.every(c => str(c) && /^[A-Z]$/.test(c)));
  const undos = (u, ok) => Array.isArray(u) && u.length <= 60 && u.every(x => Array.isArray(x) && ok(x));
  const good = {
    cq: g => str(g.cipher) && g.cipher.length < 200 && letters(g.key) && letters(g.guess) && Array.isArray(g.given) && nums([g.id], 1, 0, Quip.bank.length - 1) && undos(g.undo, u => letters(u[0])),
    su: g => nums(g.puzzle, 81, 0, 9) && nums(g.solution, 81, 1, 9) && nums(g.val, 81, 0, 9) && nums(g.notes, 81, 0, 1023) && nums([g.sel], 1, 0, 80) && undos(g.undo, u => nums(u[0], 81, 0, 9) && nums(u[1], 81, 0, 1023)),
    sa: g => code(g.secret) && code(g.dials) && nums(g.cross, 3, 0, 63) && nums([g.par], 1, 0, 12) && str(g.say) && obj(g.out) && Array.isArray(g.wrong) && g.wrong.length <= 125 && g.wrong.every(code)
      && Array.isArray(g.sensors) && g.sensors.length > 0 && g.sensors.length <= 5 && g.sensors.every(s => Array.isArray(s?.facts) && [1, 2].includes(s.facts.length) && s.facts.every(f => str(f) && Object.hasOwn(Safe.facts, f)) && nums([s.real], 1, 0, s.facts.length - 1))
      && Array.isArray(g.log) && g.log.length <= 2000 && g.log.every(t => code(t?.code) && nums([t.sensor], 1, 0, g.sensors.length - 1)),
    pi: g => { const size = Nono.SIZE[g.level], grid = (s, re) => str(s) && s.length === size * size && re.test(s);
      return g.n === size && grid(g.sol, /^[01]+$/) && g.sol.includes('1') && grid(g.cells, /^[012]+$/) && nums([g.pic], 1, -1, Nono.PICS[g.level].length - 1) && nums([g.crew], 1, 0, Nono.CREW - 1) && nums([g.sel], 1, 0, size * size - 1)
        && (g.mark === '1' || g.mark === '2') && Array.isArray(g.undo) && g.undo.length <= 60 && g.undo.every(u => grid(u, /^[012]+$/)); },
    sc: g => { const { rows, wide } = Seats.PLAN[g.level], n = rows * wide, top = (1 << n) - 1, each = a => nums(a, n, 0, n - 1) && new Set(a).size === n;
      const seats = a => nums(a, n, -1, n - 1) && a.every((s, p) => s < 0 || a.indexOf(s) === p), cross = a => nums(a, n, 0, top);
      const plain = c => obj(c) && str(c.t) && Object.hasOwn(Seats.T, c.t) && nums([c.a], 1, 0, n - 1) && (Seats.T[c.t].n === 1 ? c.b === undefined : nums([c.b], 1, 0, n - 1) && c.b !== c.a) && (Seats.T[c.t].v ? nums([c.v], 1, 0, Seats.T[c.t].v(rows, wide) - 1) : c.v === undefined);
      const clue = c => obj(c) && (c.t === 'one' ? Array.isArray(c.of) && c.of.length === 2 && c.of.every(plain) && c.of[0].a === c.of[1].a : plain(c) && nums([c.j], 1, -1, Seats.T[c.t].joke.length - 1));
      return each(g.sol) && nums(g.cast, n, 0, Seats.CAST.length - 1) && new Set(g.cast).size === n && Array.isArray(g.clues) && g.clues.length > 0 && g.clues.length <= 40 && g.clues.every(c => clue(c) && Seats.holds(c, g.sol, wide))
        && seats(g.at) && (g.done || g.at.some((s, p) => s !== g.sol[p])) && cross(g.no) && nums([g.sel], 1, -1, n - 1) && (g.mode === 'seat' || g.mode === 'x') && undos(g.undo, u => u.length === 2 && seats(u[0]) && cross(u[1])); },
    ob: g => { const L = Bins.PLAN[g.level], n = L.rows * L.cols, k = L.sizes.length;
      const bag = c => Array.isArray(c) && c.length > 2 && c.length < 7 && c.every(x => nums(x, 2, 0, 5)) && new Set(c.map(x => x.join())).size === c.length && c.some(x => !x[0]) && c.some(x => !x[1]);
      if (g.rows !== L.rows || g.cols !== L.cols || g.turns !== L.turns || !nums(g.full, L.full, 0, n - 1) || !Array.isArray(g.bags) || g.bags.length !== k || !g.bags.every(bag) || !nums(g.look, k, 0, Art.BAGS.length - 1) || new Set(g.look).size !== k) return false;
      // No bag may stick out or share a square, and the answer must fill the bin.
      const fits = (at, turn) => { const used = [...g.full]; for (let b = 0; b < k; b++) if (at[b] >= 0) { const c = Bins.covers(g, b, turn[b], at[b]); if (!c) return -1; used.push(...c); } return new Set(used).size === used.length ? used.length : -1; };
      const marks = u => u.length === 2 && nums(u[0], k, -1, n - 1) && nums(u[1], k, 0, L.turns ? 3 : 0) && fits(...u) >= 0, open = u => marks(u) && u[0].includes(-1);
      return Array.isArray(g.sol) && g.sol.length === k && g.sol.every(x => nums(x, 2, 0, n - 1) && x[1] < (L.turns ? 4 : 1)) && fits(g.sol.map(x => x[0]), g.sol.map(x => x[1])) === n && (g.done ? marks([g.at, g.turn]) && fits(g.at, g.turn) === n : open([g.at, g.turn])) && nums([g.sel], 1, -1, k - 1) && (g.sel < 0 || g.at[g.sel] < 0) && undos(g.undo, open); },
    ll: g => { const { n } = Liars.PLAN[g.level], top = (1 << n) - 1, flag = x => x === true || x === false, who = (x, i) => nums([x], 1, 0, n - 1) && x !== i;
      const says = (s, i) => obj(s) && str(s.t) && Object.hasOwn(Liars.T, s.t) && (Liars.T[s.t].b ? who(s.b, i) : s.b === undefined) && (Liars.T[s.t].c ? who(s.c, i) && s.c !== s.b : s.c === undefined) && (Liars.T[s.t].k ? nums([s.k], 1, 1, n - 1) : s.k === undefined);
      const marks = u => u.length === 3 && nums(u[0], n, 0, 2) && nums([u[1]], 1, 0, top - 1) && nums([u[2]], 1, -1, n - 1) && !(u[2] >= 0 && u[1] >> u[2] & 1), solved = u => u[2] === g.thief && u[0].every((m, p) => m === (g.honest[p] ? 2 : 1)), open = u => marks(u) && !solved(u);
      return Array.isArray(g.honest) && g.honest.length === n && g.honest.every(flag) && g.honest.includes(false) && nums([g.thief], 1, 0, n - 1) && Array.isArray(g.says) && g.says.length === n && g.says.every(says) && g.says.every((s, i) => Liars.isTrue(s, i, g.honest, g.thief) === g.honest[i])
        && nums(g.cast, n, 0, Seats.CAST.length - 1) && new Set(g.cast).size === n && nums([g.item], 1, 0, Liars.ITEMS.length - 1) && Liars.worlds(g.says, Liars.PLAN[g.level].told ? g.honest.filter(h => !h).length : null, 2).length === 1 && (g.done ? marks : open)([g.h, g.no, g.took]) && undos(g.undo, open)
        && (g.trial === null || obj(g.trial) && open([g.trial.h, g.trial.no, g.trial.took]) && undos(g.trial.undo, open)); }
  };
  const fill = { cq: { undo: [], hints: 0 }, su: { undo: [], sel: 0 }, sa: { log: [], wrong: [], cross: [0, 0, 0], out: {}, say: '' }, pi: { undo: [], sel: 0, mark: '1', crew: 0 }, sc: { undo: [], sel: -1, mode: 'seat' }, ll: { undo: [], trial: null }, ob: { undo: [], sel: -1 } };
  for (const g in good) { const x = obj(S[g]) && { touched: true, ...fill[g], ...S[g] }; S[g] = x && [1, 2, 3, 4].includes(x.level) && good[g](x) ? x : null; }
  const view = str(S.view) && Object.hasOwn(good, S.view) && S[S.view] && !S[S.view].done ? S.view : 'home';
  try { show(view); } catch { if (view !== 'home') S[view] = null; show('home'); }
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
if (hot?.ready) hot.ready(boot); else boot(hot?.data);

/* ---------- offline ---------- */
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('offline');
if ('serviceWorker' in navigator && !local) {
  const tell = t => { $('offline').textContent = t; $('offline').hidden = false; };
  const apple = /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    if (installed) navigator.storage?.persist?.().catch(() => {});
    // On iPhone and iPad the home screen app keeps its own copy, so it must be opened once while online.
    tell(apple && !installed ? 'To play offline: tap Share, then Add to Home Screen (it may be under View More). Open it from there once while you have internet.' : 'Saved on this device. Ready to play offline.');
  }).catch(() => {});
}
}

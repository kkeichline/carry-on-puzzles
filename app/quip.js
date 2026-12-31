/* Cryptoquip engine: a pun from the bank behind a fresh letter swap. */
const Quip = (() => {
  const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], raw = typeof PUNS !== 'undefined' ? PUNS : require('./puns.js'), bank = raw.map(p => p.toUpperCase());
  const count = t => { const n = {}; for (const c of t) if (c >= 'A' && c <= 'Z') n[c] = (n[c] || 0) + 1; return n; };
  // Harder: many different letters, many seen only once, few tiny words, little text to go on.
  const score = t => {
    const n = Object.values(count(t)), words = t.split(/[ -]/).map(w => w.replace(/[^A-Z']/g, ''));
    return n.length + 1.5 * n.filter(x => x === 1).length - 2 * words.filter(w => w.length < 4).length - 3 * words.filter(w => w === 'THE' || w === 'A' || w === 'I').length - 3 * (t.match(/'/g) || []).length - t.length / 12;
  };
  const order = bank.map((_, i) => i).sort((a, b) => score(bank[a]) - score(bank[b]));
  // Each level draws on half the bank, sliding from the easiest half to the hardest.
  const band = level => { const h = Math.ceil(bank.length / 2), from = Math.round((level - 1) / 3 * (bank.length - h)); return order.slice(from, from + h); };
  const STARTERS = { 1: 5, 2: 3, 3: 1, 4: 0 };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function generate(level, seen = []) {
    const pool = band(level); let open = pool.filter(i => !seen.includes(i));
    const reset = !open.length; if (reset) { const last = seen[seen.length - 1]; seen = []; open = pool.filter(i => i !== last); }
    const id = open[Math.floor(Math.random() * open.length)], text = bank[id];
    let to; do to = shuffle(AZ.slice()); while (to.some((c, i) => c === AZ[i]));
    const key = {}; AZ.forEach((c, i) => { key[to[i]] = c; });      // cipher letter -> real letter
    const back = Object.fromEntries(AZ.map((c, i) => [c, to[i]]));
    const cipher = [...text].map(c => back[c] || c).join('');
    // Starters come from the middle of the frequency list: useful, not a giveaway.
    const freq = Object.entries(count(text)).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const given = shuffle(freq.slice(1, 11)).slice(0, STARTERS[level]).map(c => back[c]);
    return { level, id, cipher, key, given, seen: [...seen, id] };
  }
  return { generate, raw, bank, band, count };
})();
if (typeof module !== 'undefined') module.exports = Quip;

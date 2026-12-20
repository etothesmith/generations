// THE FUNCTION: 🎨 Draw It! One person draws on their phone, the TV shows it live, everybody else
// types guesses. First right guess +30, then +20, then +10; the drawer gets +10 for every person who
// gets it. Halfway through, the TV shows the first letter. A host-launched moment in every version.
import { tidy, slowX } from './rules.js';

export const DR_T = { draw: 90000, reveal: 12000 };
export const DR_PTS = [30, 20, 10];
export const DR_DRAWER = 10;
export const DR_ROUNDS = [[0, 'Everybody draws once'], [5, '5 drawings'], [8, '8 drawings']];
export const DR_DECKS = { easy: '🧒🏾 Easy (kids)', family: '🏠 Family', mixed: '🔀 Mix' };

export const WORDS = {
  easy: ['cat', 'dog', 'sun', 'house', 'tree', 'car', 'fish', 'cake', 'pizza', 'ball', 'star', 'moon', 'flower', 'apple', 'banana', 'bird', 'snowman', 'rainbow', 'ice cream', 'balloon', 'shoe', 'hat', 'bike', 'boat', 'train', 'spider', 'snake', 'butterfly', 'robot', 'rocket', 'dinosaur', 'turtle', 'clock', 'cookie', 'umbrella', 'kite', 'crown', 'heart', 'ghost', 'pumpkin', 'duck', 'frog', 'egg', 'bed', 'book', 'phone', 'door', 'bus', 'cloud', 'lightning'],
  family: ['grill', 'hot sauce', 'potato salad', 'church hat', 'choir', 'dominoes', 'spades', 'barbershop', 'hair braids', 'afro pick', 'slipper', 'remote control', 'family reunion', 'line dance', 'soul train', 'record player', 'boombox', 'cornbread', 'fried chicken', 'mac and cheese', 'sweet tea', 'watermelon', 'collard greens', 'birthday party', 'graduation cap', 'marching band', 'basketball', 'football', 'jump rope', 'double dutch', 'ice cream truck', 'swimming pool', 'beach', 'road trip', 'airplane', 'wedding', 'baby shower', 'grandma', 'cookout', 'tent', 'campfire', 'fishing pole', 'lawn mower', 'porch', 'rocking chair', 'sweet potato pie', 'pound cake', 'cooler', 'fan', 'guitar', 'microphone', 'piano', 'drum', 'church fan', 'bible', 'sunday dinner', 'family photo', 'selfie', 'group chat', 'thermostat'],
};
export const wordsFor = (deck) => (deck === 'easy' ? WORDS.easy : deck === 'family' ? WORDS.family : [...WORDS.easy, ...WORDS.family]);

const rid = () => Math.random().toString(36).slice(2, 8);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const toA = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []);
// the word is in the shared state, so it's lightly scrambled (good enough for a party)
export const enc = (t) => btoa(unescape(encodeURIComponent('w' + t))).split('').reverse().join('');
export const dec = (t) => { try { return decodeURIComponent(escape(atob(String(t).split('').reverse().join('')))).slice(1); } catch (e) { return ''; } };
export const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\b(the|a|an)\b/g, '').replace(/\s+/g, ' ').trim();
const same = (g, w) => { g = norm(g); w = norm(w); return g === w || g.replace(/s$/, '') === w.replace(/s$/, '') || g.replace(/ /g, '') === w.replace(/ /g, ''); };
function lev(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }

export function newDR() { return { phase: 'off', opt: { rounds: 0, deck: 'mixed' } }; }
export function normalizeDR(s) {
  const d = s.dr = s.dr || newDR();
  d.opt = { ...newDR().opt, ...(d.opt || {}) }; d.order = toA(d.order); d.used = toA(d.used); d.game = d.game || {};
  if (d.cur) { d.cur.strokes = toA(d.cur.strokes).map((x) => ({ ...x, p: toA(x.p) })); d.cur.got = toA(d.cur.got); d.cur.guesses = toA(d.cur.guesses); d.cur.close = d.cur.close || {}; }
  return d;
}

export function drHost(B, c) {
  const s = B.s, d = normalizeDR(s);
  switch (c.op) {
    case 'opt': if (DR_ROUNDS.some((x) => x[0] === +c.rounds)) d.opt.rounds = +c.rounds; if (DR_DECKS[c.deck]) d.opt.deck = c.deck; break;
    case 'start': {
      const ps = Object.keys(s.players);
      if (ps.length < 2) { B.feed('🎨 Draw It! needs at least 2 people.'); return; }
      let order = shuffle(ps);
      const n = d.opt.rounds || ps.length;
      while (order.length < n) order = [...order, ...shuffle(ps)];
      Object.assign(d, { phase: 'play', order: order.slice(0, n), n: 0, total: n, game: {}, cur: null, set: rid() });
      s.now = { kind: 'dr', at: Date.now(), id: d.set };
      next(B);
      break;
    }
    case 'next': if (d.phase === 'play' && d.cur) { if (d.cur.stage === 'draw') reveal(B); else next(B); } break;
    case 'end': if (d.phase === 'play') finish(B); break;
  }
}

function next(B) {
  const s = B.s, d = s.dr;
  let drawer = d.order.shift();
  while (drawer && !s.players[drawer]) drawer = d.order.shift(); // they left
  if (!drawer) return finish(B);
  d.n += 1;
  const pool = wordsFor(d.opt.deck).filter((w) => !d.used.includes(enc(w)));
  const word = (pool.length ? pool : wordsFor(d.opt.deck))[Math.floor(Math.random() * (pool.length || wordsFor(d.opt.deck).length))];
  d.used = [...d.used, enc(word)].slice(-80); // scrambled, so the list doesn't give words away
  const T = DR_T.draw * slowX(s);
  d.cur = { id: rid(), drawer, w: enc(word), len: word.replace(/[^ ]/g, '_'), stage: 'draw', start: Date.now(), end: Date.now() + T, dur: T, hint: '', strokes: [], got: [], guesses: [], close: {}, skips: 0 };
  B.later('dr', T + 200, () => { reveal(B); B.publish(); });
  B.later('drhint', T / 2, () => { const c = s.dr.cur; if (c && c.stage === 'draw') { const w = dec(c.w); c.hint = w.split('').map((ch, i) => (ch === ' ' ? ' ' : i === 0 ? ch.toUpperCase() : '_')).join(''); B.publish(); } });
}

export function drInput(B, pid, m) {
  const s = B.s, d = normalizeDR(s), c = d.cur;
  if (d.phase !== 'play' || !c || c.stage !== 'draw' || !s.players[pid]) return;
  if (pid === c.drawer) {
    if (m.type === 'drStroke') {
      const total = c.strokes.reduce((a, x) => a + x.p.length, 0);
      for (const st of toA(m.st).slice(0, 20)) {
        const p = toA(st.p).map((v) => Math.max(0, Math.min(1000, Math.round(+v) || 0))).slice(0, 400);
        if (p.length < 2 || total + p.length > 12000) continue;
        const col = /^#[0-9a-f]{6}$/i.test(st.c) ? st.c : '#1A1B3A';
        // continuing the same stroke (sent in pieces while the finger is still down)
        const last = c.strokes[c.strokes.length - 1];
        if (st.id && last && last.id === st.id) last.p = [...last.p, ...p]; else c.strokes = [...c.strokes, { id: String(st.id || rid()).slice(0, 8), c: col, w: [3, 7, 16].includes(+st.w) ? +st.w : 7, p }];
      }
    }
    if (m.type === 'drUndo') c.strokes = c.strokes.slice(0, -1);
    if (m.type === 'drClear') c.strokes = [];
    if (m.type === 'drSkip' && c.skips < 1 && !c.got.length) {
      const pool = wordsFor(d.opt.deck).filter((w) => !d.used.includes(enc(w)));
      const word = pool[Math.floor(Math.random() * pool.length)] || 'house';
      d.used = [...d.used, enc(word)]; c.w = enc(word); c.len = word.replace(/[^ ]/g, '_'); c.hint = ''; c.skips += 1; c.strokes = [];
    }
    return;
  }
  if (m.type === 'drGuess' && !c.got.includes(pid)) {
    const g = String(m.g || '').trim().slice(0, 40); if (!g) return;
    const w = dec(c.w);
    if (same(g, w)) {
      const pts = DR_PTS[c.got.length] || 5;
      c.got = [...c.got, pid];
      gain(B, d, pid, pts, 'artist0');
      gain(B, d, c.drawer, DR_DRAWER, null);
      const need = Object.keys(s.players).filter((p) => p !== c.drawer);
      if (need.every((p) => c.got.includes(p))) reveal(B);
    } else {
      if (lev(norm(g), norm(w)) <= Math.max(1, Math.floor(norm(w).length / 6))) c.close[pid] = Date.now();
      c.guesses = [...c.guesses, { pid, t: tidy(s, g) }].slice(-8);
    }
  }
}
function reveal(B) {
  const s = B.s, d = s.dr, c = d.cur; if (!c || c.stage !== 'draw') return;
  B.later('drhint', 1, () => {});
  c.stage = 'reveal'; c.word = dec(c.w); c.end = Date.now() + DR_T.reveal;
  if (c.got.length) { const p = B.P(c.drawer); if (p) { p.st = p.st || {}; p.st.artist = (p.st.artist || 0) + 1; } }
  B.later('dr', DR_T.reveal, () => { if (s.dr.cur === c) { next(B); B.publish(); } });
}
function gain(B, d, pid, n, stat) { if (!B.P(pid)) return; B.award(pid, n, stat === 'artist0' ? null : stat); d.game[pid] = (d.game[pid] || 0) + n; }
function finish(B) {
  const s = B.s, d = s.dr;
  B.later('dr', 1, () => {}); B.later('drhint', 1, () => {});
  d.phase = 'over'; d.cur = null; d.order = [];
  const top = Object.entries(d.game).sort((a, b) => b[1] - a[1])[0];
  if (top) B.feed(`🎨 Draw It!: ${B.name(top[0])} won with ${top[1]} points`);
  s.now = { kind: 'drEnd', at: Date.now(), id: d.set };
}
export function drTick(B) {
  const s = B.s, d = s.dr;
  if (s.now.kind === 'drEnd' && Date.now() - (s.now.at || 0) > 30000) { s.now = { kind: 'ambient' }; return true; }
  if (!d || d.phase !== 'play' || !d.cur) return false;
  if (Date.now() > d.cur.end + 3000) { if (d.cur.stage === 'draw') reveal(B); else next(B); return true; }
  return false;
}

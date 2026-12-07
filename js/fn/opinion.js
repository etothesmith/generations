// THE FUNCTION: 🔥 Unpopular Opinion. Runs inside the event brain (host device).
//
// - Its own version on the front door, AND a host-launched moment in Party Room / The Weekend.
// - Guests drop their own opinions from their phone any time (anonymous until the reveal).
// - Each opinion: everybody votes Agree/Disagree and guesses how much of the room agrees.
//   For a guest-submitted opinion, everybody also guesses WHO dropped it.
// - Reveal: the real split, who guessed right, who's "on an island", and who dropped it.
import { OPINIONS, UO_CATS, bankFor, tallyUO, cleanOpinion, UO_HOT } from '../opinions.js';
import { ob, unob } from './murder.js';
import { tidy, slowX } from './rules.js';

export const UO_T = { vote: 25000, who: 20000, reveal: 13000 };
export const UO_PTS = { right: 20, who: 15, hot: 30, fooled: 5 };
export const UO_ROUNDS = [[8, '8 opinions'], [5, '5 (quick)'], [12, '12'], [16, '16 (long)']];
export const UO_SRC = [['mix', '🔀 Mix: ours first, then the deck'], ['family', '🏠 Only what we submitted'], ['bank', '🃏 Only the deck']];
export const UO_SPICE = [['family', '😇 Family-friendly'], ['grown', '🌶️ Grown folks too']];
export const UO_MAXSUB = 5;

const rid = () => Math.random().toString(36).slice(2, 8);
const toA = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []);

export function newUO() { return { phase: 'off', opt: { rounds: 8, src: 'mix', spice: 'family', cats: [] }, subs: {}, n: 0, total: 0, game: {} }; }
export function normalizeUO(s) {
  const u = s.uo = s.uo || newUO();
  u.opt = { ...newUO().opt, ...(u.opt || {}) }; u.opt.cats = toA(u.opt.cats);
  u.subs = u.subs || {}; u.game = u.game || {}; u.q = toA(u.q); u.used = toA(u.used); u.hist = toA(u.hist);
  if (u.cur) { u.cur.votes = u.cur.votes || {}; u.cur.who = u.cur.who || {}; if (u.cur.res) { u.cur.res.right = toA(u.cur.res.right); u.cur.res.island = toA(u.cur.res.island); u.cur.res.whoRight = toA(u.cur.res.whoRight); } }
  return u;
}
export const subsOf = (u, pid) => Object.values(u.subs || {}).filter((x) => unob(x.by) === pid);
export const freshSubs = (u) => Object.entries(u.subs || {}).filter(([, x]) => !x.used && !x.hid);

export function uoHost(B, c) {
  const s = B.s, u = normalizeUO(s);
  switch (c.op) {
    case 'opt': {
      const o = c.opt || {};
      if (UO_ROUNDS.some((x) => x[0] === +o.rounds)) u.opt.rounds = +o.rounds;
      if (UO_SRC.some((x) => x[0] === o.src)) u.opt.src = o.src;
      if (UO_SPICE.some((x) => x[0] === o.spice)) u.opt.spice = o.spice;
      if (o.cat && UO_CATS[o.cat]) { const set = new Set(u.opt.cats); set.has(o.cat) ? set.delete(o.cat) : set.add(o.cat); u.opt.cats = [...set]; }
      if (o.cat === 'all') u.opt.cats = [];
      break;
    }
    case 'start': start(B, c.one ? 1 : u.opt.rounds); break;
    case 'next': if (u.phase === 'play') advance(B, true); break;
    case 'end': if (u.phase === 'play') finish(B); break;
    case 'off': u.phase = 'off'; u.cur = null; if (['uo', 'uoEnd'].includes(s.now.kind)) s.now = { kind: 'ambient' }; break;
    case 'hide': if (u.subs[c.id]) u.subs[c.id].hid = !u.subs[c.id].hid; break;
  }
}

export function uoInput(B, pid, m) {
  const s = B.s, u = normalizeUO(s);
  if (!B.P(pid)) return;
  if (m.type === 'uoSub') {
    const t = tidy(s, cleanOpinion(m.t));
    if (t.length < 6 || subsOf(u, pid).length >= UO_MAXSUB) return;
    if (Object.values(u.subs).some((x) => x.t.toLowerCase() === t.toLowerCase())) return;
    u.subs[rid()] = { t, by: ob(pid), named: m.named !== false, at: Date.now() };
    if (s.mode !== 'opinion') B.feed('🔥 Somebody just dropped an unpopular opinion…');
    return;
  }
  const cur = u.cur;
  if (u.phase !== 'play' || !cur) return;
  if (m.type === 'uoVote' && cur.stage === 'vote') {
    if (![0, 1].includes(+m.a) || !(+m.g >= 0 && +m.g <= 4)) return;
    cur.votes[pid] = { a: +m.a, g: +m.g };
    if (allIn(s, cur.votes, cur.by)) advance(B);
  }
  if (m.type === 'uoWho' && cur.stage === 'who') {
    if (!s.players[m.who] || pid === unob(cur.by)) return;
    cur.who[pid] = m.who;
    if (allIn(s, cur.who, cur.by, true)) advance(B);
  }
}
function allIn(s, map, byOb, skipAuthor) {
  const need = Object.keys(s.players).filter((p) => !(skipAuthor && byOb && unob(byOb) === p));
  return need.length > 0 && need.every((p) => map[p]);
}

function start(B, rounds) {
  const s = B.s, u = s.uo, o = u.opt;
  // the deck: guest submissions first (newest last so the early ones get played), then the bank
  const subs = o.src === 'bank' ? [] : freshSubs(u).sort((a, b) => a[1].at - b[1].at).map(([id]) => ({ sid: id }));
  const bank = o.src === 'family' ? [] : bankFor(o).filter((i) => !u.used.includes(i)).map((i) => ({ bi: i }));
  let q = [];
  // mix: weave them so it isn't all submissions up front
  if (o.src === 'mix') { while ((subs.length || bank.length) && q.length < rounds) { if (subs.length) q.push(subs.shift()); if (bank.length && q.length < rounds) q.push(bank.shift()); } }
  else q = [...subs, ...bank].slice(0, rounds);
  if (!q.length) { B.feed(o.src === 'family' ? '🔥 Nobody has dropped an opinion yet. Phones: tap 🔥 Drop an opinion.' : '🔥 Out of opinions! Reset the deck or turn on more categories.'); return; }
  Object.assign(u, { phase: 'play', q, n: 0, total: q.length, game: {}, hist: [], cur: null, set: rid() });
  s.now = { kind: 'uo', at: Date.now(), id: u.set };
  next(B);
}

function next(B) {
  const s = B.s, u = s.uo;
  const item = u.q.shift();
  if (!item) return finish(B);
  u.n += 1;
  let t, c, by = '', named = false;
  if (item.sid && u.subs[item.sid]) { const x = u.subs[item.sid]; x.used = true; t = x.t; c = 'family'; by = x.by; named = x.named; }
  else { const O = OPINIONS[item.bi]; if (!O) return next(B); t = O.t; c = O.c; u.used = [...u.used, item.bi]; if (u.used.length > OPINIONS.length - 10) u.used = []; }
  const tv = UO_T.vote * slowX(s);
  u.cur = { id: rid(), t, c, by, named, sid: item.sid || '', stage: 'vote', end: Date.now() + tv, dur: tv, votes: {}, who: {}, res: null };
  B.later('uo', tv + 300, () => { advance(B); B.publish(); });
}

function advance(B, forced) {
  const s = B.s, u = s.uo, cur = u.cur; if (!cur || u.phase !== 'play') return;
  if (cur.stage === 'vote') {
    // a named guest opinion gets a "who dropped it?" stage (needs 3+ people to be any fun)
    if (cur.by && cur.named && Object.keys(s.players).length >= 3 && Object.keys(cur.votes).length) {
      const tw = UO_T.who * slowX(s);
      cur.stage = 'who'; cur.end = Date.now() + tw; cur.dur = tw;
      B.later('uo', tw + 300, () => { advance(B); B.publish(); });
      return;
    }
    return reveal(B);
  }
  if (cur.stage === 'who') return reveal(B);
  if (cur.stage === 'reveal') { B.later('uo', 1, () => {}); return u.q.length ? next(B) : finish(B); }
}

function reveal(B) {
  const s = B.s, u = s.uo, cur = u.cur;
  const r = tallyUO(cur.votes);
  const author = cur.by ? unob(cur.by) : '';
  r.author = author; r.whoRight = [];
  for (const p of r.right) gain(B, u, p, UO_PTS.right, 'read');
  for (const p of r.island) bump(B, p, 'island');
  if (author && cur.stage === 'who') {
    for (const [p, g] of Object.entries(cur.who)) if (g === author) { r.whoRight.push(p); gain(B, u, p, UO_PTS.who); }
    const fooled = Object.keys(cur.who).length - r.whoRight.length;
    if (fooled > 0) gain(B, u, author, UO_PTS.fooled * fooled);
  }
  if (author && r.total >= 3 && r.pct <= UO_HOT) { r.hot = true; gain(B, u, author, UO_PTS.hot, 'hot'); }
  cur.res = r; cur.stage = 'reveal'; cur.end = Date.now() + UO_T.reveal;
  u.hist = [...u.hist, { t: cur.t, pct: r.pct, total: r.total, by: author && cur.named ? author : '', hot: !!r.hot }].slice(-20);
  B.later('uo', UO_T.reveal, () => { advance(B); B.publish(); });
}
function gain(B, u, pid, n, stat) { if (!B.P(pid) || !n) return; B.award(pid, n, stat || null); u.game[pid] = (u.game[pid] || 0) + n; }
function bump(B, pid, stat) { const p = B.P(pid); if (p) { p.st = p.st || {}; p.st[stat] = (p.st[stat] || 0) + 1; } }

function finish(B) {
  const s = B.s, u = s.uo;
  B.later('uo', 1, () => {});
  u.phase = 'over'; u.cur = null; u.q = [];
  const top = Object.entries(u.game).sort((a, b) => b[1] - a[1])[0];
  if (top) B.feed(`🔥 Unpopular Opinion: ${B.name(top[0])} read the room best (+${top[1]})`);
  s.now = { kind: 'uoEnd', at: Date.now(), id: u.set };
}

export function uoTick(B) {
  // safety net if a timer was lost (host page reloaded mid-round)
  const s = B.s, u = s.uo;
  // results stay up for 40 seconds, then the TV goes back to normal
  if (s.now.kind === 'uoEnd' && Date.now() - (s.now.at || 0) > 40000) { s.now = { kind: 'ambient' }; return true; }
  if (!u || u.phase !== 'play' || !u.cur) return false;
  if (Date.now() > u.cur.end + 3000) { advance(B); return true; }
  return false;
}

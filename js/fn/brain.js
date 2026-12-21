// THE FUNCTION: the event "brain". Runs on the host device (the TV, or the host's phone while planning).
// Host-authoritative like the game engine: it owns the state, phones send small inputs.
import { MISSIONS, SECRETS, POPUPS, POLLS, AWARDS, PLANS, MOST_LIKELY, THIS_OR_THAT, ANSWER_OFF, OCLOCK } from './data.js';
import { mmHost, mmInput, mmTick, normalizeMM, newMM } from './murder.js';
import { suHost, suInput, suTick, normalizeSU } from './setup.js';
import { uoHost, uoInput, uoTick, normalizeUO, newUO } from './opinion.js';
import { stHost, stInput, stTick, normalizeST, newST } from './string.js';
import { rulesOf, slowX, tidy } from './rules.js';
import { kittyInput, normalizeKitty } from './kitty.js';
import { drHost, drInput, drTick, normalizeDR, newDR } from './draw.js';

const rid = () => Math.random().toString(36).slice(2, 8);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const PACE_READ = (text, choices) => { const w = String(text).split(/\s+/).length + (choices || []).join(' ').split(/\s+/).length; return Math.round(Math.max(5000, Math.min(16000, 2500 + w * 330))); };
// a GENERATIONS room code that the TV and every phone can work out from the event code + a counter
export function gameCode(code, seq) {
  let h = 0; const s = code + ':' + seq;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let out = '';
  for (let i = 0; i < 4; i++) { out += A[h % A.length]; h = Math.floor(h / A.length) + (i + 7) * 97; }
  return out;
}
const PARTY_PLAN = [['00', 'popup:photo'], ['30', 'flash'], ['00', 'game'], ['30', 'mlt'], ['00', 'oclock:food'], ['30', 'quip'], ['00', 'popup:soultrain'], ['30', 'tot'], ['00', 'awards']];
export const CUES = [['', 'Just a heads-up'], ['game', '🎬 Start GENERATIONS'], ['flash', '⚡ Flash quiz'], ['poll', '📊 Hot-take poll'], ['mlt', '🫵🏾 Most Likely To'], ['tot', '↔️ This or That'], ['quip', '😂 Answer Off'], ['oclock:shot', "🥃 Shot O'Clock"], ['oclock:toast', "🥂 Toast O'Clock"], ['oclock:water', "💧 Water O'Clock"], ['oclock:food', "🍽️ Food O'Clock"], ['oclock:photo', "📸 Photo O'Clock"], ['oclock:dance', "💃🏾 Dance O'Clock"], ['oclock:cake', "🎂 Cake O'Clock"], ['oclock:last', '🔔 Last Call'], ['popup:soultrain', '🕺🏾 Soul Train Line'], ['popup:photo', '📸 Group Photo'], ['popup:slides', '🕺🏾 Electric Slide'], ['popup:spotlight', '🔦 Spotlight'], ['popup:dance', '💃🏾 Dance-Off'], ['popup:cards', '🃏 Card tables open'], ['popup:karaoke', '🎤 Karaoke'], ['finale', '🎙️ Family Finale'], ['awards', '🏆 Awards']];
export const cueTitle = (c) => ((CUES.find((x) => x[0] === c) || [])[1] || (String(c).startsWith('popup:') ? 'Party moment' : 'Event')).replace(/^\S+\s/, '');
const enc = (n) => (n + 3) * 7 + 11; // light scramble so the answer isn't sitting in plain sight
export const dec = (n) => (n - 11) / 7 - 3;

// Firebase drops empty arrays/objects: put every default back after a load
export function normalize(s) {
  const d = newEvent({ code: s.code, mode: s.mode });
  for (const k of Object.keys(d)) if (s[k] === undefined) s[k] = d[k];
  for (const k of ['rooms', 'meals', 'rides', 'signups']) { s.logi[k] = toArr(s.logi[k]); for (const x of s.logi[k]) x.who = toArr(x.who); }
  s.logi.info = s.logi.info || {};
  for (const k of ['feed', 'ann', 'sched', 'brackets', 'stories', 'awards', 'reacts', 'usedQ', 'branches', 'book']) s[k] = toArr(s[k]);
  s.sip = { on: false, cap: 3, every: 0, next: 0, rounds: 0, ...(s.sip || {}) }; s.sip.n = s.sip.n || {};
  s.guests = s.guests || {}; s.used = s.used || {};
  for (const k of ['mlt', 'tot', 'quip']) s.used[k] = toArr(s.used[k]);
  for (const b of s.brackets) { b.rounds = toArr(b.rounds).map((r) => toArr(r).map((m) => ({ a: '', b: '', w: '', ...m }))); }
  for (const k of ['players', 'subs', 'secrets', 'confirms', 'results', 'themes']) s[k] = s[k] || {};
  s.now = s.now || { kind: 'ambient' };
  if (s.now.answers === undefined && ['flash', 'finale'].includes(s.now.kind)) s.now.answers = {};
  if (s.now.kind === 'flash' || s.now.kind === 'finale') { s.now.answers = s.now.answers || {}; s.now.at = s.now.at || {}; s.now.ch = toArr(s.now.ch); s.now.right = toArr(s.now.right); }
  if (s.now.kind === 'poll') { s.now.votes = s.now.votes || {}; s.now.opts = toArr(s.now.opts); }
  if (s.now.kind === 'popup') s.now.in = s.now.in || {};
  if (s.now.kind === 'awards') s.now.list = toArr(s.now.list);
  if (s.now.kind === 'oclock') s.now.res = s.now.res || {};
  if (s.now.kind === 'mlt') { s.now.votes = s.now.votes || {}; s.now.top = toArr(s.now.top); }
  if (s.now.kind === 'tot') { s.now.qs = toArr(s.now.qs).map(toArr); s.now.votes = s.now.votes || {}; s.now.res = toArr(s.now.res); }
  if (s.now.kind === 'quip') { s.now.answers = s.now.answers || {}; s.now.votes = s.now.votes || {}; s.now.list = toArr(s.now.list); }
  for (const p of Object.values(s.players)) { p.st = p.st || {}; p.done = p.done || {}; }
  for (const x of Object.values(s.subs)) { x.up = x.up || {}; x.dn = x.dn || {}; }
  if (s.fin) { s.fin.qs = toArr(s.fin.qs).map((q) => ({ ...q, ch: toArr(q.ch) })); s.fin.score = s.fin.score || {}; }
  normalizeMM(s);
  normalizeSU(s);
  normalizeUO(s);
  normalizeST(s);
  normalizeKitty(s);
  normalizeDR(s);
  s.invite = s.invite || {}; s.invite.bring = toArr(s.invite.bring).map((b) => ({ ...b, by: toArr(b.by) })); s.rsvp = s.rsvp || {};
  return s;
}
export const toArr = (v) => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined) : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []);

export function newEvent({ code, mode, name, split, branches }) {
  return {
    v: 1, kind: 'fn', code, mode, name: name || '', created: Date.now(), seq: 0,
    split: split || 'solo', branches: branches || [],
    players: {}, subs: {}, secrets: {}, confirms: {}, results: {},
    now: { kind: 'ambient' }, feed: [], ann: [], sched: [], themes: {}, logi: { rooms: [], meals: [], rides: [], signups: [], info: {} },
    brackets: [], stories: [], awards: [], reacts: [], usedQ: [],
    start: 0, guests: {}, book: [], sip: { on: false, cap: 3, every: 0, next: 0, n: {}, rounds: 0 }, used: {},
    mm: newMM(), uo: newUO(), dr: newDR(), st: newST(),
  };
}

export class Brain {
  constructor(T, s, { onChange, key, bank } = {}) {
    this.T = T; this.s = s; this.key = key; this.bank = bank || []; this.onChange = onChange || (() => {});
    this.timers = {}; this.alive = true; this._pt = 0;
    this.s.brainAt = Date.now();
    this.tick = setInterval(() => this.onTick(), 2000);
  }
  stop() { this.alive = false; clearInterval(this.tick); for (const k in this.timers) clearTimeout(this.timers[k]); }
  later(k, ms, fn) { clearTimeout(this.timers[k]); this.timers[k] = setTimeout(() => { delete this.timers[k]; if (this.alive) fn(); }, ms); }
  publish() {
    if (!this.alive) return;
    clearTimeout(this._pub);
    this._pub = setTimeout(() => {
      this.s.brainAt = Date.now();
      this.T.publishState(this.s);
      try { localStorage.setItem('fn-save-' + this.s.code, JSON.stringify({ at: Date.now(), s: this.s })); } catch (e) { /* storage full is fine */ }
      this.onChange(this.s);
    }, 60);
  }
  feed(t) { this.s.feed = [{ t, at: Date.now() }, ...(this.s.feed || [])].slice(0, 30); }
  P(pid) { return (this.s.players || {})[pid]; }
  name(pid) { const p = this.P(pid); return p ? p.name : 'Somebody'; }
  // A push alert for phones that have the app closed (needs the push server; see README). to = list of pids, or everybody.
  notify(title, body, to) {
    try { if (this.T && this.T.pushOut) this.T.pushOut({ title: String(title).slice(0, 80), body: String(body || '').slice(0, 180), to: to && to.length ? to : null, url: 'guest.html?e=' + this.s.code }); } catch (e) { /* no push server */ }
  }
  award(pid, n, stat, why) {
    const p = this.P(pid); if (!p) return;
    p.pts = (p.pts || 0) + n;
    if (stat) { p.st = p.st || {}; p.st[stat] = (p.st[stat] || 0) + 1; }
    if (why && n) this.feed(`${p.name} +${n} · ${why}`);
  }
  onTick() {
    const s = this.s, now = Date.now();
    // auto-approve photo/chat missions nobody objected to after 4 minutes
    let ch = false;
    for (const [sid, x] of Object.entries(s.subs || {})) {
      if (x.st === 'wait' && now - x.at > 240000 && !Object.keys(x.dn || {}).length) { this.settle(sid, true, 'nobody objected'); ch = true; }
    }
    if (s.now && s.now.until && now > s.now.until && ['popup', 'poll'].includes(s.now.kind)) { this.closeNow(); ch = true; }
    if (s.now && s.now.kind === 'flash' && !s.now.reveal && now > s.now.closeAt) { this.revealFlash(); ch = true; }
    if (s.now && s.now.kind === 'finale' && !s.now.reveal && now > s.now.closeAt) { this.revealFinale(); ch = true; }
    if (mmTick(this)) ch = true;
    if (suTick(this)) ch = true;
    if (uoTick(this)) ch = true;
    if (stTick(this)) ch = true;
    if (drTick(this)) ch = true;
    s.reacts = (s.reacts || []).filter((r) => now - r.at < 8000);
    if (this.cueTick(now)) ch = true;
    // Shot O'Clock on a timer (only when the screens are free)
    if (s.sip.on && s.sip.every && s.sip.next && now >= s.sip.next && s.now.kind === 'ambient') { this.oclock('shot'); s.sip.next = now + s.sip.every * 60000; ch = true; }
    const n = s.now;
    if (n.kind === 'oclock' && now > n.until) { this.closeNow(); ch = true; }
    if (n.kind === 'mlt' && !n.reveal && now > n.until) { this.revealMlt(); ch = true; }
    if (n.kind === 'tot' && now > n.until) { this.stepTot(); ch = true; }
    if (n.kind === 'quip' && now > n.until) { this.stepQuip(); ch = true; }
    if (n.kind === 'quip' && n.stage === 'write' && Object.keys(n.answers).length >= Object.keys(s.players).length && Object.keys(s.players).length > 1) { this.stepQuip(); ch = true; }
    if (n.kind === 'mlt' && !n.reveal && Object.keys(n.votes).length >= Object.keys(s.players).length && Object.keys(s.players).length > 1) { this.revealMlt(); ch = true; }
    // everybody picked: move on (after a 2-second beat), so longer timers never drag
    if (n.kind === 'tot' && !n.between && !n.done && Object.keys(n.votes).length >= Object.keys(s.players).length && Object.keys(s.players).length > 1 && n.until - Date.now() > 2000) { n.until = Date.now() + 2000; ch = true; }
    if (n.kind === 'quip' && n.stage === 'vote' && Object.keys(n.votes).length >= Object.keys(s.players).length && Object.keys(s.players).length > 1 && n.until - Date.now() > 2000) { n.until = Date.now() + 2000; ch = true; }
    if (ch || now - (s.brainAt || 0) > 20000) this.publish();
  }

  // ---------------- inputs ----------------
  handle(m) {
    if (!this.alive || !m || !m.type) return;
    const s = this.s, pid = m.pid;
    const isHost = m.key && m.key === this.key;
    switch (m.type) {
      case 'join': {
        if ((s.kicked || {})[pid]) return;
        const p = s.players[pid] || { pts: 0, joined: Date.now(), st: {} };
        const isNew = !s.players[pid];
        p.name = tidy(s, String(m.name || 'Guest').slice(0, 18)); p.av = m.av || p.av; p.seen = Date.now();
        if (m.branch !== undefined && s.branches[m.branch]) p.branch = m.branch;
        if (isHost) p.host = true;
        s.players[pid] = p;
        if (isNew) { this.award(pid, 10, null, 'checked in'); this.feed(`👋🏾 ${p.name} pulled up`); }
        this.arrive(pid, p.name);
        if (!['killer', 'opinion'].includes(s.mode) && (s.su || {}).phase !== 'live' && !s.secrets[pid] && Object.keys(s.players).length >= 3) this.newSecret(pid);
        // give everybody else a secret once there are enough people
        if (!['killer', 'opinion'].includes(s.mode) && Object.keys(s.players).length === 3) for (const q of Object.keys(s.players)) if (!s.secrets[q]) this.newSecret(q);
        break;
      }
      case 'branch': { const p = this.P(pid); if (p && s.branches[m.i] !== undefined) p.branch = m.i; break; }
      case 'react': { const p = this.P(pid); if (p) s.reacts = [...(s.reacts || []), { e: String(m.e).slice(0, 4), n: p.name, at: Date.now() }].slice(-12); break; }
      case 'sub': this.submit(pid, m); break;
      case 'vote': this.vote(pid, m.sid, m.v); break;
      case 'secretDone': this.secretDone(pid); break;
      case 'secretSkip': { if (this.P(pid)) this.newSecret(pid); break; }
      case 'confirm': this.confirm(pid, m.cid, m.yes); break;
      case 'flash': { const n = s.now; if (n && (n.kind === 'flash' || n.kind === 'finale') && !n.reveal && Date.now() >= n.openAt - 300 && this.P(pid) && n.answers[pid] === undefined) { n.answers[pid] = m.i; n.at = n.at || {}; n.at[pid] = Date.now(); } break; }
      case 'poll': { const n = s.now; if (n && n.kind === 'poll' && this.P(pid)) { if (n.votes[pid] === undefined) this.award(pid, 5, 'polls'); n.votes[pid] = m.i; } break; }
      case 'imin': { const n = s.now; if (n && n.kind === 'popup' && this.P(pid) && !n.in[pid]) { n.in[pid] = 1; if (n.pts) this.award(pid, n.pts, 'popups', n.t); } break; }
      case 'result': this.result(pid, m); break;
      case 'book': { const p = this.P(pid); const t = tidy(s, String(m.msg || '').trim().slice(0, 200)); if (p && t.length > 1) { s.book = [...s.book, { pid, name: p.name, t, at: Date.now() }]; if (!p.signed) { p.signed = 1; this.award(pid, 5, null, '✍🏾 signed the guestbook'); } } break; }
      case 'drink': { const p = this.P(pid); if (p) { p.drink = m.yes && m.age ? 'yes' : 'no'; } break; }
      case 'oc': this.ocAnswer(pid, m.ans); break;
      case 'mlt': { const n = s.now; if (n.kind === 'mlt' && !n.reveal && this.P(pid) && this.P(m.target) && m.target !== pid) n.votes[pid] = m.target; break; }
      case 'tot': { const n = s.now; if (n.kind === 'tot' && !n.between && this.P(pid) && (m.i === 0 || m.i === 1)) n.votes[pid] = m.i; break; }
      case 'quip': this.quipInput(pid, m); break;
      case 'story': this.story(pid, m); break;
      case 'claim': this.claim(pid, m); break;
      case 'bwin': this.bracketWin(m, isHost || null, pid); break;
      case 'takeover': if (isHost && m.uid) { this.handoff = m.uid; this.later('handoff', 50, () => this.T.transferHost && this.T.transferHost(m.uid).then(() => { this.feed('📺 The TV took over hosting'); this.s.brainAt = 0; this.T.publishState(this.s); this.stop(); this.onChange(this.s, 'handoff'); })); } return;
      case 'host': if (isHost) this.hostCmd(m); break;
      case 'mmKill': case 'mmSwap': case 'mmAcc': case 'mmGhost': case 'mmArm': case 'mmBump': case 'mmLoc': case 'mmSave': case 'mmCheck': case 'mmMeet': case 'mmVote': mmInput(this, pid, m); break;
      case 'suDid': case 'suConfirm': case 'suSwap': case 'suCall': suInput(this, pid, m); break;
      case 'uoSub': case 'uoVote': case 'uoWho': uoInput(this, pid, m); break;
      case 'stSay': case 'stNone': case 'stTowel': case 'stVote': stInput(this, pid, m); break;
      case 'kitty': kittyInput(this, pid, m); break;
      case 'drStroke': case 'drUndo': case 'drClear': case 'drSkip': case 'drGuess': drInput(this, pid, m); break;
      case 'rsvp': {
        // one RSVP list, fed by the invite page ({ans, n: headcount}) and the phone's RSVP screen ({rsvp, plus})
        const ans = m.ans || m.rsvp;
        if (!pid || !['yes', 'maybe', 'no'].includes(ans) || (s.kicked || {})[pid]) break;
        const name = tidy(s, String(m.name || '').trim().slice(0, 18)); if (!name) break;
        const heads = m.ans ? +m.n || 1 : 1 + (Number(m.plus) || 0);
        const note = tidy(s, String(m.note || '').slice(0, 120));
        const was = s.rsvp[pid];
        s.rsvp[pid] = { name, ans, n: ans === 'yes' ? Math.max(1, Math.min(12, heads)) : 0, note, av: m.av || (was && was.av) || null, at: (was && was.at) || Date.now(), up: Date.now() };
        // the sign-in list: link up with a name the host already listed
        const g = s.guests[pid] || { at: Date.now() };
        if (!s.guests[pid]) { const pre = Object.entries(s.guests).find(([k, x]) => k !== pid && !x.pid && x.name.toLowerCase() === name.toLowerCase()); if (pre) { Object.assign(g, pre[1]); delete s.guests[pre[0]]; } }
        g.name = name; g.rsvp = ans; g.plus = ans === 'yes' ? Math.max(0, Math.min(11, heads - 1)) : 0; g.note = note; g.pid = pid;
        s.guests[pid] = g;
        if (!was || was.ans !== ans) this.feed(`💌 ${name} ${ans === 'yes' ? 'is coming! 🎉' : ans === 'maybe' ? 'might come 🤔' : "can't make it 😢"}${g.plus ? ` (+${g.plus})` : ''}`);
        break;
      }
      case 'bring': {
        const b = (s.invite.bring || []).find((x) => x.id === m.id); if (!b || !s.rsvp[pid]) break;
        b.by = b.by.includes(pid) ? b.by.filter((x) => x !== pid) : [...b.by, pid].slice(-4);
        break;
      }
      default: return;
    }
    this.publish();
  }

  // ---------------- missions ----------------
  submit(pid, m) {
    const s = this.s, p = this.P(pid), mi = MISSIONS.find((x) => x.id === m.mid);
    if (!p || !mi) return;
    p.done = p.done || {};
    if (p.done[mi.id]) return;
    if (Object.values(s.subs).some((x) => x.pid === pid && x.mid === mi.id && x.st === 'wait')) return;
    const sid = rid();
    s.subs[sid] = { pid, mid: mi.id, at: Date.now(), st: 'wait', text: m.text ? tidy(s, String(m.text).slice(0, 240)) : '', media: m.media || '', up: {}, dn: {} };
    this.feed(`${mi.kind === 'photo' ? '📸' : '✅'} ${p.name} sent in "${mi.t}". Vote on it!`);
    // a lone host (or 1-2 guests) can't get enough votes: approve those right away
    if (Object.keys(s.players).length <= 2) this.settle(sid, true);
  }
  vote(pid, sid, v) {
    const x = (this.s.subs || {})[sid]; if (!x || x.st !== 'wait' || x.pid === pid || !this.P(pid)) return;
    x.up = x.up || {}; x.dn = x.dn || {};
    delete x.up[pid]; delete x.dn[pid];
    (v > 0 ? x.up : x.dn)[pid] = 1;
    const p = this.P(pid); p.st = p.st || {}; if (!p.vt) { p.vt = {}; } if (!p.vt[sid]) { p.vt[sid] = 1; p.st.judge = (p.st.judge || 0) + 1; p.pts = (p.pts || 0) + 2; }
    const need = Math.min(2, Object.keys(this.s.players).length - 1);
    if (Object.keys(x.up).length >= need) this.settle(sid, true);
    else if (Object.keys(x.dn).length >= 2) this.settle(sid, false);
  }
  settle(sid, ok, why) {
    const x = this.s.subs[sid]; if (!x || x.st !== 'wait') return;
    const mi = MISSIONS.find((y) => y.id === x.mid), p = this.P(x.pid);
    x.st = ok ? 'ok' : 'no';
    if (ok && p && mi) { p.done = p.done || {}; p.done[mi.id] = 1; this.award(x.pid, mi.pts, mi.kind === 'photo' ? 'photos' : 'missions', mi.t + (why ? ` (${why})` : '')); }
    else if (p) this.feed(`👎🏾 The room said not quite on ${p.name}'s "${mi ? mi.t : 'mission'}". Try again!`);
  }
  newSecret(pid) {
    const s = this.s, others = Object.keys(s.players).filter((q) => q !== pid);
    if (!others.length) return;
    const me = this.P(pid), prefer = others.filter((q) => s.players[q].branch !== me.branch);
    const target = pick(prefer.length && Math.random() < 0.6 ? prefer : others);
    const used = (s.secrets[pid] && s.secrets[pid].used) || [];
    let i = Math.floor(Math.random() * SECRETS.length);
    for (let k = 0; k < SECRETS.length && used.includes(i); k++) i = (i + 1) % SECRETS.length;
    s.secrets[pid] = { i, target, t: SECRETS[i].replace('{t}', s.players[target].name), used: [...used, i].slice(-20), at: Date.now() };
  }
  secretDone(pid) {
    const s = this.s, sec = s.secrets[pid]; if (!sec || !this.P(sec.target)) return;
    if (Object.values(s.confirms).some((c) => c.from === pid)) return;
    const cid = rid();
    s.confirms[cid] = { from: pid, to: sec.target, t: sec.t, at: Date.now() };
  }
  confirm(pid, cid, yes) {
    const s = this.s, c = s.confirms[cid]; if (!c || c.to !== pid) return;
    delete s.confirms[cid];
    if (yes) {
      this.award(c.from, 40, 'spy', `🕵🏾 pulled off a secret mission on ${this.name(pid)}`);
      this.award(pid, 5, null);
      this.newSecret(c.from);
    } else this.feed(`🕵🏾 ${this.name(pid)} says not yet. Keep trying, ${this.name(c.from)}!`);
  }

  // ---------------- the "now" moment on every screen ----------------
  closeNow() { this.s.now = { kind: 'ambient' }; }
  startFlash(q) {
    const s = this.s;
    if (!q) {
      const grown = rulesOf(s).spice === 'grown';
      const pool = this.bank.filter((x) => (grown || !x.adult) && (x.choices || []).length === 4 && !(s.usedQ || []).includes(x.id));
      q = pick(pool.length ? pool : this.bank.filter((x) => (x.choices || []).length === 4));
      if (!q) return;
      s.usedQ = [...(s.usedQ || []), q.id].slice(-300);
    }
    const order = shuffle([0, 1, 2, 3]);
    const correct = typeof q.answer === 'number' ? q.answer : 'ABCD'.indexOf(q.answer);
    const read = PACE_READ(q.prompt, q.choices);
    s.now = { kind: 'flash', id: rid(), q: q.prompt, cat: q.category || '', ch: order.map((i) => q.choices[i]), a: enc(order.indexOf(correct)), ctx: q.culturalContext || '', openAt: Date.now() + read, closeAt: Date.now() + read + 30000 * slowX(s), answers: {}, at: {} };
    this.later('flash', read + 20000 * slowX(s) + 200, () => { if (this.s.now.kind === 'flash' && !this.s.now.reveal) { this.revealFlash(); this.publish(); } });
  }
  revealFlash() {
    const n = this.s.now; n.reveal = true;
    const a = dec(n.a);
    const right = Object.entries(n.answers).filter(([, i]) => i === a).map(([pid]) => pid).sort((x, y) => (n.at[x] || 0) - (n.at[y] || 0));
    right.forEach((pid, k) => this.award(pid, k === 0 ? 25 : 15, 'brain'));
    n.right = right;
    if (right.length) this.feed(`🧠 ${right.length} got the flash quiz. ${this.name(right[0])} was fastest!`);
    this.later('flashend', 11000, () => { if (this.s.now.id === n.id) { this.closeNow(); this.publish(); } });
  }
  hostCmd(m) {
    const s = this.s;
    switch (m.cmd) {
      case 'popup': { const p = POPUPS.find((x) => x.id === m.id) || (m.custom ? { id: 'custom', emoji: '📣', t: String(m.custom).slice(0, 60), d: '', pts: 5 } : null); if (p) { s.now = { kind: 'popup', ...p, in: {}, until: Date.now() + 8 * 60000 }; this.feed(`${p.emoji} ${p.t}`); } break; }
      case 'flash': this.startFlash(); break;
      case 'poll': { const P = m.q ? [m.q, m.opts] : pick(POLLS); s.now = { kind: 'poll', q: P[0], opts: P[1].slice(0, 4), votes: {}, until: Date.now() + 75000 * slowX(s) }; break; }
      case 'game': { s.seq = (s.seq || 0) + 1; s.now = { kind: 'game', game: m.game || 'generations', gcode: gameCode(s.code, s.seq), seq: s.seq, at: Date.now() }; this.feed('🎬 GENERATIONS is starting on the TV. Grab your phones!'); break; }
      case 'end': if (this.s.now.kind === 'uo') uoHost(this, { op: 'end' }); if (this.s.now.kind === 'dr') drHost(this, { op: 'end' }); if (['st', 'stEnd'].includes(this.s.now.kind)) stHost(this, { op: (this.s.st || {}).phase === 'play' ? 'end' : 'off' }); this.closeNow(); break;
      case 'approve': this.settle(m.sid, !!m.ok, 'host'); break;
      case 'bonus': this.award(m.pid, Number(m.n) || 10, null, m.why || 'host bonus'); break;
      case 'name': s.name = String(m.name || '').slice(0, 40); break;
      case 'invite': {
        const iv = s.invite, cut = (v, n) => String(v || '').trim().slice(0, n);
        iv.when = /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(m.when || '') ? m.when.slice(0, 16) : '';
        if (iv.when) s.start = new Date(iv.when).getTime();
        iv.place = cut(m.place, 60); iv.address = cut(m.address, 140); iv.note = cut(m.note, 400); iv.theme = cut(m.theme, 60);
        iv.cashapp = cut(m.cashapp, 30).replace(/[^\w$-]/g, ''); iv.venmo = cut(m.venmo, 30).replace(/[^\w@-]/g, ''); iv.amt = String(m.amt || '').replace(/[^\d.]/g, '').slice(0, 6);
        // keep claims on items that are still on the list
        const old = iv.bring || [];
        iv.bring = String(m.bring || '').split('\n').map((t) => t.trim().slice(0, 40)).filter(Boolean).slice(0, 30).map((t) => old.find((o) => o.t === t) || { id: rid(), t, by: [] });
        break;
      }
      case 'rules': {
        const r = rulesOf(s);
        if (['family', 'grown'].includes(m.spice)) { r.spice = m.spice; if (s.uo && s.uo.opt) s.uo.opt.spice = m.spice; }
        if (m.filter !== undefined) r.filter = !!m.filter;
        if (m.slow !== undefined) r.slow = !!m.slow;
        s.rules = r; break;
      }
      case 'kick': {
        const p = this.P(m.pid); if (!p || p.host) break;
        s.kicked = { ...(s.kicked || {}), [m.pid]: 1 };
        delete s.players[m.pid]; delete (s.secrets || {})[m.pid];
        this.feed(`🚪 ${p.name} was removed by the host`);
        break;
      }
      case 'mode': if (['party', 'weekend', 'killer', 'opinion'].includes(m.mode)) s.mode = m.mode; break;
      case 'branches': s.branches = (m.list || []).map((x) => String(x).slice(0, 20)).filter(Boolean).slice(0, 6); s.split = s.branches.length ? 'branches' : 'solo'; break;
      case 'ann': { const t = String(m.text || '').slice(0, 200); if (t) { s.ann = [{ id: rid(), t, at: Date.now() }, ...(s.ann || [])].slice(0, 20); this.feed('📣 ' + t); this.notify('📣 From the host', t); } break; }
      case 'sched': {
        s.sched = s.sched || [];
        if (m.op === 'add') s.sched.push({ id: rid(), day: m.day || (s.mode === 'party' ? 'Tonight' : 'Sat'), time: m.time || '12:00', t: String(m.t || 'Event').slice(0, 60), where: String(m.where || '').slice(0, 40), cue: String(m.cue || '').slice(0, 30) });
        if (m.op === 'partyplan') { const base = new Date(); let h = base.getHours() + 1; for (const [t, cue] of PARTY_PLAN) { s.sched.push({ id: rid(), day: 'Tonight', time: `${String(h % 24).padStart(2, '0')}:${t}`, t: cueTitle(cue), where: '', cue }); if (t === '30') h++; } }
        if (m.op === 'del') s.sched = s.sched.filter((x) => x.id !== m.id);
        if (m.op === 'plan') { for (const d of PLANS.weekend) { s.themes[d.day] = d.theme; for (const [time, t] of d.items) s.sched.push({ id: rid(), day: d.day, time, t, where: '' }); } }
        if (m.op === 'theme') s.themes[m.day] = String(m.text || '').slice(0, 40);
        s.sched.sort((a, b) => dayIx(a.day) - dayIx(b.day) || a.time.localeCompare(b.time));
        break;
      }
      case 'logi': {
        const L = s.logi; const list = L[m.list];
        if (m.op === 'info') { L.info = { address: String(m.address || '').slice(0, 120), wifi: String(m.wifi || '').slice(0, 60), notes: String(m.notes || '').slice(0, 300) }; break; }
        if (!Array.isArray(list)) break;
        if (m.op === 'add') list.push({ id: rid(), ...clean(m.item), who: [] });
        if (m.op === 'del') L[m.list] = list.filter((x) => x.id !== m.id);
        break;
      }
      case 'bracket': this.makeBracket(m); break;
      case 'bwin': this.bracketWin(m, true, m.pid); break;
      case 'bracketDel': s.brackets = s.brackets.filter((b) => b.id !== m.id); break;
      case 'finale': this.startFinale(); break;
      case 'next': if (s.now.kind === 'finale') { if (!s.now.reveal) this.revealFinale(); else this.nextFinale(); } break;
      case 'awards': s.awards = this.computeAwards(); s.now = { kind: 'awards', list: s.awards, at: Date.now() }; break;
      case 'mission': break;
      case 'guestAdd': for (const nm of (m.names || []).map((x) => String(x).trim().slice(0, 24)).filter(Boolean)) { if (!Object.values(s.guests).some((g) => g.name.toLowerCase() === nm.toLowerCase())) s.guests['g-' + rid()] = { name: nm, rsvp: 'invited', at: Date.now() }; } break;
      case 'guestDel': delete s.guests[m.gid]; break;
      case 'checkin': { const g = s.guests[m.gid]; if (g) { g.arr = g.arr ? 0 : Date.now(); if (g.arr) this.feed(`👋🏾 ${g.name} is here!`); } break; }
      case 'start': s.start = Number(m.ts) || 0; if (s.start) { s.invite = s.invite || {}; s.invite.when = new Date(s.start - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16); } break;
      case 'sip': s.sip.on = !!m.on; s.sip.cap = Math.max(1, Math.min(8, Number(m.cap) || 3)); s.sip.every = Math.max(0, Math.min(180, Number(m.every) || 0)); s.sip.next = s.sip.every ? Date.now() + s.sip.every * 60000 : 0; break;
      case 'oclock': this.oclock(m.id); break;
      case 'mlt': this.startMlt(); break;
      case 'tot': this.startTot(); break;
      case 'quip': this.startQuip(); break;
      case 'mm': mmHost(this, m); break;
      case 'su': suHost(this, m); break;
      case 'uo': uoHost(this, m); break;
      case 'dr': drHost(this, m); break;
      case 'st': stHost(this, m); break;
    }
  }

  // ---------------- game results from GENERATIONS and the card tables ----------------
  result(pid, m) {
    const s = this.s, p = this.P(pid); if (!p) return;
    const k = `${pid}:${m.game}:${m.rid || ''}`;
    if (s.results[k]) return;
    s.results[k] = 1;
    if (m.won) this.award(pid, 40, 'champ', `🏆 won ${gameName(m.game)}`);
    else this.award(pid, 15, null, `played ${gameName(m.game)}`);
  }

  // ---------------- Weekend sign-ups and rides ----------------
  claim(pid, m) {
    const L = this.s.logi, list = L[m.list]; if (!Array.isArray(list) || !this.P(pid)) return;
    const x = list.find((y) => y.id === m.id); if (!x) return;
    x.who = x.who || [];
    if (x.who.includes(pid)) x.who = x.who.filter((y) => y !== pid);
    else {
      const cap = m.list === 'rides' ? Number(x.seats) || 4 : m.list === 'signups' ? Number(x.need) || 1 : 99;
      if (x.who.length >= cap) return;
      x.who.push(pid);
      if (m.list === 'signups') this.award(pid, 10, null, `signed up to bring ${x.item}`);
    }
  }

  // ---------------- Story Booth + the Family Finale ----------------
  story(pid, m) {
    const p = this.P(pid); if (!p) return;
    const text = tidy(this.s, String(m.text || '').trim().slice(0, 600)); if (text.length < 10) return;
    this.s.stories = [...(this.s.stories || []), { id: rid(), by: pid, elder: String(m.elder || 'An elder').slice(0, 30), prompt: String(m.prompt || '').slice(0, 140), text, at: Date.now() }];
    this.award(pid, 25, 'story', `🎙️ saved ${m.elder || 'an elder'}'s story`);
  }
  startFinale() {
    const s = this.s, st = (s.stories || []).filter((x) => x.text.length > 20);
    const elders = [...new Set(st.map((x) => x.elder))];
    const qs = [];
    for (const x of shuffle(st).slice(0, 8)) {
      if (elders.length < 2) break;
      const wrong = shuffle(elders.filter((e) => e !== x.elder)).slice(0, 3);
      const fill = shuffle(Object.values(s.players).map((p) => p.name).filter((n) => n !== x.elder && !wrong.includes(n)));
      while (wrong.length < 3 && fill.length) wrong.push(fill.pop());
      if (wrong.length < 3) continue;
      const ch = shuffle([x.elder, ...wrong]);
      const snip = x.text.length > 170 ? x.text.slice(0, 167).replace(/\s+\S*$/, '') + '…' : x.text;
      qs.push({ q: `Who told this story? "${snip}"`, ch, a: enc(ch.indexOf(x.elder)), ctx: x.prompt ? `They were asked: ${x.prompt}` : '' });
    }
    // not enough family stories yet: top up with GENERATIONS questions
    const pool = shuffle(this.bank.filter((x) => !x.adult && (x.choices || []).length === 4)).slice(0, Math.max(0, 6 - qs.length));
    for (const q of pool) { const order = shuffle([0, 1, 2, 3]); const correct = 'ABCD'.indexOf(q.answer); qs.push({ q: q.prompt, ch: order.map((i) => q.choices[i]), a: enc(order.indexOf(correct)), ctx: q.culturalContext || '' }); }
    s.fin = { qs, i: -1, score: {} };
    this.nextFinale();
  }
  nextFinale() {
    const s = this.s, f = s.fin; if (!f) return;
    f.i += 1;
    if (f.i >= f.qs.length) { s.now = { kind: 'finaleEnd', score: f.score }; return; }
    const q = f.qs[f.i], read = PACE_READ(q.q, q.ch);
    s.now = { kind: 'finale', id: rid(), n: f.i + 1, of: f.qs.length, q: q.q, ch: q.ch, a: q.a, ctx: q.ctx, openAt: Date.now() + read, closeAt: Date.now() + read + 20000, answers: {}, at: {} };
  }
  revealFinale() {
    const n = this.s.now, f = this.s.fin; n.reveal = true;
    const a = dec(n.a);
    const right = Object.entries(n.answers).filter(([, i]) => i === a).map(([pid]) => pid);
    for (const pid of right) { this.award(pid, 20, 'brain'); f.score[pid] = (f.score[pid] || 0) + 1; }
    n.right = right;
    this.later('finnext', 12000, () => { if (this.s.now.id === n.id) { this.nextFinale(); this.publish(); } });
  }

  // ---------------- Brackets ----------------
  makeBracket(m) {
    const ents = (m.entrants || []).map((x) => String(x).slice(0, 30)).filter(Boolean);
    if (ents.length < 2) return;
    let size = 2; while (size < ents.length) size *= 2;
    const seeds = shuffle(ents); while (seeds.length < size) seeds.push('');
    const r0 = []; for (let i = 0; i < size; i += 2) r0.push({ a: seeds[i], b: seeds[i + 1], w: '', table: i / 2 + 1 });
    const rounds = [r0]; for (let n = size / 4; n >= 1; n /= 2) rounds.push(Array.from({ length: n }, (_, i) => ({ a: '', b: '', w: '', table: i + 1 })));
    const b = { id: rid(), game: m.game || 'spades', title: String(m.title || '').slice(0, 40), rounds, champ: '', at: Date.now() };
    // byes go straight through
    r0.forEach((mt, i) => { if (!mt.b && mt.a) { mt.w = 'a'; place(b, 0, i, mt.a); } });
    this.s.brackets = [...(this.s.brackets || []), b];
    this.feed(`🏅 ${b.title || gameName(b.game)} bracket is set. Check your phone for your table!`);
  }
  bracketWin(m, isHost, pid) {
    const b = (this.s.brackets || []).find((x) => x.id === m.bid); if (!b) return;
    const mt = b.rounds[m.r] && b.rounds[m.r][m.m]; if (!mt || !mt.a || !mt.b) return;
    // players can report their own match; the host can report any
    const me = this.P(pid);
    const mine = me && [mt.a, mt.b].some((e) => e.split(/\s*&\s*|\s*\/\s*|,\s*/).map((x) => x.trim().toLowerCase()).includes(me.name.toLowerCase()));
    if (!isHost && !mine) return;
    mt.w = m.w === 'b' ? 'b' : 'a';
    const winner = mt[mt.w];
    if (m.r + 1 < b.rounds.length) place(b, m.r, m.m, winner);
    else { b.champ = winner; this.feed(`🏆 ${winner} won the ${b.title || gameName(b.game)} bracket!`); for (const [q, p] of Object.entries(this.s.players)) if (winner.toLowerCase().includes(p.name.toLowerCase())) this.award(q, 60, 'champ', 'bracket champion'); }
  }

  // ---------------- sign-in list ----------------
  arrive(pid, name) {
    const s = this.s;
    let g = s.guests[pid];
    if (!g) { const pre = Object.entries(s.guests).find(([k, x]) => k !== pid && !x.arr && x.name.toLowerCase() === String(name).toLowerCase()); if (pre) { g = pre[1]; delete s.guests[pre[0]]; } }
    g = g || { rsvp: 'walk-in', at: Date.now() };
    g.name = name; g.pid = pid; if (!g.arr) g.arr = Date.now();
    s.guests[pid] = g;
  }

  // ---------------- the party navigator: timed cues ----------------
  cueTick(now) {
    const s = this.s, d = new Date(now), today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
    let ch = false;
    for (const it of s.sched || []) {
      if (it.done) continue;
      if (!(it.day === today || it.day === 'Tonight' || (s.mode === 'party' && !DAYS.includes(it.day)))) continue;
      const [h, mi] = String(it.time).split(':').map(Number); if (isNaN(h)) continue;
      const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, mi || 0).getTime();
      if (!it.warned && now >= at - 5 * 60000 && now < at) { it.warned = 1; s.heads = { t: it.t, at, id: it.id }; this.feed(`⏰ In 5 minutes: ${it.t}`); this.notify(`⏰ In 5 minutes: ${it.t}`, 'Head back to the party.'); ch = true; }
      if (now >= at && now - at < 30 * 60000) {
        it.done = 1; ch = true;
        s.heads = { t: it.t, at, id: it.id, now: 1 };
        if (it.cue && s.now.kind === 'ambient') this.fireCue(it);
        else if (!it.cue) s.ann = [{ id: rid(), t: `Now: ${it.t}${it.where ? ' @ ' + it.where : ''}`, at: now }, ...(s.ann || [])].slice(0, 20);
      } else if (now - at >= 30 * 60000 && !it.done) { it.done = 1; ch = true; }
    }
    return ch;
  }
  fireCue(it) {
    const [kind, id] = String(it.cue).split(':');
    if (kind === 'popup') this.hostCmd({ cmd: 'popup', id });
    else if (kind === 'oclock') this.oclock(id);
    else if (['flash', 'poll', 'mlt', 'tot', 'quip', 'game', 'awards', 'finale'].includes(kind)) this.hostCmd({ cmd: kind });
    else this.s.ann = [{ id: rid(), t: `Now: ${it.t}`, at: Date.now() }, ...(this.s.ann || [])].slice(0, 20);
  }

  // ---------------- O'Clock alerts (Shot O'Clock is 21+ and capped) ----------------
  oclock(id) {
    const s = this.s, o = OCLOCK.find((x) => x.id === id); if (!o) return;
    if (o.sip && !s.sip.on) return this.oclock('toast');
    this.notify(`${o.emoji} ${o.t}!`, o.d);
    s.now = { kind: 'oclock', id: o.id, emoji: o.emoji, t: o.t, d: o.d, sip: !!o.sip, at: Date.now(), until: Date.now() + 75000, res: {}, key: rid() };
    this.feed(`${o.emoji} ${o.t}!`);
    if (o.sip) {
      s.sip.rounds = (s.sip.rounds || 0) + 1;
      // every second round, a water round follows ten minutes later
      if (s.sip.rounds % 2 === 0) this.later('water', 10 * 60000, () => { if (this.s.now.kind === 'ambient') { this.oclock('water'); this.publish(); } });
    }
  }
  ocAnswer(pid, ans) {
    const s = this.s, n = s.now, p = this.P(pid);
    if (n.kind !== 'oclock' || !p || n.res[pid]) return;
    let a = ['drank', 'water', 'pass', 'in'].includes(ans) ? ans : 'in';
    if (n.sip && a === 'drank') {
      const ok = p.drink === 'yes' && (s.sip.n[pid] || 0) < s.sip.cap;
      if (!ok) a = 'water';
      else s.sip.n[pid] = (s.sip.n[pid] || 0) + 1;
    }
    n.res[pid] = a;
    if (a !== 'pass') this.award(pid, 5, null); // same points for water as for a shot
  }

  // ---------------- party games ----------------
  deckPick(kind, deck) {
    const s = this.s, used = s.used[kind] || [];
    let free = deck.map((_, i) => i).filter((i) => !used.includes(i));
    if (!free.length) { s.used[kind] = []; free = deck.map((_, i) => i); }
    const i = pick(free); s.used[kind] = [...(s.used[kind] || []), i].slice(-deck.length + 1);
    return deck[i];
  }
  startMlt() {
    if (Object.keys(this.s.players).length < 3) { this.feed('Most Likely To needs at least 3 people'); return; }
    const q = this.deckPick('mlt', MOST_LIKELY);
    this.s.now = { kind: 'mlt', id: rid(), q: `Who's most likely to ${q}?`, votes: {}, until: Date.now() + 75000 * slowX(this.s) };
  }
  revealMlt() {
    const n = this.s.now; n.reveal = true;
    const c = {}; for (const t of Object.values(n.votes)) c[t] = (c[t] || 0) + 1;
    const max = Math.max(0, ...Object.values(c));
    n.top = Object.keys(c).filter((k) => c[k] === max && max > 0);
    n.counts = c;
    for (const [v, t] of Object.entries(n.votes)) if (n.top.includes(t)) this.award(v, 10, 'games');
    for (const t of n.top) this.award(t, 5, null);
    if (n.top.length) this.feed(`🫵🏾 The room says ${n.top.map((t) => this.name(t)).join(' & ')} is most likely to ${n.q.replace(/^Who's most likely to /, '').replace(/\?$/, '')}`);
    this.later('mltend', 12000, () => { if (this.s.now.id === n.id) { this.closeNow(); this.publish(); } });
  }
  startTot() {
    const qs = []; for (let k = 0; k < 5; k++) qs.push(this.deckPick('tot', THIS_OR_THAT));
    this.s.now = { kind: 'tot', id: rid(), qs, i: 0, votes: {}, res: [], until: Date.now() + 22000 * slowX(this.s) };
  }
  stepTot() {
    const n = this.s.now;
    if (n.between) {
      n.between = false; n.i += 1; n.votes = {};
      if (n.i >= n.qs.length) { n.done = true; n.until = Date.now() + 9000; n.between = true; n.i = n.qs.length; return; }
      n.until = Date.now() + 20000 * slowX(this.s); return;
    }
    if (n.done) { this.closeNow(); return; }
    const a = Object.values(n.votes).filter((v) => v === 0).length, b = Object.values(n.votes).filter((v) => v === 1).length;
    const win = a === b ? -1 : a > b ? 0 : 1;
    n.res = [...n.res, [a, b]];
    if (win >= 0) for (const [pid, v] of Object.entries(n.votes)) if (v === win) this.award(pid, 5, 'games');
    n.between = true; n.until = Date.now() + 6000;
  }
  startQuip() {
    if (Object.keys(this.s.players).length < 3) { this.feed('Answer Off needs at least 3 people'); return; }
    const q = this.deckPick('quip', ANSWER_OFF);
    this.s.now = { kind: 'quip', id: rid(), q, stage: 'write', answers: {}, votes: {}, list: [], until: Date.now() + 120000 * slowX(this.s) };
  }
  quipInput(pid, m) {
    const n = this.s.now; if (n.kind !== 'quip' || !this.P(pid)) return;
    if (n.stage === 'write' && m.text) n.answers[pid] = tidy(this.s, String(m.text).trim().slice(0, 90));
    if (n.stage === 'vote' && typeof m.vote === 'number' && n.list[m.vote] && n.list[m.vote].by !== pid) n.votes[pid] = m.vote;
  }
  stepQuip() {
    const n = this.s.now;
    if (n.stage === 'write') {
      n.list = shuffle(Object.entries(n.answers).filter(([, t]) => t).map(([by, t]) => ({ by, t })));
      if (n.list.length < 2) { this.feed('Not enough answers for Answer Off. Next time!'); this.closeNow(); return; }
      n.stage = 'vote'; n.until = Date.now() + 70000 * slowX(this.s); return;
    }
    if (n.stage === 'vote') {
      const c = n.list.map((_, i) => Object.values(n.votes).filter((v) => v === i).length);
      n.list.forEach((x, i) => { x.v = c[i]; if (c[i]) this.award(x.by, 10 * c[i], 'games'); });
      const max = Math.max(...c); const w = n.list.filter((x) => x.v === max && max > 0);
      for (const x of w) this.award(x.by, 20, 'games', `😂 won Answer Off: "${x.t}"`);
      n.stage = 'reveal'; n.until = Date.now() + 18000; return;
    }
    this.closeNow();
  }

  computeAwards() {
    const ps = Object.entries(this.s.players || {});
    const out = [];
    const used = new Set();
    for (const a of AWARDS) {
      const score = (p) => (a.id === 'mvp' ? p.pts || 0 : a.id === 'social' ? Object.keys(p.done || {}).length : (p.st || {})[{ lens: 'photos', spy: 'spy', brain: 'brain', story: 'story', judge: 'judge', champ: 'champ', setup: 'setup', killer: 'kill', detective: 'det', reader: 'read', island: 'island', hottake: 'hot', artist: 'artist', games: 'games' }[a.id]] || 0);
      const best = ps.filter(([q]) => a.id === 'mvp' || !used.has(q)).map(([q, p]) => [q, score(p)]).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1])[0];
      if (!best) continue;
      if (a.id !== 'mvp') used.add(best[0]);
      out.push({ id: a.id, emoji: a.emoji, t: a.t, why: a.why, pid: best[0], name: this.name(best[0]), n: best[1] });
    }
    if (this.s.branches.length) {
      const cup = cupStandings(this.s);
      if (cup[0] && cup[0].pts) out.unshift({ id: 'cup', emoji: '🏆', t: 'Family Cup', why: 'the most points as a team', name: cup[0].name, n: cup[0].pts });
    }
    return out;
  }
}

function place(b, r, m, who) {
  const nxt = b.rounds[r + 1][Math.floor(m / 2)];
  if (m % 2 === 0) nxt.a = who; else nxt.b = who;
}
function clean(o) { const out = {}; for (const [k, v] of Object.entries(o || {})) out[k] = String(v).slice(0, 80); return out; }
export const DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon'];
export const dayIx = (d) => { const i = DAYS.indexOf(d); return i < 0 ? 9 : i; };
export const gameName = (g) => ({ generations: 'GENERATIONS', spades: 'Spades', bidwhist: 'Bid Whist', dominoes: 'Dominoes', cookoutcards: 'Cookout', quickplay: 'Quick Play' })[g] || 'a game';
export function cupStandings(s) {
  return (s.branches || []).map((name, i) => ({ name, i, pts: Object.values(s.players || {}).filter((p) => p.branch === i).reduce((n, p) => n + (p.pts || 0), 0), n: Object.values(s.players || {}).filter((p) => p.branch === i).length })).sort((a, b) => b.pts - a.pts);
}
export const leaderboard = (s) => Object.entries(s.players || {}).map(([pid, p]) => ({ pid, ...p })).sort((a, b) => (b.pts || 0) - (a.pts || 0));

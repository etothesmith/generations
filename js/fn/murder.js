import { slowX } from './rules.js';
// THE FUNCTION: "Who Did It?" A secret killer is loose at the party.
// Runs inside the event brain (host device). Phones only ever send small inputs.
//
// How it plays:
//  - The host picks the options and starts it. 1 or 2 guests are secretly the Killer.
//  - Killers "kill" in real life: a secret mission (get your target to do something)
//    or a wink, or both. They tap it in on their phone.
//  - The victim finds out a few minutes LATER (random delay), so nobody can work out
//    who did it from who they were just talking to.
//  - Every body found unlocks a clue on the TV. Living guests get one accusation.
//    Right: the killer is caught. Wrong: you "die of embarrassment".
//  - Dead guests are ghosts: they can't talk about it, but they can vote on who they suspect.
//
// Points are only handed out at the end, so the leaderboard never gives a killer away.

export const WEAPONS = [
  { e: '☕', w: 'the Poisoned Cup', v: 'holding their drink', t: 'Get {t} to hold your drink for you' },
  { e: '📸', w: 'the Fatal Selfie', v: 'taking a selfie with them', t: 'Get {t} to take a selfie with you' },
  { e: '🤝🏾', w: 'the Deadly Handshake', v: 'shaking their hand', t: 'Get {t} to shake your hand' },
  { e: '🍽️', w: 'the Last Plate', v: 'tasting something off their plate', t: 'Get {t} to taste something off your plate' },
  { e: '🎵', w: 'the Swan Song', v: 'singing a line of a song with them', t: 'Get {t} to sing a line of a song with you' },
  { e: '🖐🏾', w: 'the High Five of Doom', v: 'giving them a high five', t: 'Get {t} to give you a high five' },
  { e: '📱', w: 'the Cursed Phone', v: 'holding their phone', t: 'Get {t} to hold your phone for a second' },
  { e: '🗣️', w: 'Say My Name', v: 'saying their name out loud', t: 'Get {t} to say your name out loud' },
  { e: '😂', w: 'the Killer Joke', v: 'laughing at their joke', t: 'Get {t} to laugh at a joke you tell' },
  { e: '💃🏾', w: 'the Dance of Death', v: 'dancing with them', t: 'Get {t} to dance with you, even for a few seconds' },
  { e: '🍰', w: 'Just Desserts', v: 'telling them your favorite dessert', t: 'Get {t} to tell you their favorite dessert' },
  { e: '🧢', w: 'the Flattery Trap', v: 'complimenting what they had on', t: 'Get {t} to compliment something you\'re wearing' },
  { e: '🕰️', w: 'Time\'s Up', v: 'telling them what time it is', t: 'Get {t} to tell you what time it is' },
  { e: '👂🏾', w: 'the Last Whisper', v: 'leaning in for a whisper', t: 'Get {t} to lean in so you can whisper something' },
  { e: '🖼️', w: 'the Picture Frame', v: 'showing them a photo on your phone', t: 'Get {t} to show you a photo on their phone' },
  { e: '🥂', w: 'the Final Toast', v: 'clinking glasses with them', t: 'Get {t} to clink glasses or cups with you' },
  { e: '🫂', w: 'the Bear Hug', v: 'giving them a hug', t: 'Get {t} to give you a hug' },
  { e: '🙏🏾', w: 'the Benediction', v: 'saying "amen" or "bless you"', t: 'Get {t} to say "amen" or "bless you"' },
  { e: '🧾', w: 'the Hand-Off', v: 'handing them something', t: 'Get {t} to hand you something' },
  { e: '🎂', w: 'the Birthday Trap', v: 'telling them your birthday', t: 'Get {t} to tell you their birthday' },
  { e: '🚗', w: 'the Getaway Car', v: 'telling them what you drive', t: 'Get {t} to tell you what kind of car they drive' },
  { e: '🎤', w: 'the Mic Drop', v: 'naming your favorite song', t: 'Get {t} to name their favorite song right now' },
];

// The host's choices. Defaults are first.
export const MM_STYLES = [['mission', '🎯 Secret missions', 'Killers get a target and a sneaky thing to get them to do'], ['wink', '😉 Winks', 'Killers wink at somebody, then tap who'], ['both', '🔀 Both', 'Killers pick either one, every time']];
export const MM_LENGTHS = [[30, '⏱️ 30 min round'], [20, '⚡ 20 min'], [45, '🕰️ 45 min'], [0, '🌙 All night']];
export const MM_KILLERS = [[0, 'Auto (2 if 10+ people)'], [1, '1 killer'], [2, '2 killers']];
export const MM_ACC = [[1, '1 accusation each'], [2, '2 accusations each']];
export const MM_DELAYS = [['getaway', '🏃🏾 15-second getaway', 'Everybody gets the alert 15 seconds after a kill, just long enough for the killer to walk away'], ['mystery', '🕵🏾 Slow burn', 'The body is found 1 to 8 minutes later, so nobody can work out who was just with them']];
export const MM_PROOF = [['honor', '🤝 Honor system', 'Killers just tap it in on their phone'], ['gps', '📍 Close by (GPS)', 'A kill only counts if the two phones are close together. Works best outside or in a big space; indoors GPS is rough, so it allows about 25 to 80 meters'], ['photo', '📸 Photo proof', 'Killers pick the victim from a list and snap a photo of them. The photo shows up as a crime-scene clue when the body drops'], ['tap', '📳 Phone tap', 'Killers arm their phone, then tap it against the victim\'s phone: a "cheers", a selfie, "let me see that". Both phones need the game open']];
export const MM_ROLES = [['auto', '🩺🔍 Auto (Doctor + Detective at 6+)'], ['on', '🩺🔍 Always'], ['off', 'No special roles']];
export const MM_SCREEN = [['tv', '📺 TV + phones'], ['phones', '📱 Phones only (no TV)']];
export const SAVE_MS = 60000; // how long the Doctor has to bring somebody back
export const ROLE_MIN = 6;
export const MM_VOTES = [['body', '🗳️ Vote after every body'], ['off', 'No group votes']];
export const MM_MEET = [['on', '🚨 Meetings on (1 each)'], ['off', 'No meetings']];
export const VOTE_T = { talk: 30000, vote: 45000, result: 11000 };
export const MM_MIN = 4;
export const GETAWAY = 15000;

const rid = () => Math.random().toString(36).slice(2, 8);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const between = (lo, hi) => lo + Math.random() * (hi - lo);

// The killer list is in the shared state, so it's lightly scrambled (not plain player ids).
// Good enough for a party; somebody digging in browser dev tools could still find it.
export const ob = (pid) => btoa(unescape(encodeURIComponent('k' + String(pid).split('').reverse().join('')))).replace(/=+$/, '');
export const unob = (k) => { try { return decodeURIComponent(escape(atob(k))).slice(1).split('').reverse().join(''); } catch (e) { return ''; } };

export function newMM() { return { phase: 'off', opt: { style: 'mission', len: 30, killers: 0, acc: 1, delay: 'getaway', proof: 'honor', roles: 'auto', screen: 'tv', votes: 'body', meet: 'on' }, round: 0 }; }

export function normalizeMM(s) {
  const m = s.mm = s.mm || newMM();
  m.opt = { ...newMM().opt, ...(m.opt || {}) };
  for (const k of ['k', 'dead', 'pend', 'acc', 'ghost', 'chk', 'ping', 'r', 'meets', 'vk']) m[k] = m[k] || {};
  for (const k of ['clues', 'caught', 'log', 'reveal']) m[k] = toA(m[k]);
  for (const k of Object.values(m.k)) k.kills = toA(k.kills);
  m.reveal = m.reveal.map((r) => ({ ...r, kills: toA(r.kills) }));
  m.saved = toA(m.saved);
  m.roles = toA(m.roles); m.photos = toA(m.photos);
  if (m.vote) m.vote.votes = m.vote.votes || {};
  for (const r of Object.values(m.r)) r.checks = toA(r.checks);
  for (const k of Object.values(m.k)) k.used = toA(k.used);
  return m;
}
const toA = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []);

// ---------------- who's who (all derived from state, usable on any screen) ----------------
export const killerIds = (m) => Object.keys(m.k || {}).map(unob);
export const isKiller = (m, pid) => !!(m.k || {})[ob(pid)];
export const isDead = (m, pid) => !!(m.dead || {})[pid];
export const isCaught = (m, pid) => (m.caught || []).includes(pid);
export const pending = (m, pid) => Object.values(m.pend || {}).some((p) => p.v === pid);
export const players = (s) => Object.keys(s.players || {});
export const alive = (s) => players(s).filter((p) => !isDead(s.mm, p) && !isCaught(s.mm, p));
export const aliveGuests = (s) => alive(s).filter((p) => !isKiller(s.mm, p));
export const loose = (s) => killerIds(s.mm).filter((p) => !isCaught(s.mm, p) && !isDead(s.mm, p));
// Doctor and Detective, stored under scrambled keys like the killers
export const rk = (pid) => ob(String(pid) + '~r');
export const roleOf = (m, pid) => ((m.r || {})[rk(pid)] || {}).role || '';
export const roleRec = (m, pid) => (m.r || {})[rk(pid)] || null;
export const lenMs = (m) => (m.opt.len ? m.opt.len * 60000 : 0);
// short rounds move faster: a shorter wait before the body is found, and between kills
export const pace = (m) => (m.opt.len && m.opt.len <= 30 ? { lo: 60e3, hi: 180e3, cool: 120e3 } : m.opt.len ? { lo: 90e3, hi: 240e3, cool: 180e3 } : { lo: 180e3, hi: 480e3, cool: 480e3 });
export const ready = (m, pid) => { const k = (m.k || {})[ob(pid)]; return !k ? 0 : Math.max(0, (k.last || 0) + pace(m).cool - Date.now()); };

// ---------------- brain side ----------------
export function mmHost(B, c) {
  const s = B.s, m = normalizeMM(s);
  switch (c.op) {
    case 'opt': { const o = c.opt || {}; if (MM_STYLES.some((x) => x[0] === o.style)) m.opt.style = o.style; if (MM_LENGTHS.some((x) => x[0] === +o.len)) m.opt.len = +o.len; if ([0, 1, 2].includes(+o.killers)) m.opt.killers = +o.killers; if ([1, 2].includes(+o.acc)) m.opt.acc = +o.acc; if (MM_DELAYS.some((x) => x[0] === o.delay)) m.opt.delay = o.delay; if (MM_PROOF.some((x) => x[0] === o.proof)) m.opt.proof = o.proof; if (MM_ROLES.some((x) => x[0] === o.roles)) m.opt.roles = o.roles; if (MM_SCREEN.some((x) => x[0] === o.screen)) m.opt.screen = o.screen; if (MM_VOTES.some((x) => x[0] === o.votes)) m.opt.votes = o.votes; if (MM_MEET.some((x) => x[0] === o.meet)) m.opt.meet = o.meet; break; }
    case 'start': start(B); break;
    case 'end': finish(B, 'host'); break;
    case 'off': s.mm = { ...newMM(), opt: m.opt, round: m.round }; if (s.now.kind === 'mmEnd') s.now = { kind: 'ambient' }; break;
    case 'revive': if (m.dead[c.pid]) { delete m.dead[c.pid]; log(m, `🩹 The host brought ${B.name(c.pid)} back to life`); } break;
  }
}

function start(B) {
  const s = B.s, m = normalizeMM(s), ps = players(s);
  if (ps.length < MM_MIN) { B.feed(`🔪 Who Did It? needs at least ${MM_MIN} people. ${ps.length} here so far.`); return; }
  const want = m.opt.killers || (ps.length >= 10 ? 2 : 1);
  const ks = shuffle(ps).slice(0, Math.min(want, Math.floor(ps.length / 3) || 1));
  const opt = m.opt, round = (m.round || 0) + 1;
  s.mm = { phase: 'live', opt, round, start: Date.now(), end: opt.len ? Date.now() + opt.len * 60000 : 0, k: {}, dead: {}, pend: {}, acc: {}, ghost: {}, chk: {}, ping: {}, r: {}, saved: [], saveFx: null, meets: {}, vk: {}, vote: null, lastVote: null, lastVoteAt: 0, clues: [], caught: [], log: [], reveal: [], body: null, accNow: null, winner: '', deck: [] };
  const M = s.mm;
  for (const k of ks) M.k[ob(k)] = { kills: [], last: Date.now() - pace(M).cool + 60000, swaps: 0, used: [] };
  const rest = shuffle(ps.filter((p) => !ks.includes(p)));
  if (opt.roles === 'on' ? rest.length >= 3 : opt.roles === 'auto' && ps.length >= ROLE_MIN) {
    M.r[rk(rest[0])] = { role: 'doc', save: 1, self: 1 };
    M.r[rk(rest[1])] = { role: 'det', avail: 0, checks: [] };
  }
  for (const k of ks) newTarget(s, k);
  M.deck = buildClues(s, ks);
  log(M, `🔪 Round ${round}: there ${ks.length > 1 ? `are ${ks.length} killers` : 'is a killer'} at the function${Object.keys(M.r).length ? ', plus a 🩺 Doctor and a 🔍 Detective' : ''}. Watch your back.`);
  B.feed('🔪 WHO DID IT? just started. Check your phone (and keep it to yourself).');
  if (s.now.kind === 'mmEnd') s.now = { kind: 'ambient' };
}

function newTarget(s, kpid) {
  const m = s.mm, k = m.k[ob(kpid)]; if (!k) return;
  const pool = aliveGuests(s).filter((p) => !pending(m, p) && p !== k.target);
  const pool2 = pool.length ? pool : aliveGuests(s).filter((p) => !pending(m, p));
  if (!pool2.length) { k.target = ''; return; }
  k.target = pick(pool2);
  let i = Math.floor(Math.random() * WEAPONS.length);
  for (let n = 0; n < WEAPONS.length && (k.used || []).includes(i); n++) i = (i + 1) % WEAPONS.length;
  k.w = i; k.used = [...(k.used || []), i].slice(-12);
}

export function mmInput(B, pid, msg) {
  const s = B.s, m = normalizeMM(s);
  if (m.phase !== 'live' || !B.P(pid)) return;
  if (msg.type === 'mmKill') kill(B, pid, msg);
  if (msg.type === 'mmArm') arm(B, pid, msg);
  if (msg.type === 'mmBump') bump2(B, pid);
  if (msg.type === 'mmLoc') locReply(B, pid, msg);
  if (msg.type === 'mmSave') save(B, pid, msg.who);
  if (msg.type === 'mmCheck') investigate(B, pid, msg.who);
  if (msg.type === 'mmMeet') meet(B, pid);
  if (msg.type === 'mmVote') castVote(B, pid, msg.who);
  if (msg.type === 'mmSwap') { const k = m.k[ob(pid)]; if (k && (k.swaps || 0) < 3 && !isDead(m, pid)) { k.swaps = (k.swaps || 0) + 1; newTarget(s, pid); } }
  if (msg.type === 'mmAcc') accuse(B, pid, msg.who);
  if (msg.type === 'mmGhost') { if (isDead(m, pid) && s.players[msg.who] && msg.who !== pid) m.ghost[pid] = msg.who; }
}

function kill(B, pid, msg) {
  const s = B.s, m = s.mm, k = m.k[ob(pid)];
  if (!k || isCaught(m, pid) || isDead(m, pid) || ready(m, pid) > 0) return;
  if (voting(m)) { note(k, '🤫 Not during a vote. Wait it out.'); return; }
  if (m.opt.proof === 'tap') return arm(B, pid, msg);
  const r = victim(s, pid, msg.how, msg.who); if (!r) return;
  if (m.opt.proof === 'photo') {
    const ph = String(msg.photo || '').replace(/[^\w-]/g, '').slice(0, 24);
    if (!ph) { note(k, '📸 This round needs a photo of your victim. Snap one, then tap it in.'); return; }
    r.how = { ...r.how, photo: ph };
  }
  if (m.opt.proof === 'gps') {
    if (Object.values(m.chk).some((c) => c.k === ob(pid))) return;
    const L = cleanLoc(msg.loc);
    if (!L) { note(k, '📍 Your phone didn\'t share its location. Allow location for this site, then try again.'); return; }
    const id = rid();
    m.chk[id] = { k: ob(pid), v: r.v, how: r.how, loc: L, until: Date.now() + 9000 };
    // ask the victim's phone where it is, plus two others so nobody can tell from the data who's being checked
    m.ping = { ...m.ping, [r.v]: id };
    for (const d of shuffle(alive(s).filter((p) => p !== r.v && p !== pid)).slice(0, 2)) m.ping[d] = rid();
    note(k, '📍 Checking you\'re close enough…');
    return;
  }
  commit(B, pid, r.v, r.how);
}
// who a kill lands on, or null if it isn't allowed
function victim(s, pid, how, who) {
  const m = s.mm, k = m.k[ob(pid)]; let v, h;
  if (how === 'wink' && m.opt.style !== 'mission') { v = who; h = { e: '😉', w: 'a wink', t: 'Somebody winked at you. 😉' }; }
  else if (how === 'mission' && m.opt.style !== 'wink') { v = k.target; const W = WEAPONS[k.w] || WEAPONS[0]; h = { e: W.e, w: W.w, t: `Somebody got you with ${W.w} ${W.e}. Think back: who had you ${W.v}?` }; }
  if (how === 'pick' && m.opt.proof === 'photo' && m.opt.style !== 'mission') { v = who; h = { e: '📸', w: 'the Last Picture', t: 'Somebody got you, and they took a picture to prove it. 📸 Who had a camera on you?' }; }
  if (!v || v === pid || !s.players[v] || isKiller(m, v) || isDead(m, v) || pending(m, v)) return null;
  return { v, how: h };
}
function commit(B, pid, v, how) {
  const s = B.s, m = s.mm, k = m.k[ob(pid)], P = pace(m);
  const rev = Date.now() + (m.opt.delay === 'mystery' ? between(P.lo, P.hi) : GETAWAY);
  m.pend[rid()] = { k: ob(pid), v, how, at: Date.now(), rev };
  k.last = Date.now(); k.arm = null;
  k.kills = [...(k.kills || []), v];
  k.flee = m.opt.delay === 'mystery' ? 0 : rev;
  note(k, m.opt.delay === 'mystery' ? '🔪 Done. They find out in a few minutes. Act normal.' : `🏃🏾 Got 'em! Everybody finds out in 15 seconds. Walk away now.`, true);
  newTarget(s, pid);
}
const note = (k, t, ok) => { k.note = { t, at: Date.now(), ok: !!ok }; };
const cleanLoc = (l) => (l && isFinite(+l.lat) && isFinite(+l.lng) ? { lat: +l.lat, lng: +l.lng, acc: Math.min(500, Math.max(0, +l.acc || 50)) } : null);
export function meters(a, b) {
  const R = 6371000, r = (x) => (x * Math.PI) / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function locReply(B, pid, msg) {
  const s = B.s, m = s.mm;
  if (m.ping[pid] === msg.id) delete m.ping[pid];
  const c = m.chk[msg.id]; if (!c || c.v !== pid) return;
  delete m.chk[msg.id];
  const kp = unob(c.k), k = m.k[c.k]; if (!k || isDead(m, kp) || isCaught(m, kp)) return;
  const L = cleanLoc(msg.loc);
  if (!L) return finishChk(B, c); // their phone wouldn't say: give the killer the benefit of the doubt
  const d = meters(c.loc, L), lim = Math.max(25, Math.min(80, 25 + (c.loc.acc + L.acc) / 2));
  if (d <= lim) return finishChk(B, c);
  note(k, `📍 Too far away (about ${Math.round(d)} m). Get closer and try again.`);
}
function finishChk(B, c) {
  const s = B.s, kp = unob(c.k);
  if (isDead(s.mm, c.v) || pending(s.mm, c.v) || !s.players[c.v]) return;
  commit(B, kp, c.v, c.how);
}
// ---- phone tap: the killer arms, then the two phones feel the same bump at the same moment
const TAP_WINDOW = 1500, ARM_MS = 30000;
function arm(B, pid, msg) {
  const s = B.s, m = s.mm, k = m.k[ob(pid)];
  if (!k || m.opt.proof !== 'tap' || isCaught(m, pid) || isDead(m, pid) || ready(m, pid) > 0) return;
  if (voting(m)) { note(k, '🤫 Not during a vote. Wait it out.'); return; }
  const how = m.opt.style === 'wink' ? 'wink' : m.opt.style === 'mission' ? 'mission' : msg.how === 'wink' ? 'wink' : 'mission';
  k.arm = { until: Date.now() + ARM_MS, how };
  note(k, how === 'mission' ? `📳 Armed! Tap your phone against ${B.name(k.target)}'s phone.` : '📳 Armed! Tap your phone against your victim\'s phone.');
}
function bump2(B, pid) {
  const s = B.s, m = s.mm; if (m.opt.proof !== 'tap') return;
  const now = Date.now();
  B.mmBumps = [...(B.mmBumps || []).filter((b) => now - b.t < 5000), { pid, t: now }];
  B.later('mmbump', TAP_WINDOW + 100, () => { if (matchBumps(B)) B.publish(); });
}
function matchBumps(B) {
  const s = B.s, m = s.mm; if (m.phase !== 'live') return false;
  const bs = B.mmBumps || []; let ch = false;
  for (const kb of bs) {
    if (kb.used) continue;
    const k = m.k[ob(kb.pid)]; if (!k || !k.arm || kb.t > k.arm.until) continue;
    const cands = bs.filter((b) => !b.used && b.pid !== kb.pid && Math.abs(b.t - kb.t) <= TAP_WINDOW && !isKiller(m, b.pid)).sort((a, b) => Math.abs(a.t - kb.t) - Math.abs(b.t - kb.t));
    if (!cands.length) continue;
    const vb = cands[0]; kb.used = vb.used = true;
    if (k.arm.how === 'mission' && vb.pid !== k.target) { note(k, `📳 That was ${B.name(vb.pid)}, not your target. Still armed.`); ch = true; continue; }
    const r = victim(s, kb.pid, k.arm.how, vb.pid); if (!r) { note(k, '📳 That one didn\'t count. Still armed.'); ch = true; continue; }
    if (r.how && k.arm.how === 'wink') r.how = { e: '📳', w: 'the Phone Tap', t: 'Somebody tapped phones with you… 📳 Think back: whose phone touched yours?' };
    commit(B, kb.pid, r.v, r.how); ch = true;
  }
  return ch;
}

function accuse(B, pid, who) {
  const s = B.s, m = s.mm;
  if (m.accNow && !m.accNow.done) return; // one at a time, so the TV can make a moment of it
  if (voting(m)) return;
  if (isDead(m, pid) || isCaught(m, pid) || !s.players[who] || who === pid || isDead(m, who) || isCaught(m, who)) return;
  if ((m.acc[pid] || 0) >= accLimit(m, pid)) return;
  m.acc[pid] = (m.acc[pid] || 0) + 1;
  const id = rid();
  m.accNow = { id, by: pid, who, at: Date.now(), rev: Date.now() + 6500 };
  B.later('mmacc', 6600, () => { resolveAcc(B, id); B.publish(); });
}
function resolveAcc(B, id) {
  const s = B.s, m = s.mm, a = m.accNow; if (!a || a.id !== id || a.done || m.phase !== 'live') return;
  a.done = true;
  if (isKiller(m, a.who)) {
    a.ok = true; m.caught = [...m.caught, a.who];
    (m.det = m.det || {})[a.by] = (m.det[a.by] || 0) + 1;
    // anything they had in motion is cancelled: a caught killer's victims live
    for (const [pk, p] of Object.entries(m.pend)) if (p.k === ob(a.who)) delete m.pend[pk];
    log(m, `🎯 ${B.name(a.by)} caught a killer: ${B.name(a.who)}!`);
  } else {
    a.ok = false;
    m.dead[a.by] = { at: Date.now(), n: Object.keys(m.dead).length + 1, how: { e: '😳', w: 'embarrassment', t: `You accused ${B.name(a.who)} and they were innocent. You died of embarrassment.` } };
    if (isKiller(m, a.by)) { m.caught = [...m.caught, a.by]; log(m, `😳 ${B.name(a.by)} accused the wrong person… and turned out to be a KILLER!`); }
    else log(m, `😳 ${B.name(a.by)} accused ${B.name(a.who)}. Wrong! ${B.name(a.by)} died of embarrassment.`);
  }
  check(B);
}

export const accLimit = (m, pid) => m.opt.acc + (roleOf(m, pid) === 'det' ? 1 : 0);
// ---- the Doctor: one save after a kill, plus one self-save
export const canSave = (m, docPid, who) => {
  const r = roleRec(m, docPid), d = (m.dead || {})[who];
  if (!r || r.role !== 'doc' || !d || d.how && (d.how.w === 'embarrassment' || d.how.w === 'the vote') || Date.now() - d.at > SAVE_MS || m.phase !== 'live') return false;
  if (who === docPid) return r.self > 0;
  return r.save > 0 && !isDead(m, docPid) && !isCaught(m, docPid);
};
function save(B, pid, who) {
  const s = B.s, m = s.mm; if (!canSave(m, pid, who)) return;
  const r = roleRec(m, pid), d = m.dead[who];
  if (who === pid) r.self -= 1; else r.save -= 1;
  delete m.dead[who]; delete m.ghost[who];
  m.saved = [...m.saved, who];
  m.saveFx = { pid: who, at: Date.now(), self: who === pid };
  // the kill doesn't count, and the killer can try again sooner
  if (d.k && m.k[d.k]) { const k = m.k[d.k]; k.kills = (k.kills || []).filter((v) => v !== who); note(k, `😤 ${B.name(who)} was saved by the Doctor!`); }
  (m.st = m.st || {})[pid] = ((m.st || {})[pid] || 0) + 1;
  log(m, who === pid ? '🩺 The Doctor patched themselves up and walked it off!' : `🩺 The Doctor saved ${B.name(who)}! Back from the dead.`);
  B.feed(`🩺 ${B.name(who)} was saved by the Doctor!`);
  B.notify('🩺 Saved by the Doctor!', `${B.name(who)} is back from the dead.`);
}
// ---- the Detective: one check per body found, and the killer feels the heat
function investigate(B, pid, who) {
  const s = B.s, m = s.mm, r = roleRec(m, pid);
  if (!r || r.role !== 'det' || isDead(m, pid) || isCaught(m, pid) || (r.avail || 0) < 1) return;
  if (!s.players[who] || who === pid || isDead(m, who) || isCaught(m, who) || (r.checks || []).some((c) => c.who === who)) return;
  const bad = isKiller(m, who);
  r.avail -= 1; r.checks = [...(r.checks || []), { who, bad, at: Date.now() }];
  if (bad) note(m.k[ob(who)], '👀 Somebody has been asking questions about you…');
}
// ---- group votes: after a body (if on) or when somebody calls a meeting. Everybody alive votes, or passes.
export const voting = (m) => !!(m.vote && m.vote.stage !== 'result');
export const meetLeft = (m, pid) => (m.opt.meet === 'on' ? 1 - ((m.meets || {})[pid] || 0) : 0);
function startVote(B, kind, by) {
  const s = B.s, m = s.mm;
  m.vote = { id: rid(), kind, by, stage: 'talk', at: Date.now(), until: Date.now() + VOTE_T.talk * slowX(s), votes: {} };
  if (kind === 'meet') { log(m, `🚨 ${B.name(by)} called a meeting!`); B.feed(`🚨 ${B.name(by)} saw something suspicious. Meeting!`); B.notify('🚨 Meeting!', `${B.name(by)} saw something suspicious. Come vote.`); }
}
function meet(B, pid) {
  const s = B.s, m = s.mm;
  if (meetLeft(m, pid) < 1 || isDead(m, pid) || isCaught(m, pid) || voting(m) || Date.now() - (m.lastVoteAt || 0) < 60000) return;
  m.meets[pid] = (m.meets[pid] || 0) + 1;
  startVote(B, 'meet', pid);
}
function castVote(B, pid, who) {
  const s = B.s, m = s.mm, v = m.vote;
  if (!v || v.stage === 'result' || isDead(m, pid) || isCaught(m, pid)) return;
  if (who !== 'skip' && (!s.players[who] || who === pid || isDead(m, who) || isCaught(m, who))) return;
  v.votes[pid] = who;
}
function voteTick(B) {
  const s = B.s, m = s.mm, v = m.vote; if (!v) return false;
  const now = Date.now();
  if (v.stage === 'talk' && now > v.until) { v.stage = 'vote'; v.until = now + VOTE_T.vote * slowX(s); return true; }
  if (v.stage === 'vote') {
    const voters = alive(s), all = voters.length && voters.every((p) => v.votes[p] !== undefined);
    if (now > v.until || all) { resolveVote(B); return true; }
  }
  if (v.stage === 'result' && now > v.until) { m.lastVote = { ...v.res, id: v.id }; m.vote = null; check(B); return true; }
  return false;
}
function resolveVote(B) {
  const s = B.s, m = s.mm, v = m.vote, tally = {};
  let skip = 0;
  for (const [p, w] of Object.entries(v.votes)) { if (isDead(m, p) || isCaught(m, p)) continue; if (w === 'skip') skip++; else tally[w] = (tally[w] || 0) + 1; }
  const rows = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  const top = rows[0], tie = rows[1] && top && rows[1][1] === top[1];
  const out = top && !tie && top[1] > skip && top[1] >= Math.min(2, alive(s).length - 1) ? top[0] : '';
  const res = { out, bad: false, tally, skip, why: !rows.length ? 'pass' : tie ? 'tie' : !out ? 'pass' : '' };
  if (out) {
    if (isKiller(m, out)) {
      res.bad = true; m.caught = [...m.caught, out];
      for (const [pk, p] of Object.entries(m.pend)) if (p.k === ob(out)) delete m.pend[pk];
      for (const [p, w] of Object.entries(v.votes)) if (w === out) m.vk[p] = (m.vk[p] || 0) + 1;
      log(m, `🗳️ The room voted out ${B.name(out)}… a KILLER!`);
    } else {
      m.dead[out] = { at: Date.now(), n: Object.keys(m.dead).length + 1, how: { e: '🗳️', w: 'the vote', t: 'The room voted you out. You were innocent.' } };
      log(m, `🗳️ The room voted out ${B.name(out)}. They were innocent.`);
    }
  } else log(m, res.why === 'tie' ? '🗳️ A tie. Nobody was voted out.' : '🗳️ The room passed. Nobody was voted out.');
  v.stage = 'result'; v.res = res; v.until = Date.now() + VOTE_T.result; m.lastVoteAt = Date.now();
}
export function mmTick(B) {
  const s = B.s, m = s.mm; if (!m || m.phase !== 'live') return false;
  const now = Date.now(); let ch = false;
  for (const [pk, p] of Object.entries(m.pend || {})) {
    if (now < p.rev) continue;
    delete m.pend[pk];
    if (isDead(m, p.v) || !s.players[p.v]) continue;
    m.dead[p.v] = { at: now, n: Object.keys(m.dead).length + 1, how: p.how, k: p.k };
    m.body = { pid: p.v, at: now, clue: '', photo: (p.how && p.how.photo) || '' };
    if (p.how && p.how.photo) m.dead[p.v].photo = p.how.photo;
    const clue = (m.deck || []).shift();
    if (clue) { m.clues = [...m.clues, clue]; m.body.clue = clue; }
    for (const r of Object.values(m.r || {})) if (r.role === 'det') r.avail = Math.min(2, (r.avail || 0) + 1);
    log(m, `💀 A body has been found: ${B.name(p.v)}${p.how && p.how.w ? ` (${p.how.w})` : ''}`);
    B.feed(`💀 ${B.name(p.v)} has been found dead. Who did it?`);
    B.notify("💀 You've been killed", (p.how && p.how.t) || 'Open the app to see how. Dead don\'t talk!', [p.v]);
    B.notify(`💀 ${B.name(p.v)} has been killed`, `${p.how && p.how.w ? `Cause of death: ${p.how.w}. ` : ''}A new clue just dropped. Who did it?`, players(s).filter((x) => x !== p.v));
    if (m.opt.votes === 'body' && !voting(m)) startVote(B, 'body', p.v);
    ch = true;
  }
  if (voteTick(B)) ch = true;
  // GPS checks the victim's phone never answered: let the kill stand
  for (const [id, c] of Object.entries(m.chk || {})) if (now > c.until) { delete m.chk[id]; finishChk(B, c); ch = true; }
  for (const [p, id] of Object.entries(m.ping || {})) if (!Object.keys(m.chk).includes(id) && Math.random() < 0.5) { delete m.ping[p]; ch = true; }
  for (const k of Object.values(m.k || {})) if (k.arm && now > k.arm.until) { k.arm = null; note(k, '📳 No tap felt in time. Both phones need the game open. Arm it and try again.'); ch = true; }
  // a killer whose target died or left gets a new one
  for (const [kk, k] of Object.entries(m.k || {})) if (!k.target || isDead(m, k.target) || !s.players[k.target]) { newTarget(s, unob(kk)); ch = true; }
  if (m.end && now > m.end) { finish(B, 'time'); return true; }
  check(B);
  return ch || m.phase !== 'live';
}

function check(B) {
  const s = B.s, m = s.mm; if (m.phase !== 'live') return;
  if (m.vote) return; // let the vote play out (and its result show) first
  if (!loose(s).length) return finish(B, 'caught');
  const pend = Object.keys(m.pend || {}).length;
  // the Doctor may still bring somebody back: wait until that window closes
  const docWindow = Object.keys(m.dead || {}).some((v) => Object.keys(m.r || {}).some((rkey) => { const r = m.r[rkey]; return r.role === 'doc' && Date.now() - m.dead[v].at < SAVE_MS && ((r.save > 0) || r.self > 0); }));
  if (aliveGuests(s).length <= loose(s).length && !pend && !docWindow) finish(B, 'killers');
}

function finish(B, why) {
  const s = B.s, m = s.mm; if (m.phase !== 'live') return;
  m.phase = 'over'; m.why = why; m.pend = {};
  m.winner = !loose(s).length ? 'guests' : 'killers';
  const ks = killerIds(m);
  m.reveal = ks.map((k) => ({ pid: k, kills: (m.k[ob(k)].kills || []).filter((v) => m.dead[v] && m.dead[v].k === ob(k)), caught: isCaught(m, k) }));
  m.roles = players(s).filter((p) => roleOf(m, p)).map((p) => ({ pid: p, role: roleOf(m, p), saves: (m.st || {})[p] || 0, hits: ((roleRec(m, p) || {}).checks || []).filter((c) => c.bad).length }));
  for (const r of m.roles) { if (r.saves) B.award(r.pid, 50 * r.saves, null, '🩺 saved a life'); if (r.hits) B.award(r.pid, 20 * r.hits, null, '🔍 sniffed out a killer'); }
  // points, all at once now that it's safe
  for (const r of m.reveal) { B.award(r.pid, 30 * r.kills.length, null); for (let i = 0; i < r.kills.length; i++) bump(B, r.pid, 'kill'); if (m.winner === 'killers') B.award(r.pid, 100, null, `🔪 got away with it in Who Did It?`); }
  for (const [d, n] of Object.entries(m.det || {})) { B.award(d, 100 * n, null, '🎯 caught a killer'); for (let i = 0; i < n; i++) bump(B, d, 'det'); }
  if (m.winner === 'guests') for (const p of aliveGuests(s)) B.award(p, 25, null);
  for (const [p, n] of Object.entries(m.vk || {})) B.award(p, 15 * n, null, '🗳️ voted out a killer');
  m.vote = null;
  m.photos = Object.entries(m.dead || {}).filter(([, d]) => d.photo).map(([p, d]) => ({ pid: p, photo: d.photo }));
  log(m, m.winner === 'guests' ? '🎉 The guests win! Every killer was caught.' : `🔪 The killer${ks.length > 1 ? 's' : ''} got away with it.`);
  s.now = { kind: 'mmEnd', at: Date.now(), round: m.round };
}
function bump(B, pid, stat) { const p = B.P(pid); if (p) { p.st = p.st || {}; p.st[stat] = (p.st[stat] || 0) + 1; } }
function log(m, t) { m.log = [{ t, at: Date.now() }, ...(m.log || [])].slice(0, 20); }

// ---------------- clues ----------------
// Each clue is true about a killer and false about a fair share of everybody else.
// Avatar clues work because the TV shows the whole lineup with everybody's avatar.
const COLORS = { '#C8102E': 'red', '#F2B632': 'gold', '#1E9E5A': 'green', '#12A4A4': 'teal', '#5B3FA0': 'purple', '#1A1B3A': 'navy', '#FFF6E5': 'cream', '#E2711D': 'orange' };
const OUTFITS = { tee: 'a T-shirt', hoodie: 'a hoodie', blazer: 'a blazer', jersey: 'a jersey', church: 'church clothes' };
const ACCS = { none: 'no accessories', glasses: 'glasses', shades: 'shades', hoops: 'hoop earrings', headwrap: 'a headwrap', cap: 'a cap', chain: 'a chain', 'church-hat': 'a church hat' };
const HAIR = { fade: 'a fade', afro: 'an afro', puffs: 'puffs', locs: 'locs', braids: 'braids', twists: 'twists', waves: 'waves', bald: 'a bald head', 'silver-fro': 'a silver fro', bob: 'a bob' };
function buildClues(s, ks) {
  const ps = players(s), P = s.players, one = ks.length > 1 ? 'One of the killers' : 'The killer';
  const joinedSorted = ps.slice().sort((a, b) => (P[a].joined || 0) - (P[b].joined || 0));
  const early = new Set(joinedSorted.slice(0, Math.ceil(ps.length / 2)));
  const facts = [
    (p) => (P[p].branch !== undefined && s.branches[P[p].branch] ? `${one} is with ${s.branches[P[p].branch]}.` : null),
    (p) => (/^[a-m]/i.test(P[p].name) ? `${one}'s name starts with a letter from A to M.` : `${one}'s name starts with a letter from N to Z.`),
    (p) => { const n = P[p].name.replace(/[^a-z]/gi, '').length; return n <= 4 ? `${one} has a short name (4 letters or less).` : n <= 6 ? `${one}'s name has 5 or 6 letters.` : `${one} has a long name (7+ letters).`; },
    (p) => (early.has(p) ? `${one} checked in early (first half of the guest list).` : `${one} checked in late (second half of the guest list).`),
    (p) => (P[p].av && OUTFITS[P[p].av.outfit] ? `${one}'s avatar is wearing ${OUTFITS[P[p].av.outfit]}.` : null),
    (p) => (P[p].av && COLORS[P[p].av.outfitColor] ? `${one}'s avatar is dressed in ${COLORS[P[p].av.outfitColor]}.` : null),
    (p) => (P[p].av && ACCS[P[p].av.accessory || 'none'] ? `${one}'s avatar has ${ACCS[P[p].av.accessory || 'none']}.` : null),
    (p) => (P[p].av && HAIR[P[p].av.hair] ? `${one}'s avatar has ${HAIR[P[p].av.hair]}.` : null),
  ];
  const out = [];
  for (const k of ks) {
    const mine = [];
    for (const f of facts) {
      const t = f(k); if (!t) continue;
      // how many people does it fit? skip clues that point at nobody else (too easy) or everybody (useless)
      const fits = ps.filter((p) => f(p) === t).length;
      if (fits <= 1 || fits >= ps.length) continue;
      mine.push({ t, fits });
    }
    // vague clues first, sharper ones later in the night
    mine.sort((a, b) => b.fits - a.fits);
    out.push(mine.map((x) => x.t));
  }
  // innocent alibis fill the gaps: "X is NOT the killer"
  const innocents = shuffle(ps.filter((p) => !ks.includes(p)));
  const deck = [];
  for (let i = 0; i < 8; i++) { for (const l of out) if (l[i]) deck.push(l[i]); if (innocents[i]) deck.push(`🧾 Alibi: ${P[innocents[i]].name} is NOT a killer.`); }
  return [...new Set(deck)].slice(0, 14);
}

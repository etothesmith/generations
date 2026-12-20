import { VAPID_KEY, USE_FIREBASE } from '../config.js';
// THE FUNCTION: what "Who Did It?" looks like on phones, the TV and in the host panel.
import { esc, av } from './ui.js';
import { WEAPONS, MM_STYLES, MM_LENGTHS, MM_KILLERS, MM_ACC, MM_MIN, MM_DELAYS, MM_PROOF, MM_ROLES, MM_SCREEN, MM_VOTES, MM_MEET, voting, meetLeft, SAVE_MS, ROLE_MIN, roleOf, roleRec, canSave, accLimit, ob, isKiller, isDead, isCaught, pending, players, alive, aliveGuests, loose, killerIds, ready } from './murder.js';

const nm = (s, p) => esc((s.players[p] || {}).name || 'Somebody');
const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
export const timeLeft = (m) => (m.end ? Math.max(0, m.end - Date.now()) : 0);
const bodies = (m) => Object.keys(m.dead || {}).length;

// ---------------- phone ----------------
let peekUntil = 0, accOpen = false, accPick = '', ghostOpen = false, lastS = null;
export const mmPeeking = () => Date.now() < peekUntil;

/** Cards for the guest's Home tab. Returns '' when the game isn't on (except in Who Did It? mode). */
export function mmPhone(s, pid) {
  const m = s.mm || {}, mode = s.mode === 'killer';
  lastS = s;
  if (m.phase === 'off' || !m.phase) return mode ? lobbyCard(s) : '';
  const cards = [];
  const a = m.accNow;
  if (a && Date.now() < a.rev + 9000) cards.push(accCard(s, a));
  if (m.phase === 'over') { cards.push(overCard(s, pid)); return cards.join(''); }
  const top = `<div class="k">🔪 WHO DID IT? · ROUND ${m.round}${m.end ? ` · ${Math.ceil(timeLeft(m) / 60000)} MIN LEFT` : ''} · 💀 ${bodies(m)}</div>`;
  if (isCaught(s.mm, pid)) { cards.push(`<div class="fn-big mm"><div class="e">⛓️</div>${top}<h2>You got caught.</h2><p>Sit tight and watch the rest play out.</p></div>`); return cards.join(''); }
  if (isDead(m, pid)) { if (m.vote) cards.unshift(voteCard(s, pid)); cards.push(deadCard(s, pid, top)); cards.push(boardCard(s, pid)); return cards.join(''); }
  if (m.vote) cards.push(voteCard(s, pid));
  else if (m.lastVote && m.lastVote.id && Date.now() - (m.lastVoteAt || 0) < 4000) { /* the result card just closed */ }
  if (m.saveFx && Date.now() - m.saveFx.at < 12000) cards.push(`<div class="fn-big mm saved"><div class="e">🩺</div><h2>${m.saveFx.self ? 'The Doctor walked it off!' : `The Doctor saved ${nm(s, m.saveFx.pid)}!`}</h2><p>Back from the dead.</p></div>`);
  cards.push(roleCard(s, pid, top));
  const setup = setupCard(s);
  if (setup) cards.push(setup);
  cards.push(cluesCard(s, pid));
  cards.push(boardCard(s, pid));
  return cards.join('');
}
function lobbyCard(s) {
  const n = players(s).length;
  return `<div class="fn-big mm"><div class="e">🔪</div><div class="k">WHO DID IT?</div><h2>There's a killer at the function.</h2>
    <p>${n < MM_MIN ? `Waiting for people… ${n} here, need at least ${MM_MIN}.` : `${n} here. The host starts it when everybody's in.`}</p>
    ${howTo(s)}${setupCard(s, true)}</div>`;
}
export function howTo(s) {
  const o = ((s && s.mm) || {}).opt || {};
  return `<ol class="mm-how">
    <li><b>Somebody is secretly the killer.</b> Your phone tells you, and only you.</li>
    <li><b>Killers strike in real life:</b> a sneaky secret mission or a wink. ${o.proof === 'tap' ? 'Then they tap their phone against yours 📳.' : o.proof === 'gps' ? 'Their phone checks they were really close by 📍.' : 'They tap it in on their phone.'}</li>
    <li><b>${o.delay === 'mystery' ? 'You find out a few minutes later.</b> So you won\'t know who just got you.' : 'Every phone buzzes 15 seconds later.</b> Just enough time for the killer to walk away.'} Dead don't talk 🤐.</li>
    ${o.roles !== 'off' ? '<li><b>Watch for the 🩺 Doctor and the 🔍 Detective.</b> The Doctor can bring one victim back. The Detective can check who\'s a killer.</li>' : ''}
    ${o.votes !== 'off' || o.meet !== 'off' ? `<li><b>${o.votes !== 'off' ? 'After every body, the room votes' : 'Saw something? Call a meeting'}</b>: talk it out, then vote somebody out or pass.</li>` : ''}
    <li><b>Every body drops a clue${o.screen === 'phones' ? ' on your phone' : ' on the TV'}.</b> Think you know? Accuse them on your phone. Wrong guess and YOU die.</li></ol>`;
}
function roleCard(s, pid, top) {
  const m = s.mm, peek = mmPeeking();
  if (!peek) return `<div class="fn-big mm">${top}<button class="mm-peek" data-act="mm-peek">👁️ Tap to see your secret role<small>Cover your screen. It hides again by itself.</small></button></div>`;
  const role = roleOf(m, pid);
  if (role === 'doc') return docCard(s, pid, top);
  if (role === 'det') return detCard(s, pid, top);
  if (!isKiller(m, pid)) return `<div class="fn-big mm">${top}<div class="e">😇</div><h2>You're innocent.</h2><p>Stay alive. If somebody asks you to do something a little strange, or winks at you… it might already be too late.</p>${Object.keys(m.r || {}).length ? '<p class="fn-tiny">There\'s a 🩺 Doctor and a 🔍 Detective at this party. Nobody knows who.</p>' : ''}<button class="btn navy sm" data-act="mm-hide">🙈 Hide</button></div>`;
  const k = m.k[ob(pid)], partner = killerIds(m).filter((x) => x !== pid);
  const wait = ready(m, pid), st = m.opt.style;
  const W = WEAPONS[k.w] || WEAPONS[0];
  const targets = aliveGuests(s).filter((p) => !pending(m, p));
  const tap = m.opt.proof === 'tap', armed = tap && k.arm && k.arm.until > Date.now();
  const nt = k.note && Date.now() - k.note.at < 25000 && !(k.flee && k.flee > Date.now()) ? `<div class="mm-note ${k.note.ok ? 'ok' : ''}">${esc(k.note.t)}</div>` : '';
  const flee = k.flee && k.flee > Date.now() ? `<div class="mm-flee">🏃🏾 WALK AWAY<b>${Math.ceil((k.flee - Date.now()) / 1000)}</b><small>seconds until every phone buzzes</small></div>` : '';
  const photo = m.opt.proof === 'photo';
  const pickSel = `<label class="mm-sel"><span>Who did you get?</span><select id="mm-who">${targets.map((p) => `<option value="${p}">${nm(s, p)}</option>`).join('')}</select></label>`;
  const photoBtn = (how) => `<label class="btn big ${wait > 0 ? 'off' : ''}">📸 Snap the proof &amp; tap it in<input type="file" accept="image/*" capture="environment" data-mm-photo="${how}" hidden ${wait > 0 ? 'disabled' : ''}></label><p class="fn-tiny">Take a photo of them (a group shot works). It becomes a crime-scene clue when the body drops.</p>`;
  const killBtn = (how) => photo ? photoBtn(how) : (armed ? `<div class="mm-armed">📳 ARMED · ${Math.ceil((k.arm.until - Date.now()) / 1000)}s<small>Tap your phone against theirs now</small></div>` : `<button class="btn big" data-act="mm-kill" data-how="${how}" ${wait > 0 ? 'disabled' : ''}>${tap ? '📳 Arm the tap' : m.opt.proof === 'gps' ? "📍 Got 'em" : "🔪 Got 'em"}</button>`);
  return `<div class="fn-big mm killer">${top}${flee}${nt}<div class="e">🔪</div><h2>You're the killer.</h2>
    ${partner.length ? `<p>Your partner in crime: <b>${partner.map((p) => nm(s, p)).join(', ')}</b>. Don't look at each other.</p>` : '<p>Don\'t get caught.</p>'}
    ${wait > 0 ? `<div class="mm-cool">🕶️ Lay low. You can strike again in <b>${mmss(wait)}</b>.</div>` : ''}
    ${st !== 'wink' && k.target ? `<div class="mm-target"><small>YOUR TARGET</small><b>${nm(s, k.target)}</b><span>${W.e} ${esc(W.w)}</span><p>${esc(W.t.replace('{t}', (s.players[k.target] || {}).name || 'them'))}</p>
      ${killBtn('mission')}
      ${(k.swaps || 0) < 3 ? `<button class="btn navy sm" data-act="mm-swap">🔄 New target (${3 - (k.swaps || 0)} left)</button>` : ''}</div>` : ''}
    ${st !== 'mission' && tap ? `<div class="mm-wink"><small>😉 WINKED AT SOMEBODY? ARM IT, THEN TAP PHONES</small>${killBtn('wink')}</div>` : ''}
    ${st !== 'mission' && photo ? `<div class="mm-wink"><small>📸 GOT SOMEBODY? PICK THEM, THEN SNAP IT</small>${targets.length ? pickSel + photoBtn('pick') : '<em>Nobody left to get.</em>'}</div>` : ''}
    ${st !== 'mission' && !tap && !photo ? `<div class="mm-wink"><small>😉 WINKED AT SOMEBODY? PICK WHO</small>${targets.length ? `${pickSel}<button class="btn big" data-act="mm-killsel" data-how="wink" ${wait > 0 ? 'disabled' : ''}>🔪 Got 'em</button>` : '<em>Nobody left to get.</em>'}</div>` : ''}
    <p class="fn-tiny">${m.opt.delay === 'mystery' ? 'They find out a few minutes after you tap.' : 'Everybody gets the alert 15 seconds after you tap.'} Act normal. Kills so far: ${(k.kills || []).length}</p>
    <button class="btn navy sm" data-act="mm-hide">🙈 Hide</button></div>`;
}
// One card that switches on what this round needs: alerts, location, phone tap.
const perm = { notif: () => ('Notification' in window ? Notification.permission : 'denied'), loc: '', tap: false };
function setupCard(s, lobby) {
  const o = (s.mm || {}).opt || {}, rows = [];
  if (perm.notif() === 'default' && !(USE_FIREBASE && VAPID_KEY)) rows.push('<button class="chip" data-act="mm-notif">🔔 Buzz me when there\'s a body</button>');
  if (o.proof === 'gps' && perm.loc !== 'ok') rows.push(`<button class="chip ${perm.loc === 'no' ? 'warn' : ''}" data-act="mm-loc">${perm.loc === 'no' ? '📍 Location is blocked. Allow it in your browser settings' : '📍 Turn on location (needed this round)'}</button>`);
  if (o.proof === 'tap' && !perm.tap) rows.push('<button class="chip" data-act="mm-tap">📳 Turn on phone tap (needed this round)</button>');
  if (!rows.length) return '';
  return lobby ? `<div class="mm-setup">${rows.join('')}</div>` : `<div class="fn-big mm-setup"><div class="k">⚙️ GET YOUR PHONE READY</div>${rows.join('')}</div>`;
}
let sendRef = null, motionOn = false, lastBump = 0, prev = null, pinged = '';
function bumpListener(e) {
  const a = e.accelerationIncludingGravity || e.acceleration; if (!a || a.x == null) return;
  const cur = [a.x, a.y, a.z];
  if (prev) {
    const j = Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]);
    if (j > 22 && Date.now() - lastBump > 800) { lastBump = Date.now(); fireBump(); }
  }
  prev = cur;
}
function fireBump() {
  const m = (lastS || {}).mm || {};
  if (!sendRef || m.phase !== 'live' || (m.opt || {}).proof !== 'tap') return;
  sendRef({ type: 'mmBump' });
  if (navigator.vibrate) navigator.vibrate(25);
}
if (typeof window !== 'undefined') window.FN_BUMP = fireBump; // for tests and desktop browsers
async function startMotion() {
  try { if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') return false; } } catch (e) { return false; }
  if (!motionOn) { window.addEventListener('devicemotion', bumpListener); motionOn = true; }
  return true;
}
function getLoc() {
  return new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition((p) => { perm.loc = 'ok'; res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }); }, () => { perm.loc = 'no'; res(null); }, { enableHighAccuracy: true, timeout: 7000, maximumAge: 15000 });
  });
}
/** Runs on every state update on the phone: answers location checks, keeps phone-tap listening. */
export function mmSensors(s, pid, send) {
  sendRef = send; lastS = s; myId = pid;
  const m = s.mm || {};
  if (m.phase !== 'live') return;
  // Android and desktop give motion without asking; iPhone needs the button
  if (m.opt.proof === 'tap' && !motionOn && !(typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission)) { startMotion(); perm.tap = true; }
  const id = (m.ping || {})[pid];
  if (id && id !== pinged) { pinged = id; getLoc().then((loc) => send({ type: 'mmLoc', id, loc })); }
}
let myId = '', phMap = {};
export const mmSetPhotos = (m) => { phMap = m || {}; };
/** A killer's photo proof: shrink it, send it as a photo, then tap in the kill with it. */
export async function mmPhotoKill(input, pid, T, shrink, send, toast, rerender) {
  myId = pid;
  const f = input.files && input.files[0]; if (!f) return;
  const how = input.dataset.mmPhoto, who = (document.getElementById('mm-who') || {}).value;
  toast('📸 Sending…');
  try {
    const img = await shrink(f), mid = 'k' + Math.random().toString(36).slice(2, 12);
    await T.sendChat({ kind: 'photo', mid, img });
    send({ type: 'mmKill', how, who, photo: mid });
    peekUntil = Date.now() + 15000; toast("🏃🏾 Got 'em. Walk away."); rerender();
  } catch (e) { toast("That photo didn't work. Try again."); }
}
export function notifyBody(title, body) {
  try {
    if (!document.hidden || perm.notif() !== 'granted') return;
    if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then((r) => r.showNotification(title, { body, tag: 'mm', renotify: true, vibrate: [300, 100, 300] })).catch(() => { try { new Notification(title, { body }); } catch (e) { /* not allowed here */ } });
    else new Notification(title, { body });
  } catch (e) { /* notifications not supported */ }
}

function voteCard(s, pid) {
  const m = s.mm, v = m.vote, sec = Math.max(0, Math.ceil((v.until - Date.now()) / 1000));
  const head = v.kind === 'meet' ? `🚨 ${nm(s, v.by)} called a meeting` : `💀 ${nm(s, v.by)}'s body was found`;
  const me = isDead(m, pid) || isCaught(m, pid);
  if (v.stage === 'talk') return `<div class="fn-big mm vote"><div class="k">${head.toUpperCase()}</div><h2>${v.kind === 'meet' ? (v.by === pid ? 'Tell everybody what you saw.' : `Hear ${nm(s, v.by)} out.`) : 'Talk it out.'}</h2><p>Who was where? Who's acting funny? The vote opens in <b>${sec}s</b>.${v.kind === 'body' ? ' Killers can\'t strike during a vote.' : ''}</p></div>`;
  if (v.stage === 'vote') {
    const mine = v.votes[pid], cand = alive(s).filter((p) => p !== pid);
    const n = Object.keys(v.votes).length, of = alive(s).length;
    if (me) return `<div class="fn-big mm vote"><div class="k">🗳️ THE VOTE · ${n} OF ${of}</div><h2>The living are voting.</h2><p>Ghosts don't vote here. ${sec}s left.</p></div>`;
    return `<div class="fn-big mm vote"><div class="k">🗳️ VOTE · ${sec}s · ${n} OF ${of} IN</div><h2>Who's the killer?</h2>
      <div class="mm-names">${cand.map((p) => `<button class="chip ${mine === p ? 'on' : ''}" data-act="mm-vote" data-who="${p}">${nm(s, p)}</button>`).join('')}</div>
      <button class="btn ${mine === 'skip' ? 'green' : 'navy'}" data-act="mm-vote" data-who="skip">🤷🏾 Pass (skip the vote)</button>
      <p class="fn-tiny">${mine ? `You picked ${mine === 'skip' ? 'pass' : nm(s, mine)}. You can change it until time's up.` : 'Most votes goes out, if it beats the passes. A tie: nobody goes.'}</p></div>`;
  }
  const r = v.res || {};
  return `<div class="fn-big mm vote ${r.out ? (r.bad ? 'ok' : 'no') : ''}"><div class="k">🗳️ THE ROOM HAS SPOKEN</div>
    ${r.out ? `${av(s.players[r.out], 72, r.bad ? 'gasp' : 'idle')}<h2>${nm(s, r.out)} is out…</h2><div class="mm-res ${r.bad ? 'ok' : 'no'}">${r.bad ? '🎯 and they WERE a killer!' : '😬 and they were innocent.'}</div>` : `<h2>${r.why === 'tie' ? "It's a tie. Nobody goes." : 'The room passed. Nobody goes.'}</h2>`}
    <p class="fn-tiny">${r.skip || 0} passed.</p></div>`;
}
function docCard(s, pid, top) {
  const m = s.mm, r = roleRec(m, pid);
  const fresh = Object.keys(m.dead || {}).filter((v) => v !== pid && canSave(m, pid, v));
  return `<div class="fn-big mm doc">${top}<div class="e">🩺</div><h2>You're the Doctor.</h2>
    <p>When a body drops, you have <b>60 seconds</b> to bring them back. You get <b>${r.save}</b> save${r.save === 1 ? '' : 's'}${r.self ? ', plus one for yourself if they get you' : ''}. Keep it quiet: the killer would love to know who you are.</p>
    ${fresh.length ? `<div class="mm-names">${fresh.map((v) => `<button class="btn big green" data-act="mm-save" data-who="${v}">🩺 Save ${nm(s, v)} · ${Math.ceil((SAVE_MS - (Date.now() - m.dead[v].at)) / 1000)}s</button>`).join('')}</div>` : `<div class="mm-cool">${r.save ? 'No one to save right now. Check back when a body drops.' : 'You used your save. You\'re a regular guest now (with a medical degree).'}</div>`}
    <button class="btn navy sm" data-act="mm-hide">🙈 Hide</button></div>`;
}
function detCard(s, pid, top) {
  const m = s.mm, r = roleRec(m, pid);
  const done = (r.checks || []).map((c) => c.who);
  const can = alive(s).filter((p) => p !== pid && !done.includes(p));
  return `<div class="fn-big mm det">${top}<div class="e">🔍</div><h2>You're the Detective.</h2>
    <p>Every body found gives you one <b>check</b>: pick somebody and your phone tells you if they're a killer. You also get an extra accusation. Careful: a killer can tell when you check them.</p>
    ${(r.checks || []).length ? `<div class="mm-checks">${r.checks.map((c) => `<div class="${c.bad ? 'bad' : 'ok'}">${c.bad ? '🔪' : '✅'} <b>${nm(s, c.who)}</b> ${c.bad ? 'is a KILLER' : 'is clean'}</div>`).join('')}</div>` : ''}
    ${r.avail > 0 ? `<small class="k">🔍 ${r.avail} CHECK${r.avail > 1 ? 'S' : ''} READY: TAP WHO</small><div class="mm-names">${can.map((p) => `<button class="chip" data-act="mm-check" data-who="${p}">${nm(s, p)}</button>`).join('')}</div>` : `<div class="mm-cool">Your next check unlocks when a body is found.</div>`}
    <button class="btn navy sm" data-act="mm-hide">🙈 Hide</button></div>`;
}
// The lineup, clues and ghost picks on the phone: the whole board when there's no TV, a compact one otherwise
function boardCard(s, pid) {
  const m = s.mm, full = (m.opt || {}).screen === 'phones';
  const ps = players(s).slice().sort((a, b) => (isDead(m, a) - isDead(m, b)));
  const ghosts = {}; for (const v of Object.values(m.ghost || {})) if (s.players[v] && !isDead(m, v) && !isCaught(m, v)) ghosts[v] = (ghosts[v] || 0) + 1;
  const topG = Object.entries(ghosts).sort((a, b) => b[1] - a[1]).slice(0, 2);
  const line = `<div class="mm-pline">${ps.map((p) => `<span class="${isDead(m, p) ? 'dead' : ''} ${isCaught(m, p) ? 'caught' : ''}">${av(s.players[p], full ? 52 : 38, isDead(m, p) ? 'gasp' : 'idle')}<b>${nm(s, p)}</b>${isCaught(m, p) ? '<em>⛓️</em>' : isDead(m, p) ? '<em>💀</em>' : ''}</span>`).join('')}</div>`;
  if (!full) return `<details class="fn-big mm-board"><summary>👥 The lineup (${alive(s).length} alive)</summary>${line}</details>`;
  return `<div class="fn-big mm-board"><div class="k">📱 THE BOARD · ${alive(s).length} ALIVE · 💀 ${bodies(m)}${m.end ? ` · ⏱️ ${mmss(timeLeft(m))}` : ''}</div>${line}
    ${topG.length ? `<div class="mm-gs">👻 The ghosts suspect: ${topG.map(([p, n]) => `<b>${nm(s, p)}</b> (${n})`).join(', ')}</div>` : ''}
    ${m.body && m.body.photo && phMap[m.body.photo] ? `<figure class="mm-scene sm"><img src="${phMap[m.body.photo]}" alt="Crime scene photo"><figcaption>📸 Crime scene: ${nm(s, m.body.pid)}</figcaption></figure>` : ''}
    <div class="mm-plog">${(m.log || []).slice(0, 3).map((l) => `<div>${esc(l.t)}</div>`).join('')}</div></div>`;
}
function cluesCard(s, pid) {
  const m = s.mm, left = accLimit(m, pid) - ((m.acc || {})[pid] || 0);
  const others = alive(s).filter((p) => p !== pid);
  const busy = m.accNow && !m.accNow.done;
  let acc = '';
  if (left <= 0) acc = '<p class="fn-tiny">You used your accusation. Watch the TV.</p>';
  else if (!accOpen) acc = `<button class="btn big red" data-act="mm-accopen">🫵 Accuse somebody (${left} left)</button>`;
  else if (!accPick) acc = `<div class="mm-names">${others.map((p) => `<button class="chip" data-act="mm-accpick" data-who="${p}">${nm(s, p)}</button>`).join('')}</div><button class="btn navy sm" data-act="mm-accclose">Never mind</button>`;
  else acc = `<h3>Accuse ${nm(s, accPick)}?</h3><p class="fn-tiny">The whole room sees it on the TV. If you're wrong, you die.</p><div class="fn-2"><button class="btn big red" data-act="mm-accgo" ${busy ? 'disabled' : ''}>${busy ? 'Wait, somebody else is accusing…' : '🫵 Do it'}</button><button class="btn navy" data-act="mm-accclose">Cancel</button></div>`;
  const canMeet = meetLeft(m, pid) > 0 && !voting(m);
  acc += canMeet ? `<button class="btn big navy" data-act="mm-meet" ${Date.now() - (m.lastVoteAt || 0) < 60000 ? 'disabled' : ''}>🚨 I see something suspicious</button><p class="fn-tiny">Calls a meeting: you explain what you saw, then everybody votes (or passes). One per person.</p>` : '';
  return `<div class="fn-big"><div class="k">🔍 CLUES (${(m.clues || []).length})</div>
    ${(m.clues || []).length ? `<ol class="mm-clues">${m.clues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>` : '<p class="fn-tiny">A clue drops every time a body is found. Check the lineup on the TV.</p>'}
    ${acc}</div>`;
}
function deadCard(s, pid, top) {
  const m = s.mm, d = m.dead[pid], how = d.how || {};
  const vote = (m.ghost || {})[pid];
  const sus = alive(s).filter((p) => p !== pid);
  const selfSave = canSave(m, pid, pid);
  const wait = Object.keys(m.r || {}).length && Date.now() - d.at < SAVE_MS && !(how.w === 'embarrassment');
  return `<div class="fn-big mm dead">${top}<div class="e">👻</div><h2>You got got.</h2><p>${esc(how.t || 'Somebody got you.')}</p>
    ${selfSave ? `<button class="btn big green" data-act="mm-save" data-who="${pid}">🩺 You're the Doctor: patch yourself up (${Math.ceil((SAVE_MS - (Date.now() - d.at)) / 1000)}s)</button>` : wait ? `<div class="mm-cool">🩺 If the Doctor is in the house, they have ${Math.ceil((SAVE_MS - (Date.now() - d.at)) / 1000)} seconds to bring you back…</div>` : ''}
    <div class="mm-shh">🤐 Dead don't talk. Don't give it away!</div>
    <div class="k">👻 GHOST VOTE: WHO DO YOU THINK DID IT?</div><p class="fn-tiny">${(m.opt || {}).screen === 'phones' ? 'The board' : 'The TV'} shows who the ghosts suspect. You can change it.</p>
    ${ghostOpen || !vote ? `<div class="mm-names">${sus.map((p) => `<button class="chip ${vote === p ? 'on' : ''}" data-act="mm-ghost" data-who="${p}">${nm(s, p)}</button>`).join('')}</div>` : `<p>You suspect <b>${nm(s, vote)}</b>. <button class="chip" data-act="mm-ghostopen">Change</button></p>`}
  </div>${(m.clues || []).length ? `<div class="fn-big"><div class="k">🔍 CLUES</div><ol class="mm-clues">${m.clues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol></div>` : ''}`;
}
function accCard(s, a) {
  const done = Date.now() >= a.rev && a.done;
  return `<div class="fn-big mm acc"><div class="k">🫵 ACCUSATION</div><h2>${nm(s, a.by)} accuses ${nm(s, a.who)}!</h2>
    ${done ? (a.ok ? `<div class="mm-res ok">🎯 CAUGHT! ${nm(s, a.who)} is a killer!</div>` : `<div class="mm-res no">😳 Wrong! ${nm(s, a.by)} died of embarrassment.</div>`) : '<p>🥁 Look at the TV…</p>'}</div>`;
}
function overCard(s, pid) {
  const m = s.mm, won = m.winner === 'guests' ? !isKiller(m, pid) : isKiller(m, pid);
  return `<div class="fn-big mm over"><div class="e">${m.winner === 'guests' ? '🎉' : '🔪'}</div><div class="k">WHO DID IT? · ROUND ${m.round}</div>
    <h2>${m.winner === 'guests' ? 'The guests win!' : `The killer${m.reveal.length > 1 ? 's' : ''} got away with it!`}</h2>
    <p>It was ${m.reveal.map((r) => `<b>${nm(s, r.pid)}</b> (${r.kills.length} kill${r.kills.length === 1 ? '' : 's'})`).join(' and ')}.</p>
    ${(m.roles || []).length ? `<p class="fn-tiny">${m.roles.map((r) => r.role === 'doc' ? `🩺 The Doctor was <b>${nm(s, r.pid)}</b>${r.saves ? ` (${r.saves} save${r.saves > 1 ? 's' : ''})` : ''}` : `🔍 The Detective was <b>${nm(s, r.pid)}</b>`).join(' · ')}</p>` : ''}
    <div class="mm-res ${won ? 'ok' : 'no'}">${won ? '🏆 Your side won.' : 'Your side lost this one.'}</div>${(m.photos || []).filter((x) => phMap[x.photo]).length ? `<div class="mm-gallery sm">${m.photos.filter((x) => phMap[x.photo]).map((x) => `<figure><img src="${phMap[x.photo]}" alt=""><figcaption>${nm(s, x.pid)}</figcaption></figure>`).join('')}</div>` : ''}<button class="btn navy sm fn-share" data-act="share-mm">📤 Share the results</button></div>`;
}

/** Handles a tap on the phone. Returns true if it was a Who Did It? button. */
export function mmClick(act, d, send, toast, rerender) {
  switch (act) {
    case 'mm-peek': peekUntil = Date.now() + 9000; setTimeout(rerender, 9100); break;
    case 'mm-hide': peekUntil = 0; break;
    case 'mm-kill': {
      const o = ((lastS || {}).mm || {}).opt || {};
      if (o.proof === 'gps') { toast('📍 Checking you\'re close…'); getLoc().then((loc) => { if (!loc) toast('📍 Allow location for this site, then try again'); send({ type: 'mmKill', how: d.how, who: d.who, loc }); }); peekUntil = Date.now() + 15000; break; }
      if (o.proof === 'tap') { startMotion().then((ok) => { perm.tap = ok || perm.tap; }); send({ type: 'mmArm', how: d.how }); peekUntil = Date.now() + 30000; toast('📳 Armed. Tap phones now.'); break; }
      send({ type: 'mmKill', how: d.how, who: d.who }); peekUntil = Date.now() + 15000; toast(o.delay === 'mystery' ? '🔪 Done. They\'ll find out in a few minutes. Act normal.' : '🏃🏾 Got \'em. Walk away: 15 seconds.'); break;
    }
    case 'mm-killsel': { const w = (document.getElementById('mm-who') || {}).value; if (!w) break; send({ type: 'mmKill', how: d.how, who: w }); peekUntil = Date.now() + 15000; toast("🏃🏾 Got 'em. Walk away."); break; }
    case 'mm-meet': send({ type: 'mmMeet' }); toast('🚨 Meeting called!'); break;
    case 'mm-vote': send({ type: 'mmVote', who: d.who }); if (lastS && lastS.mm && lastS.mm.vote) lastS.mm.vote.votes[myId] = d.who; toast(d.who === 'skip' ? '🤷🏾 You passed' : '🗳️ Vote in'); break;
    case 'mm-save': send({ type: 'mmSave', who: d.who }); toast('🩺 On it…'); peekUntil = 0; break;
    case 'mm-check': send({ type: 'mmCheck', who: d.who }); toast('🔍 Checking…'); peekUntil = Date.now() + 9000; break;
    case 'mm-notif': try { Notification.requestPermission().then(() => rerender()); if (navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* old browser */ } break;
    case 'mm-loc': getLoc().then(() => rerender()); break;
    case 'mm-tap': startMotion().then((ok) => { perm.tap = ok; toast(ok ? '📳 Phone tap is on' : '📳 Your phone said no. Check motion settings.'); rerender(); }); break;
    case 'mm-swap': send({ type: 'mmSwap' }); peekUntil = Date.now() + 9000; break;
    case 'mm-accopen': accOpen = true; accPick = ''; break;
    case 'mm-accclose': accOpen = false; accPick = ''; break;
    case 'mm-accpick': accPick = d.who; break;
    case 'mm-accgo': send({ type: 'mmAcc', who: accPick }); accOpen = false; accPick = ''; toast('🫵 Accused! Look at the TV.'); break;
    case 'mm-ghost': send({ type: 'mmGhost', who: d.who }); ghostOpen = false; toast('👻 Vote saved'); break;
    case 'mm-ghostopen': ghostOpen = true; break;
    default: return false;
  }
  rerender();
  return true;
}

// ---------------- TV ----------------
export function mmTvPanel(s) {
  const m = s.mm || {};
  if (!m.phase || m.phase === 'off') return tvLobby(s);
  const ps = players(s);
  const ghosts = {}; for (const v of Object.values(m.ghost || {})) if (s.players[v] && !isDead(m, v) && !isCaught(m, v)) ghosts[v] = (ghosts[v] || 0) + 1;
  const topG = Object.entries(ghosts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const deadOrder = (p) => (m.dead[p] ? m.dead[p].n : 0);
  const lineup = ps.slice().sort((a, b) => (isDead(m, a) - isDead(m, b)) || deadOrder(a) - deadOrder(b));
  return `<div class="mm-tv">
    <div class="mm-tvh"><div><span class="mm-logo">🔪 WHO DID IT?</span><small>Round ${m.round} · ${m.opt.style === 'wink' ? '😉 Winks' : m.opt.style === 'both' ? '🎯 Missions + 😉 winks' : '🎯 Secret missions'}${m.opt.proof === 'tap' ? ' · 📳 Phone tap' : m.opt.proof === 'gps' ? ' · 📍 GPS' : ''}${m.opt.delay === 'mystery' ? ' · 🕵🏾 Slow burn' : ' · 🏃🏾 15-sec getaway'}</small></div>
      <div class="mm-stats"><span>💀 <b>${bodies(m)}</b> bodies</span><span>🫥 <b>${alive(s).length}</b> alive</span><span>🔪 <b>${m.phase === 'over' ? 0 : loose(s).length}</b> loose</span>${m.end && m.phase === 'live' ? `<span class="mm-clock">⏱️ <b>${mmss(timeLeft(m))}</b></span>` : ''}</div></div>
    <div class="mm-grid">
      <div class="mm-lineup">${lineup.map((p) => { const d = isDead(m, p), c = isCaught(m, p); return `<div class="mm-sus ${d ? 'dead' : ''} ${c ? 'caught' : ''}">${av(s.players[p], 64, d ? 'gasp' : 'idle')}<b>${nm(s, p)}</b>${c ? '<em>⛓️ KILLER</em>' : d ? `<em>💀 ${esc((m.dead[p].how || {}).w || '')}</em>` : ''}</div>`; }).join('')}</div>
      <div class="mm-side">
        <div class="mm-box"><div class="h">🔍 CLUES</div>${(m.clues || []).length ? `<ol>${m.clues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>` : '<p>No bodies yet… so no clues. Yet.</p>'}</div>
        ${topG.length ? `<div class="mm-box ghost"><div class="h">👻 THE GHOSTS SUSPECT</div>${topG.map(([p, n]) => `<div class="g">${av(s.players[p], 30)} <b>${nm(s, p)}</b> <span>${n} 👻</span></div>`).join('')}</div>` : ''}
        <div class="mm-box log">${(m.log || []).slice(0, 4).map((l) => `<div>${esc(l.t)}</div>`).join('')}</div>
      </div>
    </div>
    <div class="mm-foot">🫵 Think you know who did it? Accuse them on your phone. Wrong guess and you're dead.</div>
  </div>`;
}
function tvLobby(s) {
  const n = players(s).length;
  return `<div class="mm-tv lobby"><div class="mm-logo big">🔪 WHO DID IT?</div><h2>There's a killer at the function.</h2>
    <p class="mm-n">${n} here${n < MM_MIN ? ` · need ${MM_MIN - n} more` : ' · waiting on the host'}</p>${howTo(s)}
    <div class="mm-mini">${players(s).map((p) => av(s.players[p], 46)).join('')}</div></div>`;
}
/** Big moments laid over the whole TV: a body is found, an accusation, the reveal. */
export function mmTvOverlay(s, photos) {
  const m = s.mm || {}, now = Date.now();
  const v = m.vote;
  if (v && m.phase === 'live' && !(v.kind === 'body' && v.stage === 'talk' && now - v.at < 9000)) {
    const head = v.kind === 'meet' ? `🚨 ${nm(s, v.by)} CALLED A MEETING` : `💀 ${nm(s, v.by).toUpperCase()}'S BODY WAS FOUND`;
    if (v.stage === 'talk') return `<div class="mm-ov meet"><div class="k">${head}</div>${v.kind === 'meet' ? av(s.players[v.by], 130, 'gasp') : ''}<h1>${v.kind === 'meet' ? `${nm(s, v.by)} saw something…` : 'Talk it out.'}</h1><p>Who was where? Who's acting funny? The vote opens soon on your phones.</p></div>`;
    if (v.stage === 'vote') { const n = Object.keys(v.votes || {}).length; return `<div class="mm-ov meet"><div class="k">🗳️ VOTE ON YOUR PHONES</div><h1>Who's the killer?</h1><div class="mm-mini">${alive(s).map((p) => `<span class="${(v.votes || {})[p] !== undefined ? 'in' : ''}">${av(s.players[p], 64, (v.votes || {})[p] !== undefined ? 'cheer' : 'idle')}</span>`).join('')}</div><p>${n} of ${alive(s).length} voted · or pass</p></div>`; }
    const r = v.res || {};
    return `<div class="mm-ov vres ${r.out ? (r.bad ? 'ok' : 'no') : ''}"><div class="k">🗳️ THE ROOM HAS SPOKEN</div>${r.out ? `${av(s.players[r.out], 150, 'gasp')}<h1>${nm(s, r.out)} is out…</h1><h2 class="mm-stamp ${r.bad ? 'ok' : 'no'}">${r.bad ? '🎯 AND THEY WERE A KILLER!' : '😬 AND THEY WERE INNOCENT.'}</h2>` : `<h1>${r.why === 'tie' ? "It's a tie." : 'The room passed.'}</h1><p>Nobody goes. Back to the party… carefully.</p>`}</div>`;
  }
  const a = m.accNow;
  if (a && now < a.rev + 8000) {
    const done = now >= a.rev && a.done;
    return `<div class="mm-ov acc ${done ? (a.ok ? 'ok' : 'no') : ''}"><div class="k">🫵 AN ACCUSATION</div>
      <div class="mm-face">${av(s.players[a.by], 120)}<span>➡️</span>${av(s.players[a.who], 120, done && a.ok ? 'gasp' : 'idle')}</div>
      <h1>${nm(s, a.by)} says ${nm(s, a.who)} did it!</h1>
      ${done ? (a.ok ? `<h2 class="mm-stamp ok">🎯 CAUGHT! ${nm(s, a.who)} IS A KILLER</h2>` : `<h2 class="mm-stamp no">😳 WRONG. ${nm(s, a.by)} died of embarrassment.</h2>`) : `<h2 class="mm-drum">🥁 Is ${nm(s, a.who)} the killer…</h2>`}</div>`;
  }
  if (m.saveFx && now - m.saveFx.at < 9000 && m.phase === 'live') {
    return `<div class="mm-ov saved"><div class="k">🩺 NOT TODAY</div>${av(s.players[m.saveFx.pid], 150, 'cheer')}<h1>${m.saveFx.self ? 'The Doctor walked it off!' : `${nm(s, m.saveFx.pid)} is ALIVE!`}</h1><p>${m.saveFx.self ? 'The killer got the Doctor… and the Doctor got back up.' : 'The Doctor brought them back. That kill doesn\'t count.'}</p></div>`;
  }
  if (m.body && now - m.body.at < 14000 && m.phase !== 'off') {
    const p = m.body.pid, d = (m.dead || {})[p] || {};
    return `<div class="mm-ov body"><div class="k">💀 A BODY HAS BEEN FOUND</div>${av(s.players[p], 150, 'gasp')}<h1>RIP ${nm(s, p)}</h1>
      <p>Cause of death: <b>${esc((d.how || {}).w || 'unknown')}</b></p>${m.body.photo && photos && photos[m.body.photo] ? `<figure class="mm-scene"><img src="${photos[m.body.photo]}" alt="Crime scene photo"><figcaption>📸 Crime scene photo</figcaption></figure>` : ''}${m.body.clue ? `<div class="mm-newclue">🔍 New clue: ${esc(m.body.clue)}</div>` : ''}</div>`;
  }
  return '';
}
export function mmTvEnd(s, photos) {
  const m = s.mm || {}, R = m.reveal || [];
  const shown = Math.floor((Date.now() - ((s.now || {}).at || 0)) / 1000);
  return `<div class="mm-end ${m.winner}"><div class="k">🔪 WHO DID IT? · ROUND ${m.round}</div>
    <h2>${shown < 3 ? '🥁 The killer was…' : m.winner === 'guests' ? '🎉 THE GUESTS WIN!' : `🔪 THE KILLER${R.length > 1 ? 'S' : ''} GOT AWAY WITH IT`}</h2>
    ${shown >= 3 ? `<div class="mm-reveal">${R.map((r) => `<div class="r">${av(s.players[r.pid], 140, m.winner === 'killers' ? 'cheer' : 'gasp')}<b>${nm(s, r.pid)}</b><span>${r.kills.length} kill${r.kills.length === 1 ? '' : 's'}${r.kills.length ? `: ${r.kills.map((v) => nm(s, v)).join(', ')}` : ''}</span>${r.caught ? '<em>⛓️ caught</em>' : '<em>🏃🏾 got away</em>'}</div>`).join('')}</div>` : ''}
    ${shown >= 3 && (m.roles || []).length ? `<p class="mm-pts">${m.roles.map((r) => r.role === 'doc' ? `🩺 Doctor: <b>${nm(s, r.pid)}</b>${r.saves ? ` · ${r.saves} save${r.saves > 1 ? 's' : ''}` : ''}` : `🔍 Detective: <b>${nm(s, r.pid)}</b>`).join(' &nbsp; ')}</p>` : ''}
    ${shown >= 3 && (m.photos || []).length && photos ? `<div class="mm-gallery">${m.photos.filter((x) => photos[x.photo]).map((x) => `<figure><img src="${photos[x.photo]}" alt=""><figcaption>${nm(s, x.pid)}</figcaption></figure>`).join('')}</div>` : ''}
    ${shown >= 3 ? `<p class="mm-pts">${m.winner === 'guests' ? '+25 to every survivor · +100 for each killer caught' : '+100 to the killers'} · +30 per kill</p>` : ''}</div>`;
}

// ---------------- host panel ----------------
export function mmHostBody(s) {
  const m = s.mm || {}, o = m.opt || {}, n = players(s).length;
  const ch = (k, list) => list.map(([v, l]) => `<button class="chip ${String(o[k]) === String(v) ? 'on' : ''}" data-hp="mmopt" data-k="${k}" data-v="${v}">${l}</button>`).join('');
  if (m.phase === 'live') {
    const dead = Object.keys(m.dead || {});
    return `<div class="hp-now">🔪 Round ${m.round} is on · 💀 ${dead.length} bodies · ${alive(s).length} alive · ${loose(s).length} killer${loose(s).length === 1 ? '' : 's'} loose${m.end ? ` · ${Math.ceil(timeLeft(m) / 60000)} min left` : ' · all night'}</div>
      <p class="hp-muted">You're playing too, so this panel never shows who the killer is.</p>
      <button class="btn sm" data-hp="mmop" data-op="end">🛑 End it and reveal the killer</button>
      ${dead.length ? `<div class="hp-l">Somebody died by mistake? Bring them back</div><div class="hp-chips">${dead.map((p) => `<button class="chip" data-hp="mmop" data-op="revive" data-pid="${p}">🩹 ${nm(s, p)}</button>`).join('')}</div>` : ''}`;
  }
  return `<p>A secret killer at the party. Killers strike in real life, every phone buzzes when a body is found, and every body drops a clue on the TV.</p>
    <div class="hp-l">How do killers strike?</div><div class="hp-chips">${ch('style', MM_STYLES)}</div>
    <p class="hp-muted">${esc((MM_STYLES.find((x) => x[0] === o.style) || MM_STYLES[0])[2])}.</p>
    <div class="hp-l">When does everybody find out?</div><div class="hp-chips">${ch('delay', MM_DELAYS)}</div>
    <p class="hp-muted">${esc((MM_DELAYS.find((x) => x[0] === o.delay) || MM_DELAYS[0])[2])}.</p>
    <div class="hp-l">Prove the kill</div><div class="hp-chips">${ch('proof', MM_PROOF)}</div>
    <p class="hp-muted">${esc((MM_PROOF.find((x) => x[0] === o.proof) || MM_PROOF[0])[2])}.</p>
    <div class="hp-l">Group votes</div><div class="hp-chips">${ch('votes', MM_VOTES)}${ch('meet', MM_MEET)}</div>
    <p class="hp-muted">After a body (or a meeting), everybody talks for 30 seconds, then votes on their phone or passes. Most votes goes out if it beats the passes; a tie means nobody. Voted out and innocent? You're a ghost. Killers can't strike during a vote.</p>
    <div class="hp-l">Special roles</div><div class="hp-chips">${ch('roles', MM_ROLES)}</div>
    <p class="hp-muted">🩺 Doctor: has 60 seconds after a kill to bring that person back (once), and can save themselves once. 🔍 Detective: one secret check per body found, plus an extra accusation.${o.roles === 'auto' && n < ROLE_MIN ? ` Turns on at ${ROLE_MIN} people (${n} now).` : ''}</p>
    <div class="hp-l">Screens</div><div class="hp-chips">${ch('screen', MM_SCREEN)}</div>
    <p class="hp-muted">${o.screen === 'phones' ? 'No TV: every phone shows the lineup, clues and ghost picks. The phone that started the game runs it: keep it open and plugged in.' : 'The TV shows the lineup, clues and the big moments. Phones still get every alert.'}</p>
    <div class="hp-l">How long?</div><div class="hp-chips">${ch('len', MM_LENGTHS)}</div>
    <p class="hp-muted">${o.len ? 'A timed round: if the killer isn\'t caught when time runs out, the killer wins.' : 'Runs in the background all party until the killer is caught or you end it.'}</p>
    <div class="hp-l">How many killers?</div><div class="hp-chips">${ch('killers', MM_KILLERS)}</div>
    <div class="hp-l">Accusations</div><div class="hp-chips">${ch('acc', MM_ACC)}</div>
    <button class="btn" data-hp="mmop" data-op="start" ${n < MM_MIN ? 'disabled' : ''}>${m.phase === 'over' ? '🔁 New round, new killer' : '🔪 Start Who Did It?'}</button>
    ${n < MM_MIN ? `<p class="hp-muted">Needs at least ${MM_MIN} people joined (${n} so far). 6 or more is better.</p>` : ''}
    ${m.phase === 'over' ? '<button class="chip" data-hp="mmop" data-op="off">Put it away</button>' : ''}`;
}

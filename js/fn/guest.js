// THE FUNCTION: every guest's phone. One screen: Now bar on top, one big card, a dock at the bottom.
import { openEvent, QS, myPid, remember, shrinkPhoto, isNarrow } from './client.js';
import { hostPanelHtml, bindHostPanel } from './hostpanel.js';
import { esc, av, title, modeOf, mission, photoStore, vib, fmtTime, todayDay, yearbookUrl, ago, inviteUrl } from './ui.js';
import { leaderboard, cupStandings, dec, gameName, DAYS, dayIx } from './brain.js';
import { MISSIONS, STORY_PROMPTS, BRANCH_COLORS } from './data.js';
import { randomAvatar } from '../avatar.js';
import { uid } from '../util.js';
import { sfx, unlockAudio } from '../audio.js';
import { suPhone, suClick } from './setupui.js';
import { pushCard, enablePush, pushStatus } from './push.js';
import { mmPhone, mmClick, mmSensors, notifyBody, mmPhotoKill, mmSetPhotos } from './murderui.js';
import { uoPhone, uoClick, uoSubmitCard } from './opinionui.js';
import { stPhone, stClick } from './stringui.js';
import { sideOf } from './string.js';
import { kittyHtml, kittyClick } from './kitty.js';
import { drPhone, drClick, syncPad } from './drawui.js';
import { shareCard, cardFor } from './share.js';

const app = document.getElementById('app');
const demo = /[?&]demo\b/.test(location.search);
let lastDeath = -1, lastBody = -1, lastSave = -1, lastVote = -1, hiddenAt = 0, wake = null, lastTurn = '', lastTowel = '';
let ev = null, S = null, pid = myPid(), key = '', tab = 'home', photos = {}, joined = false, lastSig = '', busy = false, toastT = 0;
let prof = (() => { try { return JSON.parse((demo ? sessionStorage : localStorage).getItem('fn-profile') || 'null'); } catch (e) { return null; } })() || { name: '', av: randomAvatar() };
let open = null; // a mission being done
let plusN = 0;
let bigText = localStorage.getItem('fn-big') === '1';

boot();
async function boot() {
  document.body.classList.toggle('big', bigText);
  document.addEventListener('pointerdown', () => unlockAudio(), { once: true });
  app.innerHTML = '<div class="fn-load">🎉 Pulling up…</div>';
  const create = QS.get('new');
  try {
    if (create) {
      key = '';
      ev = await openEvent({ create: { mode: ['weekend', 'killer', 'opinion'].includes(create) ? create : 'party', name: (QS.get('name') || '').slice(0, 40), branches: (QS.get('sides') || '').split('|').map((x) => x.trim()).filter(Boolean) }, onState });
      key = ev.key;
      if (QS.get('game') === 'setup') ev.send({ type: 'host', key, cmd: 'su', op: 'auto' });
      if (QS.get('game') === 'string') ev.send({ type: 'host', key, cmd: 'st', op: 'lobby' });
      if (create === 'killer' && QS.get('screen') === 'phones') ev.send({ type: 'host', key, cmd: 'mm', op: 'opt', opt: { screen: 'phones' } });
      keepAwake();
      history.replaceState(null, '', `guest.html?e=${ev.code}${demo ? '&demo' : ''}`);
      tab = 'host';
    } else {
      const code = (QS.get('e') || QS.get('room') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
      if (!code) { location.href = 'index.html'; return; }
      key = QS.get('k') || localStorage.getItem('fn-key-' + code) || '';
      if (QS.get('k')) localStorage.setItem('fn-key-' + code, QS.get('k'));
      ev = await openEvent({ code, key, onState, onHandoff: () => toast('📺 The TV is hosting now. You still have the Host tab.') });
      if (ev.notFound) {
        // not a party: maybe it's a GENERATIONS game room
        if (ev.state && ev.state.phase) { location.href = `play.html?room=${code}${demo ? '&demo' : ''}`; return; }
        app.innerHTML = `<div class="fn-load">Can't find <b>${esc(code)}</b> yet.<br><small>Check the code on the TV.</small><br><a class="btn" href="index.html">Back</a></div>`; return;
      }
    }
  } catch (e) { app.innerHTML = `<div class="fn-load">Couldn't connect: ${esc(e.message)}</div>`; return; }
  if (ev.T.joinRoom && !ev.brain) await ev.T.joinRoom(ev.code, pid);
  photos = photoStore(ev.T, () => render()); mmSetPhotos(photos);
  // returning from a game played inside the party: send the result in
  try {
    const res = JSON.parse(localStorage.getItem('fn-results') || '[]').filter((r) => r.event === ev.code);
    if (res.length) { for (const r of res) ev.send({ type: 'result', pid, game: r.game, won: !!r.won, rid: r.rid }); localStorage.setItem('fn-results', JSON.stringify(JSON.parse(localStorage.getItem('fn-results') || '[]').filter((r) => r.event !== ev.code))); }
  } catch (e) { /* none */ }
  if (prof.name && (localStorage.getItem('fn-joined-' + ev.code) === pid || key)) join();
  setInterval(() => { if (S && (['flash', 'finale', 'oclock', 'mlt', 'tot', 'quip'].includes((S.now || {}).kind) || ((S.now || {}).kind === 'game' && Date.now() - S.now.at < 11000) || (((S.mm || {}).phase === 'live' || (S.uo || {}).phase === 'play' || (S.dr || {}).phase === 'play' || (S.st || {}).phase === 'play') && tab === 'home'))) render(); }, 1000);
  // Enter adds your String answer
  app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target && e.target.id === 'st-in') { e.preventDefault(); const b = app.querySelector('[data-act=st-say]'); if (b) b.click(); } });
  app.addEventListener('click', onClick);
  app.addEventListener('change', onChange);
}
function join() {
  if (!prof.name) return;
  joined = true;
  localStorage.setItem('fn-joined-' + ev.code, pid);
  (demo ? sessionStorage : localStorage).setItem('fn-profile', JSON.stringify(prof));
  ev.send({ type: 'join', pid, name: prof.name, av: prof.av, key: key || undefined });
}
function onState(s) {
  S = s;
  if (ev && key) remember(s, key);
  if (joined && !s.players[pid] && !busy) { busy = true; setTimeout(() => { busy = false; if (S && !S.players[pid]) join(); }, 1500); }
  const n = s.now || {}, mine = Object.values(s.confirms || {}).find((c) => c.to === pid);
  const mm = s.mm || {};
  const sig = (n.kind || '') + (n.id || n.seq || n.t || '') + (mine ? mine.from : '') + ((s.ann || [])[0] || {}).id + (mm.phase || '') + (mm.round || '') + ((mm.accNow || {}).id || '') + (((s.uo || {}).cur || {}).id || '') + (((s.dr || {}).cur || {}).id || '') + ((s.st || {}).phase || '') + ((s.st || {}).n || '');
  if (sig !== lastSig) { if (lastSig && joined) { vib([60, 40, 60]); sfx('join'); if (n.kind !== 'ambient' || mine || mm.phase === 'live') tab = 'home'; } lastSig = sig; }
  // Who Did It?: you just found out you're dead
  const myDeath = ((mm.dead || {})[pid] || {}).at || 0;
  if (myDeath && myDeath !== lastDeath) { if (lastDeath !== -1 && joined) { vib([300, 100, 300, 100, 600]); sfx('boo'); tab = 'home'; const how = (mm.dead[pid] || {}).how || {}; bigAlert('💀', "YOU'VE BEEN KILLED", how.t || 'Somebody got you.', 'dead', 6500); notifyBody("💀 You've been killed", how.t || 'Open the app to see how.'); } } lastDeath = myDeath;
  // everybody else: a body was found
  const body = mm.body && mm.body.pid !== pid ? mm.body.at : 0;
  if (body && body !== lastBody && lastBody !== -1 && joined && Date.now() - body < 20000) {
    const who = (s.players[mm.body.pid] || {}).name || 'Somebody', how = ((mm.dead || {})[mm.body.pid] || {}).how || {};
    vib([200, 80, 200, 80, 200]); sfx('boo');
    bigAlert('💀', `${who.toUpperCase()} IS DEAD`, `${how.w ? `Cause of death: ${how.w}. ` : ''}A new clue just dropped. Who did it?${Object.keys(mm.r || {}).length ? ' (Check your secret role.)' : ''}`, 'body', 5000);
    notifyBody(`💀 ${who} has been killed`, 'A new clue just dropped. Who did it?');
  }
  if (body || lastBody === -1) lastBody = body || 0;
  // the Doctor brought somebody back
  const sv = mm.saveFx ? mm.saveFx.at : 0;
  if (sv && sv !== lastSave && lastSave !== -1 && joined && Date.now() - sv < 15000) {
    const who = (s.players[mm.saveFx.pid] || {}).name || 'Somebody';
    vib([80, 60, 80]); sfx('fanfare');
    bigAlert('🩺', mm.saveFx.pid === pid ? 'YOU WERE SAVED!' : mm.saveFx.self ? 'THE DOCTOR WALKED IT OFF' : `${who.toUpperCase()} IS ALIVE!`, mm.saveFx.pid === pid ? "The Doctor brought you back. You're in the game again." : 'The Doctor brought them back. That kill doesn\'t count.', 'saved', 5000);
    notifyBody('🩺 Saved by the Doctor', `${who} is back from the dead.`);
  }
  if (sv || lastSave === -1) lastSave = sv || 0;
  // a meeting was called, or a vote came back
  const vs = mm.vote ? mm.vote.id + mm.vote.stage : '';
  if (vs !== lastVote) {
    if (lastVote !== -1 && joined && mm.vote) {
      const v = mm.vote, nmv = (p) => (s.players[p] || {}).name || 'Somebody';
      if (v.stage === 'talk' && v.kind === 'meet') { vib([200, 100, 200, 100, 200]); sfx('buzz'); bigAlert('🚨', 'MEETING!', `${nmv(v.by)} saw something suspicious. Hear them out, then vote.`, 'meet', 4500); notifyBody('🚨 Meeting!', `${nmv(v.by)} called a meeting.`); }
      if (v.stage === 'vote') { vib([60, 40, 60]); sfx('tick'); }
      if (v.stage === 'result') { const r = v.res || {}; vib(r.out ? [300, 100, 300] : 60); sfx(r.out ? (r.bad ? 'fanfare' : 'wrong') : 'whoosh'); if (r.out) bigAlert('🗳️', `${nmv(r.out).toUpperCase()} IS OUT`, r.bad ? 'And they WERE a killer!' : 'And they were innocent.', r.bad ? 'saved' : 'body', 4500); }
    }
    lastVote = vs;
  }
  // String: buzz when it's your turn, and when somebody throws the red towel
  const sg = s.st || {}, myTurn = sg.phase === 'play' && sg.stage === 'turn' && sg.cur && sg.cur.side === sideOf(sg, pid) ? sg.cur.id : '';
  if (myTurn && myTurn !== lastTurn && joined) { vib([120, 60, 120]); sfx('tick'); tab = 'home'; }
  lastTurn = myTurn;
  const tw = sg.phase === 'play' && sg.ch ? sg.ch.id : '';
  if (tw && tw !== lastTowel && joined) { vib([250, 80, 250]); sfx('buzz'); tab = 'home'; }
  lastTowel = tw;
  if (joined) mmSensors(s, pid, (m) => ev.send({ pid, ...m }));
  render();
}
// a full-screen moment on the phone (a body, your own death); taps through to close
function bigAlert(e, t, sub, cls, ms) {
  document.querySelectorAll('.fn-alert').forEach((x) => x.remove());
  const el = document.createElement('div'); el.className = 'fn-alert ' + (cls || '');
  el.innerHTML = `<div class="e">${e}</div><h2>${esc(t)}</h2><p>${esc(sub || '')}</p><small>tap to close</small>`;
  el.onclick = () => el.remove(); document.body.appendChild(el);
  setTimeout(() => el.remove(), ms || 4500);
  if (document.hidden) { const t0 = document.title; let i = 0; const iv = setInterval(() => { document.title = i++ % 2 ? t0 : '💀 ' + t; if (!document.hidden || i > 40) { clearInterval(iv); document.title = t0; } }, 900); }
}
// ---- running in the background ----
// Guests don't need the app open: everything is saved with the time it happens. Coming back shows what you missed.
// The device running the game (the TV, or the host's phone with no TV) keeps its screen on.
async function keepAwake() { try { if (ev && ev.brain && 'wakeLock' in navigator && document.visibilityState === 'visible' && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { /* not allowed */ } }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  keepAwake();
  if (ev && ev.brain) { ev.brain.onTick(); ev.brain.publish(); }
  if (hiddenAt && Date.now() - hiddenAt > 45000 && S && joined) catchUp(hiddenAt);
  hiddenAt = 0;
});
function catchUp(since) {
  const items = (S.feed || []).filter((f) => f.at > since && !/ \+\d+ · /.test(f.t)).slice(0, 5).reverse();
  const mm = S.mm || {}, me = (mm.dead || {})[pid];
  if (me && me.at > since) return; // your own death already has its own screen
  if (!items.length) return;
  const mins = Math.max(1, Math.round((Date.now() - since) / 60000));
  bigAlert('📡', 'WHILE YOU WERE AWAY', `${mins} min: ` + items.map((f) => f.t).join(' · '), 'away', 7000);
}
setInterval(keepAwake, 15000);
function toast(t) { document.querySelectorAll('.fn-toast').forEach((x) => x.remove()); const el = document.createElement('div'); el.className = 'fn-toast'; el.textContent = t; document.body.appendChild(el); toastT = setTimeout(() => el.remove(), 2600); }

// ---------------- rendering ----------------
// Only touch the page when something changed, and never mid-tap (a redraw under a finger eats the tap).
let lastHtml = '', down = false, pending = false;
document.addEventListener('pointerdown', () => { down = true; }, true);
document.addEventListener('pointerup', () => { setTimeout(() => { down = false; if (pending) { pending = false; render(); } }, 60); }, true);
function paint(html) {
  if (html === lastHtml) return;
  const focus = document.activeElement && document.activeElement.id && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) ? { id: document.activeElement.id, v: document.activeElement.value } : null;
  const keep = {};
  app.querySelectorAll('input[id],textarea[id],select[id]').forEach((el) => { if (el.type !== 'file' && el.type !== 'checkbox') keep[el.id] = el.value; });
  lastHtml = html; app.innerHTML = html;
  for (const [id, v] of Object.entries(keep)) { const el = document.getElementById(id); if (el && v) el.value = v; }
  if (focus) { const el = document.getElementById(focus.id); if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) { /* not text */ } } }
}
function render() {
  if (down) { pending = true; return; }
  if (!S) return;
  if (joined && ev) syncPad(S, pid, (m) => ev.send({ pid, ...m }));
  const s = S, me = s.players[pid];
  document.body.style.setProperty('--world', modeOf(s).color);
  if ((s.kicked || {})[pid]) return paint('<div class="fn-big" style="margin:30vh 16px 0"><div class="e">🚪</div><h2>The host removed you from this event.</h2><p>If that was a mistake, ask them to start a new one.</p></div>');
  if (!joined || !me && !key) return renderJoin(s);
  const rank = leaderboard(s).findIndex((p) => p.pid === pid) + 1;
  const tabs = s.mode === 'opinion' ? [['home', '🔥', 'Game'], ['me', '🙂', 'Me'], ...(key ? [['host', '🎛️', 'Host']] : [])]
    : s.mode === 'killer' ? [['home', '🔪', 'Game'], ['me', '🙂', 'Me'], ...(key ? [['host', '🎛️', 'Host']] : [])]
    : [['home', '🏠', 'Home'], ['missions', '🎯', 'Missions'], ['photos', '📸', 'Photos'], ...(s.mode === 'weekend' ? [['plan', '📅', 'Plan']] : []), ['me', '🙂', 'Me'], ...(key ? [['host', '🎛️', 'Host']] : [])];
  const waitVotes = Object.entries(s.subs || {}).filter(([, x]) => x.st === 'wait' && x.pid !== pid && !(x.up || {})[pid] && !(x.dn || {})[pid]).length;
  const pendApprove = Object.values(s.subs || {}).filter((x) => x.st === 'wait').length;
  paint(`
    <div class="fn-ph">
      <div class="fn-nowbar"><b>${esc(title(s))}</b><span>${me ? `${me.pts || 0} pts${rank ? ` · #${rank}` : ''}` : 'Host'}</span></div>
      <div class="fn-body">${tabHtml(s, me)}</div>
      <nav class="fn-dock">${tabs.map(([k, e, l]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}"><span>${e}</span>${l}${k === 'photos' && waitVotes ? `<i>${waitVotes}</i>` : ''}${k === 'host' && pendApprove ? `<i>${pendApprove}</i>` : ''}</button>`).join('')}</nav>
    </div>`);
  const hp = document.getElementById('hp');
  if (hp) bindHostPanel(hp, (c) => ev.send({ type: 'host', key, pid, ...c }), render);
}
let rsvpMode = null;
function renderJoin(s) {
  const M = modeOf(s);
  const early = s.start && Date.now() < s.start - 60 * 60000;
  if (rsvpMode === null) rsvpMode = !!early;
  const mine = s.guests[pid];
  const when = s.start ? new Date(s.start).toLocaleString([], { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
  const addr = (s.logi.info || {}).address;
  const head = `<div class="fn-logo sm">THE FUNCTION</div><div class="fn-mode">${M.emoji} ${M.title}</div><h1>${esc(title(s))}</h1>${when ? `<div class="fn-when">📅 ${esc(when)}${addr ? `<br>📍 ${esc(addr)}` : ''}</div>` : ''}`;
  if (rsvpMode) {
    paint(`<div class="fn-joinph">${head}
      ${mine && mine.rsvp ? `<div class="fn-big"><h2>${mine.rsvp === 'yes' ? "🎉 You're on the list!" : mine.rsvp === 'maybe' ? '🤔 Marked you as maybe' : '💛 Sorry you can\'t make it'}</h2><p>${mine.rsvp === 'no' ? 'You can change your mind any time.' : 'On the day, open this same link to check in.'}</p>${s.start && mine.rsvp !== 'no' ? `<a class="btn" href="${icsUrl(s)}" download="${esc(title(s))}.ics">📅 Add to my calendar</a>` : ''}</div>` : ''}
      <input id="nm" maxlength="16" placeholder="Your name" value="${esc(prof.name || (mine && mine.name) || '')}" autocomplete="given-name">
      <div class="fn-rsvp">${[['yes', '🎉 Going'], ['maybe', '🤔 Maybe'], ['no', "😢 Can't make it"]].map(([k, l]) => `<button class="btn ${mine && mine.rsvp === k ? 'on' : ''}" data-act="rsvp" data-r="${k}">${l}</button>`).join('')}</div>
      <div class="fn-plus">Bringing anybody? <button class="chip" data-act="plus" data-d="-1">−</button> <b id="plusN">${plusN}</b> <button class="chip" data-act="plus" data-d="1">+</button></div>
      <input id="rnote" maxlength="120" placeholder="Note for the host (food allergies, running late…)" value="${esc((mine && mine.note) || '')}">
      ${(() => { const iv = s.invite || {}; return iv.place || iv.address || (iv.bring || []).length ? `<a class="fn-x" href="${inviteUrl(s.code)}">📍 Full invite: where, who's coming, what to bring</a>` : ''; })()}
      <button class="fn-x" data-act="here">I'm already here → check in</button>
    </div>`);
  } else paint(`<div class="fn-joinph">${head}
    <div class="fn-avpick" data-act="newav">${av({ av: prof.av, name: prof.name }, 96, 'cheer')}<small>tap for a new look</small></div>
    <input id="nm" maxlength="16" placeholder="Your name" value="${esc(prof.name || '')}" autocomplete="given-name">
    <button class="btn big" data-act="join">I'm here! 🎉</button>
    <p class="fn-tiny">No app, no account. Just your name. You'll be on the sign-in list.</p>
    ${s.start ? '<button class="fn-x" data-act="rsvpmode">Not there yet? RSVP instead</button>' : ''}
  </div>`);
  const nm = document.getElementById('nm'); if (nm && !prof.name) setTimeout(() => nm.focus(), 50);
  if (nm) nm.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); app.querySelector('[data-act=join]').click(); } };
}
function tabHtml(s, me) {
  switch (tab) {
    case 'missions': return missionsHtml(s, me);
    case 'photos': return photosHtml(s);
    case 'plan': return planHtml(s, me);
    case 'me': return meHtml(s, me);
    case 'host': return `<div id="hp">${hostPanelHtml(s, { photos, key })}</div>`;
    default: return homeHtml(s, me);
  }
}

// The big card: the ONE thing to do right now.
function homeHtml(s, me) {
  const n = s.now || {};
  const cards = [];
  const drc = ['dr', 'drEnd'].includes(n.kind) ? drPhone(s, pid) : '';
  if (drc) cards.push(drc);
  const stc = !drc && (['st', 'stEnd'].includes(n.kind) || (s.st || {}).phase === 'play') ? stPhone(s, pid) : '';
  if (stc) cards.push(stc);
  const uoc = !drc && !stc && (['uo', 'uoEnd'].includes(n.kind) || s.mode === 'opinion') ? uoPhone(s, pid) : '';
  if (uoc) cards.push(uoc);
  const mmc = n.kind === 'mmEnd' || uoc || drc || stc ? '' : mmPhone(s, pid);
  if (mmc) cards.push(mmc);
  const suc = ['killer', 'opinion'].includes(s.mode) ? '' : suPhone(s, pid);
  const conf = Object.entries(s.confirms || {}).find(([, c]) => c.to === pid);
  if (conf) { const [cid, c] = conf; cards.push(`<div class="fn-big pink"><div class="k">🕵🏾 UNDERCOVER COUSIN</div><h2>Did ${esc(name(s, c.from))} just get you?</h2><p>Their secret mission: <b>${esc(c.t.replace(/^Get .+? to /, ''))}</b></p><div class="fn-2"><button class="btn big" data-act="conf" data-cid="${cid}" data-y="1">😂 Yep, they got me</button><button class="btn navy" data-act="conf" data-cid="${cid}" data-y="0">Nope</button></div></div>`); }
  if (me && s.branches.length && me.branch === undefined) cards.push(`<div class="fn-big"><div class="k">ONE QUICK THING</div><h2>Which side are you on?</h2><div class="fn-opts">${s.branches.map((b, i) => `<button class="btn" style="--c:${BRANCH_COLORS[i % 6]}" data-act="branch" data-i="${i}">${esc(b)}</button>`).join('')}</div></div>`);
  if (me && s.sip.on && !me.drink) cards.push(`<div class="fn-big"><div class="k">🥃 GROWN FOLKS SIP MODE IS ON</div><h3>Are you 21+ and drinking tonight?</h3><p class="fn-tiny">Nobody else sees your answer. Non-drinkers get toasts and water rounds, same points.</p><div class="fn-opts"><button class="btn" data-act="drink" data-y="1">🥃 I'm 21+ and drinking</button><button class="btn" data-act="drink" data-y="0">🧃 Not drinking tonight</button></div></div>`);
  const hd = s.heads; if (hd && !hd.now && hd.at > Date.now() && hd.at - Date.now() < 6 * 60000) cards.push(`<div class="fn-big ann"><div class="k">⏰ HEADS UP</div><h2>${esc(hd.t)} in ${Math.max(1, Math.ceil((hd.at - Date.now()) / 60000))} min</h2></div>`);
  if (n.kind === 'oclock') cards.push(ocCard(s, n, me));
  else if (n.kind === 'mlt') cards.push(mltCard(s, n));
  else if (n.kind === 'tot') cards.push(totCard(s, n));
  else if (n.kind === 'quip') cards.push(quipCard(s, n));
  else if (n.kind === 'flash' || n.kind === 'finale') cards.push(quizCard(s, n));
  else if (n.kind === 'poll') { const v = (n.votes || {})[pid]; cards.push(`<div class="fn-big"><div class="k">📊 HOT TAKE</div><h2>${esc(n.q)}</h2><div class="fn-opts">${n.opts.map((o, i) => `<button class="btn ${v === i ? 'on' : ''}" data-act="poll" data-i="${i}">${esc(o)}</button>`).join('')}</div>${v !== undefined ? '<p class="fn-tiny">Voted! You can change it till it closes.</p>' : '<p class="fn-tiny">+5 for voting</p>'}</div>`); }
  else if (n.kind === 'popup') { const inn = (n.in || {})[pid]; cards.push(`<div class="fn-big"><div class="e">${n.emoji}</div><h2>${esc(n.t)}</h2><p>${esc(n.d)}</p>${n.pts ? (inn ? '<div class="fn-done">✅ You\'re in!</div>' : `<button class="btn big" data-act="imin">🙋🏾 I'm in! (+${n.pts})</button>`) : ''}</div>`); }
  else if (n.kind === 'game') { const wait = Math.ceil((n.at + 9000 - Date.now()) / 1000); cards.push(`<div class="fn-big"><div class="e">🎬</div><h2>GENERATIONS is on!</h2><p>The game show is starting on the TV.</p>${wait > 0 ? `<div class="btn big" style="opacity:.6">Getting the TV ready… ${wait}</div>` : `<a class="btn big" href="play.html?room=${n.gcode}&name=${encodeURIComponent(prof.name)}&event=${s.code}&go=1${demo ? '&demo' : ''}">📱 Join the game</a>`}</div>`); }
  else if (n.kind === 'awards') { const mine = n.list.filter((a) => a.pid === pid); cards.push(`<div class="fn-big"><div class="k">🏆 THE AWARDS</div>${mine.length ? `<h2>You won ${mine.map((a) => `${a.emoji} ${esc(a.t)}`).join(' and ')}!</h2>` : '<h2>Give it up for the winners!</h2>'}<div class="fn-awl">${n.list.map((a) => `<div>${a.emoji} <b>${esc(a.t)}</b> ${esc(a.name)}</div>`).join('')}</div><a class="btn" href="${yearbookUrl(s.code)}">📖 Open the Yearbook</a><button class="btn navy sm fn-share" data-act="share-aw">📤 Share the results</button></div>`); }
  else if (n.kind === 'mmEnd') cards.push(mmPhone(s, pid));
  else if (n.kind === 'finaleEnd') cards.push('<div class="fn-big"><div class="e">🎙️</div><h2>That\'s the Family Finale!</h2><p>Scores are on the TV.</p></div>');
  const a = (s.ann || [])[0];
  if (a && Date.now() - a.at < 120000) cards.push(`<div class="fn-big ann"><div class="k">📣 FROM THE HOST · ${ago(a.at)}</div><h2>${esc(a.t)}</h2></div>`);
  // during Who Did It? at a party, the usual missions still sit underneath
  if (suc) cards.push(suc);
  const pc = joined ? pushCard(s.code, pid) : '';
  if (pc) cards.push(pc);
  if (!['killer', 'opinion'].includes(s.mode) && !suc && (!cards.length || (cards.length === 1 && mmc))) { cards.push(idleCard(s, me)); cards.push(uoSubmitCard(s, pid, true)); }
  // what's next, always small underneath
  const nxt = nextUp(s);
  const live = (s.feed || []).slice(0, 4);
  return `${cards.join('')}
    ${nxt ? `<div class="fn-mini">📅 Next: <b>${esc(nxt.t)}</b> · ${nxt.day === 'Tonight' ? '' : esc(nxt.day)} ${fmtTime(nxt.time)}${nxt.where ? ` @ ${esc(nxt.where)}` : ''}</div>` : ''}
    <div class="fn-reacts">${['🔥', '😂', '👏🏾', '💯', '🙌🏾', '❤️'].map((e) => `<button data-act="react" data-e="${e}">${e}</button>`).join('')}</div>
    ${live.length ? `<div class="fn-l">📡 What's happening</div><div class="fn-live">${live.map((f) => `<div>${esc(f.t)}<small>${ago(f.at)}</small></div>`).join('')}</div>` : ''}`;
}
function idleCard(s, me) {
  // never idle: vote on a photo, do your secret mission, or pick up a mission
  const v = Object.entries(s.subs || {}).find(([, x]) => x.st === 'wait' && x.pid !== pid && !(x.up || {})[pid] && !(x.dn || {})[pid]);
  if (v) return voteCard(s, v[0], v[1], true);
  const sec = s.secrets[pid];
  const todo = MISSIONS.filter((m) => !(me && me.done && me.done[m.id]));
  const pickM = todo[Math.floor(Date.now() / 60000) % Math.max(1, todo.length)];
  if (me && !me.signed && Math.floor(Date.now() / 90000) % 3 === 0) return `<div class="fn-big"><div class="k">✍🏾 SIGN THE GUESTBOOK · +5</div><h3>Leave a message for the host or the family</h3><textarea id="bk" rows="3" maxlength="200" placeholder="Happy 80th Big Mama! Love, Ray"></textarea><button class="btn big" data-act="book">Sign it</button></div>`;
  return `<div class="fn-big">
    ${sec ? `<div class="k">🕵🏾 YOUR SECRET MISSION</div><h2>${esc(sec.t)}</h2><p class="fn-tiny">Keep it on the low. When they do it, tap below and they confirm on their phone. +40</p><button class="btn big" data-act="secret">✅ I did it!</button>` : '<div class="k">🎉 YOU\'RE IN</div><h2>Your secret mission shows up once 3 people are here.</h2>'}
  </div>
  ${pickM ? `<div class="fn-big soft" data-act="mission" data-mid="${pickM.id}"><div class="k">🎯 TRY THIS MISSION · +${pickM.pts}</div><h3>${pickM.kind === 'photo' ? '📸' : '🙌🏾'} ${esc(pickM.t)}</h3><p>${esc(pickM.d)}</p></div>` : ''}`;
}
function quizCard(s, n) {
  const now = Date.now(), reading = now < n.openAt, mineA = (n.answers || {})[pid], a = n.reveal ? dec(n.a) : -1;
  const left = Math.max(0, Math.ceil(((reading ? n.openAt : n.closeAt) - now) / 1000));
  return `<div class="fn-big quiz"><div class="k">${n.kind === 'finale' ? `🎙️ FAMILY FINALE ${n.n}/${n.of}` : '⚡ FLASH QUIZ'}</div>
    <h3>${esc(n.q)}</h3>
    ${reading ? `<div class="fn-readbar"><i style="animation-duration:${n.openAt - now}ms"></i></div><p class="fn-tiny">👀 Read it… answers open in ${left}</p>` : ''}
    <div class="fn-ans ${reading ? 'reading' : ''}">${n.ch.map((c, i) => `<button class="${mineA === i ? 'mine' : ''} ${n.reveal ? (i === a ? 'right' : 'dim') : ''}" data-act="ans" data-i="${i}" ${reading || mineA !== undefined || n.reveal ? 'disabled' : ''}><span>${'ABCD'[i]}</span>${esc(c)}</button>`).join('')}</div>
    ${n.reveal ? `<div class="fn-done">${mineA === a ? '🧠 You got it!' : mineA === undefined ? 'Too slow this time!' : 'Not this time!'}</div>` : !reading ? `<p class="fn-tiny">${mineA !== undefined ? 'Locked in!' : `${left}s left`}</p>` : ''}
  </div>`;
}
function voteCard(s, sid, x, idle) {
  const mi = mission(x.mid) || {};
  return `<div class="fn-big vote"><div class="k">👍🏾 ${idle ? 'QUICK VOTE · +2' : 'VOTE'}</div><h3>${esc(name(s, x.pid))}: ${esc(mi.t || '')}</h3>
    ${x.media ? (photos[x.media] ? `<img class="fn-img" src="${photos[x.media]}" alt="">` : '<div class="fn-imgph">📸 photo loading…</div>') : `<div class="fn-txt">${esc(x.text || 'Says they did it. Did they?')}</div>`}
    <p class="fn-tiny">${esc(mi.d || '')}</p>
    <div class="fn-2"><button class="btn big" data-act="vote" data-sid="${sid}" data-v="1">👍🏾 Legit</button><button class="btn navy" data-act="vote" data-sid="${sid}" data-v="-1">👎🏾 Nah</button></div></div>`;
}
function missionsHtml(s, me) {
  if (open) return missionDo(s, me, open);
  const sec = s.secrets[pid];
  const status = (m) => (me && me.done && me.done[m.id] ? 'done' : Object.values(s.subs || {}).some((x) => x.pid === pid && x.mid === m.id && x.st === 'wait') ? 'wait' : '');
  const rows = (kind, label) => `<div class="fn-l">${label}</div>${MISSIONS.filter((m) => m.kind === kind).map((m) => { const st = status(m); return `<button class="fn-m ${st}" data-act="mission" data-mid="${m.id}"><b>${esc(m.t)}</b><span>${esc(m.d)}</span><i>${st === 'done' ? '✅' : st === 'wait' ? '⏳ voting' : '+' + m.pts}</i></button>`; }).join('')}`;
  return `
    ${sec ? `<div class="fn-big pink"><div class="k">🕵🏾 YOUR SECRET MISSION · +40</div><h3>${esc(sec.t)}</h3><div class="fn-2"><button class="btn" data-act="secret">✅ I did it!</button><button class="btn navy sm" data-act="secretskip">🔄 New one</button></div></div>` : ''}
    <button class="fn-m story" data-act="story"><b>🎙️ Story Booth</b><span>Interview an elder. Their story could end up in the Family Finale.</span><i>+25</i></button>
    ${rows('photo', '📸 Photo missions')}${rows('chat', '💬 Talk to somebody')}${rows('move', '🙌🏾 Do it in person')}`;
}
function missionDo(s, me, mid) {
  if (mid === 'story') {
    const pr = STORY_PROMPTS[Math.floor(Math.random() * STORY_PROMPTS.length)];
    return `<div class="fn-big"><div class="k">🎙️ STORY BOOTH · +25</div><h3>Sit with an elder and ask them:</h3>
      <select id="st-p">${STORY_PROMPTS.map((p) => `<option ${p === pr ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
      <input id="st-e" maxlength="30" placeholder="Who are you interviewing? (Big Mama, Uncle Ray…)">
      <textarea id="st-t" rows="6" maxlength="600" placeholder="Write down what they say. Tip: tap the 🎤 on your keyboard to talk instead of type."></textarea>
      <div class="fn-2"><button class="btn big" data-act="storysend">Save the story</button><button class="btn navy" data-act="close">Cancel</button></div></div>`;
  }
  const m = MISSIONS.find((x) => x.id === mid); if (!m) { open = null; return ''; }
  const done = me && me.done && me.done[m.id];
  return `<div class="fn-big"><div class="k">${m.kind === 'photo' ? '📸 PHOTO MISSION' : m.kind === 'chat' ? '💬 TALK MISSION' : '🙌🏾 IN-PERSON MISSION'} · +${m.pts}</div><h2>${esc(m.t)}</h2><p>${esc(m.d)}</p>
    ${done ? '<div class="fn-done">✅ Done! The room approved it.</div>' : m.kind === 'photo'
      ? `<label class="btn big fn-cam">📷 Take or pick a photo<input type="file" accept="image/*" capture="environment" id="ph-in" hidden></label><p class="fn-tiny">The room votes 👍🏾 to approve it.</p>`
      : `<textarea id="mt" rows="3" maxlength="240" placeholder="${m.kind === 'chat' ? 'Type what you found out' : 'Tell us what you did (optional)'}"></textarea><button class="btn big" data-act="send" data-mid="${m.id}">Send it in</button>`}
    <button class="btn navy sm" data-act="close">← All missions</button></div>`;
}
function photosHtml(s) {
  const waiting = Object.entries(s.subs || {}).filter(([, x]) => x.st === 'wait' && x.pid !== pid);
  const mineW = Object.values(s.subs || {}).filter((x) => x.st === 'wait' && x.pid === pid);
  const ok = Object.values(s.subs || {}).filter((x) => x.st === 'ok' && x.media && photos[x.media]).sort((a, b) => b.at - a.at);
  return `${waiting.map(([sid, x]) => ((x.up || {})[pid] || (x.dn || {})[pid] ? '' : voteCard(s, sid, x))).join('')}
    ${mineW.length ? `<div class="fn-mini">⏳ ${mineW.length} of yours waiting for votes</div>` : ''}
    <div class="fn-l">📸 The photo wall</div>
    <div class="fn-grid">${ok.map((x) => `<figure><img src="${photos[x.media]}" alt=""><figcaption>${esc(name(s, x.pid))}</figcaption></figure>`).join('') || '<p class="fn-tiny">No photos yet. Do a photo mission!</p>'}</div>`;
}
function planHtml(s, me) {
  const L = s.logi, day = todayDay();
  const days = DAYS.filter((d) => s.sched.some((x) => x.day === d));
  const myBr = myMatches(s);
  return `
    ${myBr.map((b) => `<div class="fn-big"><div class="k">🏅 YOU'RE UP · ${esc(b.title)}</div><h3>Table ${b.m.table}: ${esc(b.m.a)} vs ${esc(b.m.b)}</h3><p class="fn-tiny">When it's over, tap the winner:</p><div class="fn-2"><button class="btn" data-act="bwin" data-bid="${b.bid}" data-r="${b.r}" data-m="${b.mi}" data-w="a">${esc(b.m.a)}</button><button class="btn" data-act="bwin" data-bid="${b.bid}" data-r="${b.r}" data-m="${b.mi}" data-w="b">${esc(b.m.b)}</button></div>${b.game !== 'other' ? `<a class="btn navy sm" href="${b.game}.html?event=${s.code}">Play it on phones</a>` : ''}</div>`).join('')}
    ${s.ann.length ? `<div class="fn-l">📣 Announcements</div>${s.ann.slice(0, 3).map((a) => `<div class="fn-mini">${esc(a.t)} <small>${ago(a.at)}</small></div>`).join('')}` : ''}
    <div class="fn-l">📅 Schedule</div>
    ${days.map((d) => `<div class="fn-day ${d === day ? 'today' : ''}"><b>${d}${s.themes[d] ? ` · ${esc(s.themes[d])}` : ''}</b>${s.sched.filter((x) => x.day === d).map((x) => `<div><span>${fmtTime(x.time)}</span>${esc(x.t)}${x.where ? ` <small>@ ${esc(x.where)}</small>` : ''}</div>`).join('')}</div>`).join('') || '<p class="fn-tiny">The host hasn\'t posted the schedule yet.</p>'}
    ${L.info.address || L.info.wifi || L.info.notes ? `<div class="fn-l">📍 The place</div><div class="fn-info">${L.info.address ? `<a href="https://maps.google.com/?q=${encodeURIComponent(L.info.address)}" target="_blank" rel="noopener">📍 ${esc(L.info.address)}</a>` : ''}${L.info.wifi ? `<div>📶 ${esc(L.info.wifi)}</div>` : ''}${L.info.notes ? `<div>📝 ${esc(L.info.notes)}</div>` : ''}</div>` : ''}
    ${L.rooms.length ? `<div class="fn-l">🛏️ Rooms</div>${L.rooms.map((x) => `<div class="fn-li"><b>${esc(x.name)}</b> ${esc(x.who || '')}</div>`).join('')}` : ''}
    ${L.meals.length ? `<div class="fn-l">🍽️ Meals</div>${L.meals.map((x) => `<div class="fn-li"><b>${esc(x.day || '')} ${esc(x.time || '')}</b> ${esc(x.what)}${x.cook ? ` · ${esc(x.cook)} cooking` : ''}</div>`).join('')}` : ''}
    ${L.rides.length ? `<div class="fn-l">🚗 Rides</div>${L.rides.map((x) => `<div class="fn-li"><b>${esc(x.driver)}</b> from ${esc(x.from || '?')} · ${x.who.length}/${esc(x.seats || 4)} <small>${x.who.map((q) => esc(name(s, q))).join(', ')}</small><button class="chip ${x.who.includes(pid) ? 'on' : ''}" data-act="claim" data-list="rides" data-id="${x.id}">${x.who.includes(pid) ? 'Riding ✓' : 'Ride'}</button></div>`).join('')}` : ''}
    ${kittyHtml(s, pid)}
    ${L.signups.length ? `<div class="fn-l">📝 Sign-ups</div>${L.signups.map((x) => `<div class="fn-li"><b>${esc(x.item)}</b> ${x.who.length}/${esc(x.need || 1)} <small>${x.who.map((q) => esc(name(s, q))).join(', ')}</small><button class="chip ${x.who.includes(pid) ? 'on' : ''}" data-act="claim" data-list="signups" data-id="${x.id}">${x.who.includes(pid) ? 'Got it ✓' : 'I got it'}</button></div>`).join('')}` : ''}
    ${s.brackets.length ? `<div class="fn-l">🏅 Brackets</div>${s.brackets.map((b) => `<div class="fn-li"><b>${esc(b.title || gameName(b.game))}</b> ${b.champ ? `🏆 ${esc(b.champ)}` : `round ${b.rounds.findIndex((r) => r.some((m) => !m.w && (m.a || m.b))) + 1} of ${b.rounds.length}`}</div>`).join('')}` : ''}`;
}
function meHtml(s, me) {
  const L = leaderboard(s);
  return `<div class="fn-big"><div class="fn-me">${av(me || prof, 72, 'cheer')}<div><h2>${esc(prof.name)}</h2><p>${me ? me.pts || 0 : 0} points · #${L.findIndex((p) => p.pid === pid) + 1} of ${L.length}</p>${me && s.branches[me.branch] !== undefined ? `<span class="chip">${esc(s.branches[me.branch])}</span>` : ''}</div></div>
    <div class="fn-stats">${[['📸', 'photos'], ['🕵🏾', 'spy'], ['🧠', 'brain'], ['🎙️', 'story'], ['👍🏾', 'judge'], ['🏆', 'champ'], ['🔪', 'kill'], ['🔍', 'det'], ['🔮', 'read'], ['🏝️', 'island'], ['🌶️', 'hot'], ['🎨', 'artist']].map(([e, k]) => `<span>${e} <b>${((me || {}).st || {})[k] || 0}</b></span>`).join('')}</div></div>
    ${s.branches.length ? `<div class="fn-l">🏆 ${s.mode === 'weekend' ? 'Family Cup' : 'Sides'}</div>${cupStandings(s).map((c) => `<div class="fn-li"><b style="color:${BRANCH_COLORS[c.i % 6]}">${esc(c.name)}</b> ${c.pts} pts · ${c.n} people</div>`).join('')}` : ''}
    <div class="fn-l">🏆 Leaderboard</div>${L.slice(0, 12).map((p, i) => `<div class="fn-li ${p.pid === pid ? 'me' : ''}">${i + 1}. ${esc(p.name)} <b>${p.pts || 0}</b></div>`).join('')}
    <div class="fn-l">✍🏾 Guestbook</div>
    <div class="fn-big"><textarea id="bk" rows="2" maxlength="200" placeholder="Leave a message for the host or the family"></textarea><button class="btn" data-act="book">Sign the guestbook</button>${(s.book || []).filter((b) => b.pid === pid).map((b) => `<p class="fn-tiny">"${esc(b.t)}"</p>`).join('')}</div>
    <div class="fn-l">Settings</div>
    ${s.sip.on ? `<div class="fn-li">🥃 Sip Mode: <b>${me && me.drink === 'yes' ? '21+ and drinking' : 'not drinking'}</b>${me && me.drink === 'yes' ? ` · ${(s.sip.n || {})[pid] || 0} of ${s.sip.cap} tonight` : ''}<button class="chip" data-act="drink" data-y="${me && me.drink === 'yes' ? '0' : '1'}">${me && me.drink === 'yes' ? 'Switch to not drinking' : "I'm 21+ and drinking"}</button></div>` : ''}
    <label class="fn-tog"><input type="checkbox" data-act="big" ${bigText ? 'checked' : ''}> Big text</label>
    <div class="fn-row"><input id="rn" maxlength="16" value="${esc(prof.name)}"><button class="btn sm" data-act="rename">Change name</button></div>
    <p><a class="btn navy sm" href="${yearbookUrl(s.code)}">📖 Yearbook</a></p>`;
}

// ---------------- actions ----------------
async function onClick(e) {
  const t = e.target.closest('[data-tab],[data-act]'); if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; open = null; render(); window.scrollTo(0, 0); return; }
  const d = t.dataset, a = d.act;
  const send = (m) => ev.send({ pid, ...m });
  switch (a) {
    case 'join': { const v = (document.getElementById('nm') || {}).value || ''; if (!v.trim()) { toast('Type your name first'); return; } prof.name = v.trim().slice(0, 16); join(); vib(30); sfx('join'); render(); break; }
    case 'newav': prof.av = randomAvatar(); render(); break;
    case 'rsvp': { const v = (document.getElementById('nm') || {}).value || ''; if (!v.trim()) { toast('Type your name first'); return; } prof.name = v.trim().slice(0, 16); (demo ? sessionStorage : localStorage).setItem('fn-profile', JSON.stringify(prof)); ev.send({ type: 'rsvp', pid, name: prof.name, rsvp: d.r, plus: plusN, note: (document.getElementById('rnote') || {}).value || '' }); toast(d.r === 'no' ? 'Got it 💛' : "🎉 You're on the list"); break; }
    case 'plus': plusN = Math.max(0, Math.min(6, plusN + +d.d)); { const el = document.getElementById('plusN'); if (el) el.textContent = plusN; } lastHtml = ''; break;
    case 'here': rsvpMode = false; lastHtml = ''; render(); break;
    case 'rsvpmode': rsvpMode = true; lastHtml = ''; render(); break;
    case 'drink': send({ type: 'drink', yes: d.y === '1', age: d.y === '1' }); break;
    case 'oc': send({ type: 'oc', ans: d.a }); vib(30); break;
    case 'mlt': send({ type: 'mlt', target: d.t }); vib(20); S.now.votes = { ...(S.now.votes || {}), [pid]: d.t }; render(); break;
    case 'tot': send({ type: 'tot', i: +d.i }); vib(20); S.now.votes = { ...(S.now.votes || {}), [pid]: +d.i }; render(); break;
    case 'quipsend': { const t = (document.getElementById('qp') || {}).value || ''; if (t.trim().length < 2) { toast('Write something funny first'); return; } send({ type: 'quip', text: t.trim() }); S.now.answers = { ...(S.now.answers || {}), [pid]: t.trim() }; render(); break; }
    case 'quipvote': send({ type: 'quip', vote: +d.i }); vib(20); S.now.votes = { ...(S.now.votes || {}), [pid]: +d.i }; render(); break;
    case 'book': { const t = (document.getElementById('bk') || {}).value || ''; if (t.trim().length < 2) { toast('Write a message first'); return; } send({ type: 'book', msg: t.trim() }); document.getElementById('bk').value = ''; toast('✍🏾 Signed! Thank you'); break; }
    case 'conf': send({ type: 'confirm', cid: d.cid, yes: d.y === '1' }); break;
    case 'branch': send({ type: 'branch', i: +d.i }); break;
    case 'poll': send({ type: 'poll', i: +d.i }); vib(20); break;
    case 'imin': send({ type: 'imin' }); vib(30); break;
    case 'ans': send({ type: 'flash', i: +d.i }); vib(30); S.now.answers = { ...(S.now.answers || {}), [pid]: +d.i }; render(); break;
    case 'react': send({ type: 'react', e: d.e }); t.classList.add('pop'); setTimeout(() => t.classList.remove('pop'), 300); break;
    case 'vote': send({ type: 'vote', sid: d.sid, v: +d.v }); vib(20); toast(+d.v > 0 ? '👍🏾 Voted' : '👎🏾 Voted'); break;
    case 'secret': send({ type: 'secretDone' }); toast('🕵🏾 Sent! They confirm on their phone.'); break;
    case 'secretskip': send({ type: 'secretSkip' }); break;
    case 'mission': tab = 'missions'; open = d.mid; render(); break;
    case 'story': tab = 'missions'; open = 'story'; render(); break;
    case 'close': open = null; render(); break;
    case 'send': { const txt = (document.getElementById('mt') || {}).value || ''; const m = MISSIONS.find((x) => x.id === d.mid); if (m.kind === 'chat' && txt.trim().length < 3) { toast('Type what you found out'); return; } send({ type: 'sub', mid: d.mid, text: txt.trim() }); open = null; toast('✅ Sent in! The room votes on it.'); render(); break; }
    case 'storysend': { const tx = document.getElementById('st-t').value.trim(); if (tx.length < 10) { toast('Write down a little more of the story'); return; } send({ type: 'story', elder: document.getElementById('st-e').value.trim() || 'An elder', prompt: document.getElementById('st-p').value, text: tx }); open = null; toast('🎙️ Story saved. +25'); render(); break; }
    case 'claim': send({ type: 'claim', list: d.list, id: d.id }); break;
    case 'bwin': send({ type: 'bwin', bid: d.bid, r: +d.r, m: +d.m, w: d.w }); toast('🏅 Winner reported'); break;
    case 'push-on': { toast('🔔 Turning on alerts…'); const r = await enablePush(ev.T, S.code, pid); toast(r === 'on' ? '🔔 Alerts are on' : r === 'blocked' ? 'Alerts are blocked. Allow notifications for this site in your settings.' : "Alerts couldn't turn on here."); render(); break; }
    case 'push-ios-ok': localStorage.setItem('fn-push-ios-seen', '1'); render(); break;
    default: if (a && a.startsWith('su-')) suClick(a, d, send, toast, render); else if (a && a.startsWith('mm-')) mmClick(a, d, send, toast, render); else if (a && a.startsWith('uo-')) uoClick(a, d, send, toast, render); else if (a && a.startsWith('st-')) stClick(a, d, send, toast, render); else if (a && a.startsWith('kt-')) kittyClick(a, d, send, toast, render); else if (a && a.startsWith('dr-')) drClick(a, d, send, toast, render); else if (a && a.startsWith('share-')) { const o = cardFor(a.slice(6), S, pid); if (o) { toast('📤 Making your card…'); shareCard(o, S).then((r) => { if (r === 'downloaded') toast('📥 Saved to your phone'); }); } } break;
    case 'rename': { const v = document.getElementById('rn').value.trim(); if (v) { prof.name = v.slice(0, 16); join(); toast('Name changed'); } break; }
  }
}
async function onChange(e) {
  if (e.target.id === 'ph-in' && e.target.files && e.target.files[0]) {
    const m = MISSIONS.find((x) => x.id === open);
    toast('📸 Sending…');
    try {
      const img = await shrinkPhoto(e.target.files[0]);
      const mid = uid(10);
      await ev.T.sendChat({ kind: 'photo', mid, img, pid, name: prof.name });
      ev.send({ pid, type: 'sub', mid: m.id, media: mid });
      open = null; toast('✅ Photo sent! The room votes on it.'); render();
    } catch (err) { toast('That photo didn\'t work. Try another.'); }
  }
  if (e.target.dataset && e.target.dataset.mmPhoto !== undefined) mmPhotoKill(e.target, pid, ev.T, shrinkPhoto, (m) => ev.send({ pid, ...m }), toast, render);
  if (e.target.dataset.act === 'big') { bigText = e.target.checked; localStorage.setItem('fn-big', bigText ? '1' : '0'); document.body.classList.toggle('big', bigText); }
}

// ---------------- helpers ----------------
function name(s, p) { return (s.players[p] || {}).name || 'Somebody'; }
function nextUp(s) {
  const day = todayDay(), now = new Date(), hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return s.sched.find((x) => !x.done && ((x.day === 'Tonight' && x.time >= hhmm) || dayIx(x.day) > dayIx(day) || (x.day === day && x.time >= hhmm))) || null;
}
function myMatches(s) {
  const me = (s.players[pid] || {}).name; if (!me) return [];
  const out = [];
  for (const b of s.brackets) b.rounds.forEach((r, ri) => r.forEach((m, mi) => {
    if (m.a && m.b && !m.w && [m.a, m.b].some((e) => e.split(/\s*&\s*|\s*\/\s*|,\s*/).map((x) => x.trim().toLowerCase()).includes(me.toLowerCase()))) out.push({ bid: b.id, title: b.title || gameName(b.game), game: b.game, r: ri, mi, m });
  }));
  return out;
}
window.FNG = { get ev() { return ev; }, get s() { return S; }, pid };
void isNarrow;

// ---------------- new cards: O'Clock, Most Likely To, This or That, Answer Off ----------------
function ocCard(s, n, me) {
  const mine = (n.res || {})[pid], left = Math.max(0, Math.ceil((n.until - Date.now()) / 1000));
  if (mine) return `<div class="fn-big"><div class="e">${n.emoji}</div><h2>${mine === 'drank' ? '🥃 Cheers!' : mine === 'water' ? '💧 Water it is. Smart.' : mine === 'pass' ? 'All good. Sit this one out.' : "🙌🏾 You're in!"}</h2>${n.sip ? '<p class="fn-tiny">Pace yourself. Grab a water between rounds. Never drink and drive.</p>' : ''}</div>`;
  if (n.sip) {
    const cap = s.sip.cap, used = (s.sip.n || {})[pid] || 0, canDrink = me && me.drink === 'yes' && used < cap;
    return `<div class="fn-big pink"><div class="e">${n.emoji}</div><h2>${esc(n.t)}</h2>
      ${canDrink ? `<p>${used} of ${cap} tonight. Pace yourself.</p><div class="fn-opts"><button class="btn big" data-act="oc" data-a="drank">🥃 Took my shot</button><button class="btn" data-act="oc" data-a="water">💧 Water instead</button><button class="btn" data-act="oc" data-a="pass">Pass</button></div>`
        : `<p>${me && me.drink === 'yes' ? "You've hit tonight's limit. Water from here on 💧" : 'Raise whatever you\'re drinking!'}</p><div class="fn-opts"><button class="btn big" data-act="oc" data-a="water">${me && me.drink === 'yes' ? '💧 Water round' : '🧃 Cheers!'}</button></div>`}
      <p class="fn-tiny">🫶🏾 21+ only. Nobody has to drink. Never drink and drive. ${left}s</p></div>`;
  }
  return `<div class="fn-big"><div class="e">${n.emoji}</div><h2>${esc(n.t)}</h2><p>${esc(n.d)}</p><button class="btn big" data-act="oc" data-a="in">🙌🏾 On it! (+5)</button></div>`;
}
function mltCard(s, n) {
  const v = (n.votes || {})[pid];
  if (n.reveal) { const top = n.top || []; return `<div class="fn-big"><div class="k">🫵🏾 THE ROOM HAS SPOKEN</div><h3>${esc(n.q)}</h3><h2>${top.length ? top.map((t) => esc(name(s, t))).join(' & ') : 'Nobody!'}</h2>${top.includes(v) ? '<div class="fn-done">+10, you called it!</div>' : ''}${top.includes(pid) ? '<p>That\'s you 😂 +5 for being a good sport</p>' : ''}</div>`; }
  const others = Object.entries(s.players || {}).filter(([q]) => q !== pid);
  return `<div class="fn-big"><div class="k">🫵🏾 MOST LIKELY TO · pick someone</div><h3>${esc(n.q)}</h3><div class="fn-pgrid">${others.map(([q, p]) => `<button class="${v === q ? 'on' : ''}" data-act="mlt" data-t="${q}">${av(p, 44)}<span>${esc(p.name)}</span></button>`).join('')}</div><p class="fn-tiny">Vote with the room for +10.</p></div>`;
}
function totCard(s, n) {
  if (n.done) return '<div class="fn-big"><div class="e">↔️</div><h2>That\'s This or That!</h2><p>Results are on the TV.</p></div>';
  const q = n.qs[n.i] || ['', '']; const v = (n.votes || {})[pid]; const r = n.between ? (n.res || [])[n.i] : null;
  return `<div class="fn-big"><div class="k">↔️ THIS OR THAT · ${n.i + 1} of ${n.qs.length}</div>${r ? `<h3>${r[0] === r[1] ? "It's a tie!" : `The room picked ${esc(q[r[0] > r[1] ? 0 : 1])}`}</h3>${v !== undefined && r[0] !== r[1] && v === (r[0] > r[1] ? 0 : 1) ? '<div class="fn-done">+5, you matched!</div>' : ''}` : `<div class="fn-tot2"><button class="${v === 0 ? 'on' : ''}" data-act="tot" data-i="0">${esc(q[0])}</button><i>or</i><button class="${v === 1 ? 'on' : ''}" data-act="tot" data-i="1">${esc(q[1])}</button></div><p class="fn-tiny">Match the majority for +5</p>`}</div>`;
}
function quipCard(s, n) {
  if (n.stage === 'write') {
    const mine = (n.answers || {})[pid];
    return `<div class="fn-big"><div class="k">😂 ANSWER OFF</div><h3>${esc(n.q)}</h3>${mine ? `<div class="fn-done">Sent! "${esc(mine)}"</div><p class="fn-tiny">Waiting on everybody else…</p>` : '<textarea id="qp" rows="2" maxlength="90" placeholder="Your funniest answer"></textarea><button class="btn big" data-act="quipsend">Send it</button><p class="fn-tiny">Nobody sees who wrote what until the end.</p>'}</div>`;
  }
  if (n.stage === 'vote') {
    const v = (n.votes || {})[pid];
    return `<div class="fn-big"><div class="k">😂 VOTE FOR THE FUNNIEST</div><h3>${esc(n.q)}</h3><div class="fn-opts">${n.list.map((x, i) => (x.by === pid ? `<div class="fn-mine">✍🏾 ${esc(x.t)} <small>(yours)</small></div>` : `<button class="btn ${v === i ? 'on' : ''}" data-act="quipvote" data-i="${i}">${esc(x.t)}</button>`)).join('')}</div></div>`;
  }
  const L = n.list.slice().sort((a, b) => (b.v || 0) - (a.v || 0)); const me = L.find((x) => x.by === pid);
  return `<div class="fn-big"><div class="k">😂 ANSWER OFF · WINNER</div><h3>"${esc(L[0] ? L[0].t : '')}"</h3><p>by ${esc(L[0] ? name(s, L[0].by) : '')}</p>${me ? `<p class="fn-tiny">Yours got ${me.v || 0} vote${me.v === 1 ? '' : 's'}.</p>` : ''}</div>`;
}
function icsUrl(s) {
  const f = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = s.start + 4 * 3600000;
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Function//EN', 'BEGIN:VEVENT', `UID:${s.code}@thefunction`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(s.start)}`, `DTEND:${f(end)}`, `SUMMARY:${title(s)}`, `LOCATION:${((s.logi.info || {}).address || '').replace(/[,;]/g, ' ')}`, `DESCRIPTION:Join on your phone: ${location.href.split('?')[0]}?e=${s.code}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
}

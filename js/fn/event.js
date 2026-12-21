// THE FUNCTION: the TV screen for Party Room and The Weekend.
import { openEvent, QS, remember } from './client.js';
import { hostPanelHtml, bindHostPanel, nowLabel } from './hostpanel.js';
import { esc, av, qrSvg, guestUrl, hostPhoneUrl, yearbookUrl, title, modeOf, mission, photoStore, fmtTime, todayDay } from './ui.js';
import { leaderboard, cupStandings, dec, gameName, dayIx } from './brain.js';
import { MISSIONS, SIP_RESP } from './data.js';
import { BRANCH_COLORS } from './data.js';
import { sfx, unlockAudio } from '../audio.js';
import { confetti } from '../fx.js';
import { mmTvPanel, mmTvOverlay, mmTvEnd } from './murderui.js';
import { suTvPanel } from './setupui.js';
import { uoTvLobby, uoTvLive, uoTvEnd } from './opinionui.js';
import { stTvLive, stTvEnd } from './stringui.js';
import { rsvpCounts } from './rsvp.js';
import { drTv, drTvEnd } from './drawui.js';

const app = document.getElementById('app');
let ev = null, S = null, photos = {}, panel = 0, drawer = false, lastNow = '', lastAnn = '', facts = [], lastBody = -1, lastAcc = '', lastUo = '', lastSt = '';
const PANELS = ['board', 'photos', 'here', 'missions', 'next', 'book', 'fact'];

boot();
async function boot() {
  document.addEventListener('pointerdown', () => unlockAudio(), { once: true });
  const create = QS.get('new');
  app.innerHTML = '<div class="fn-load">🎉 Setting up…</div>';
  try {
    if (create) {
      ev = await openEvent({ create: { mode: ['weekend', 'killer', 'opinion'].includes(create) ? create : 'party', name: (QS.get('name') || '').slice(0, 40), branches: (QS.get('sides') || '').split('|').map((x) => x.trim()).filter(Boolean) }, onState });
      if (QS.get('game') === 'setup') ev.send({ type: 'host', key: ev.key, cmd: 'su', op: 'auto' });
      if (QS.get('game') === 'string') ev.send({ type: 'host', key: ev.key, cmd: 'st', op: 'lobby' });
      history.replaceState(null, '', `event.html?e=${ev.code}${/[?&]demo\b/.test(location.search) ? '&demo' : ''}`);
    } else {
      const code = (QS.get('e') || '').toUpperCase();
      const key = QS.get('k') || localStorage.getItem('fn-key-' + code) || '';
      if (QS.get('k')) localStorage.setItem('fn-key-' + code, QS.get('k'));
      ev = await openEvent({ code, key, takeover: QS.get('tv') === '1', onState });
      if (ev.notFound) { app.innerHTML = `<div class="fn-load">Couldn't find event <b>${esc(code)}</b>. <a href="index.html">Start one →</a></div>`; return; }
    }
  } catch (e) { app.innerHTML = `<div class="fn-load">Something went wrong: ${esc(e.message)}</div>`; return; }
  photos = photoStore(ev.T, () => render());
  try { const r = await fetch('data/questions.json'); const j = await r.json(); facts = (Array.isArray(j) ? j : j.questions || []).filter((q) => q.culturalContext && !q.adult).map((q) => q.culturalContext); } catch (e) { /* no facts */ }
  setInterval(() => { panel = (panel + 1) % PANELS.length; if (S && (S.now || {}).kind === 'ambient') render(); }, 13000);
  setInterval(() => { if (S && (['flash', 'finale', 'popup', 'poll', 'mmEnd', 'uo', 'dr', 'st', 'oclock', 'mlt', 'tot', 'quip'].includes((S.now || {}).kind) || ['live', 'over'].includes((S.mm || {}).phase))) render(); }, 1000);
  setInterval(() => { if (S) render(); }, 30000);
  document.addEventListener('keydown', (e) => { if (e.key === 'h' && ev.key) { drawer = !drawer; render(); } });
}
let lastStage = '';
function onState(s) {
  S = s;
  if (ev && ev.key) remember(s, ev.key);
  const n = s.now || {};
  const sig = n.kind + (n.id || n.seq || n.t || '');
  if (sig !== lastNow) { lastNow = sig; onNewMoment(n); }
  const a = (s.ann || [])[0];
  if (a && a.id !== lastAnn) { if (lastAnn) sfx('join'); lastAnn = a.id; }
  const uc = (s.uo || {}).cur, us = uc ? uc.id + uc.stage : '';
  if (us !== lastUo) { if (uc) sfx(uc.stage === 'vote' ? 'flip' : uc.stage === 'who' ? 'ooh' : uc.res && uc.res.hot ? 'airhorn' : 'reveal'); lastUo = us; }
  const st = ['mlt', 'tot', 'quip'].includes(n.kind) ? n.kind + n.id + (n.reveal ? 'r' : '') + (n.stage || '') + (n.between ? 'b' + n.i : '') + (n.done ? 'd' : '') : '';
  if (st !== lastStage) {
    if (lastStage && st && st.slice(0, 4 + String(n.id).length) === lastStage.slice(0, 4 + String(n.id).length)) {
      if (n.kind === 'mlt' && n.reveal) { sfx('reveal'); setTimeout(() => confetti(70), 300); }
      if (n.kind === 'tot' && n.between && !n.done) sfx('flip');
      if (n.kind === 'tot' && n.done) sfx('fanfare');
      if (n.kind === 'quip' && n.stage === 'vote') sfx('flip');
      if (n.kind === 'quip' && n.stage === 'reveal') { sfx('fanfare'); setTimeout(() => confetti(110), 400); }
    }
    lastStage = st;
  }
  // String: a sound for every answer, strike, red towel and verdict
  const sg = s.st || {}, sk = sg.phase === 'play' ? [sg.stage, (sg.list || []).length, (sg.last || {}).id || '', (sg.ch || {}).id || '', (sg.ch || {}).res ? 'r' : ''].join('.') : '';
  if (sk !== lastSt) {
    if (lastSt && sk) {
      const [st0, n0, l0, c0, r0] = lastSt.split('.'), [st1, n1, l1, c1, r1] = sk.split('.');
      if (c1 && c1 !== c0) sfx('airhorn');
      else if (r1 && !r0) sfx(sg.ch.res.toss ? 'wrong' : 'fanfare');
      else if (l1 && l1 !== l0) sfx(sg.last.out ? 'boo' : 'buzz');
      else if (+n1 > +n0) sfx('correct');
      else if (st1 === 'roundEnd' && st0 !== 'roundEnd') { sfx('fanfare'); setTimeout(() => confetti(80), 300); }
      else if (st1 === 'ready' && st0 !== 'ready') sfx('whoosh');
    }
    lastSt = sk;
  }
  const mm = s.mm || {};
  const b = (mm.body || {}).at || 0;
  if (b !== lastBody) { if (lastBody !== -1 && b) { sfx('ooh'); setTimeout(() => sfx('boo'), 400); document.body.classList.remove('fn-quake'); void document.body.offsetWidth; document.body.classList.add('fn-quake'); } lastBody = b; }
  const ac = mm.accNow ? mm.accNow.id + (mm.accNow.done ? 'd' : '') : '';
  if (ac !== lastAcc) { if (lastAcc !== '' || ac) { if (mm.accNow && !mm.accNow.done) sfx('drumroll'); else if (mm.accNow && mm.accNow.done) sfx(mm.accNow.ok ? 'fanfare' : 'wrong'); } lastAcc = ac; }
  render();
}
function onNewMoment(n) {
  if (n.kind === 'flash' || n.kind === 'finale') sfx('whoosh');
  if (n.kind === 'popup' || n.kind === 'oclock') sfx('airhorn');
  if (['mlt', 'tot', 'quip'].includes(n.kind)) sfx('whoosh');
  if (n.kind === 'awards') { sfx('fanfare'); setTimeout(() => confetti(160), 600); }
  if (n.kind === 'drEnd') { sfx('fanfare'); setTimeout(() => confetti(120), 500); }
  if (n.kind === 'uoEnd' || n.kind === 'stEnd') { sfx('fanfare'); setTimeout(() => confetti(120), 500); }
  if (n.kind === 'mmEnd') { sfx('drumroll'); setTimeout(() => { sfx('fanfare'); if (S && S.mm && S.mm.winner === 'guests') confetti(160); }, 3000); }
  if (n.kind === 'game' && ev && ev.brain) {
    // the TV becomes the GENERATIONS stage; phones follow with the same code
    const played = sessionStorage.getItem('fn-played-' + S.code);
    if (String(n.seq) === played) { ev.send({ type: 'host', key: ev.key, cmd: 'end' }); return; }
    setTimeout(() => {
      sessionStorage.setItem('fn-played-' + S.code, String(n.seq));
      location.href = `host.html?code=${n.gcode}&event=${S.code}&ename=${encodeURIComponent(title(S))}&auto=1${/[?&]demo\b/.test(location.search) ? '&demo' : ''}`;
    }, 4500);
  }
}

let lastHtml = '', down = false, pending = false;
document.addEventListener('pointerdown', () => { down = true; }, true);
document.addEventListener('pointerup', () => { setTimeout(() => { down = false; if (pending) { pending = false; render(); } }, 60); }, true);
// Patch the page instead of replacing it: anything that didn't change stays put, so its animation
// doesn't restart every second and a reveal only plays once.
function morphInto(root, html) {
  const t = document.createElement('div'); t.innerHTML = html;
  if (!root.firstChild) { root.innerHTML = html; return; }
  morphKids(root, t);
}
function morphKids(a, b) {
  const ac = [...a.childNodes], bc = [...b.childNodes];
  for (let i = 0; i < bc.length; i++) { if (i < ac.length) morph(ac[i], bc[i]); else a.appendChild(bc[i]); }
  for (let i = bc.length; i < ac.length; i++) ac[i].remove();
}
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || (a.nodeType === 1 && a.getAttribute('data-k') !== b.getAttribute('data-k'))) { a.replaceWith(b); return; }
  if (a.nodeType === 3 || a.nodeType === 8) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.nodeType !== 1 || a.isEqualNode(b)) return;
  for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
  for (const at of [...b.attributes]) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
  morphKids(a, b);
}
// timer bars tick on their own, so the page itself doesn't have to redraw every second
const durs = {};
setInterval(tickBars, 250);
function tickBars() {
  document.querySelectorAll('.fn-tbar[data-u]').forEach((el) => {
    const u = +el.dataset.u, left = Math.max(0, u - Date.now());
    durs[u] = Math.max(durs[u] || 0, left);
    const i = el.firstElementChild, b = el.lastElementChild;
    if (i) i.style.width = (durs[u] ? (left / durs[u]) * 100 : 0).toFixed(1) + '%';
    if (b) b.textContent = Math.ceil(left / 1000);
    el.classList.toggle('low', left < 6000);
  });
}
function paint(html) {
  if (html === lastHtml) return;
  const keep = {}, f = document.activeElement && document.activeElement.id;
  app.querySelectorAll('input[id],textarea[id],select[id]').forEach((el) => { keep[el.id] = el.value; });
  const sc = (document.querySelector('.fn-drawer') || {}).scrollTop || 0;
  lastHtml = html; morphInto(app, html);
  for (const [id, v] of Object.entries(keep)) { const el = document.getElementById(id); if (el && v) el.value = v; }
  const d = document.querySelector('.fn-drawer'); if (d) d.scrollTop = sc;
  if (f) { const el = document.getElementById(f); if (el) el.focus(); }
}
// a new key means a new moment on screen: that part is rebuilt so its entrance animation plays
const momentKey = (n) => (n.kind || '') + (n.id || n.seq || n.t || '') + (n.reveal ? 'r' : '') + (n.stage || '') + (n.between ? 'b' + n.i : 'q' + (n.i || 0)) + (n.done ? 'd' : '') + (n.kind === 'ambient' || !n.kind ? 'p' + panel : '');
function render() {
  if (down) { pending = true; return; }
  if (!S) return;
  const s = S, n = s.now || {}, M = modeOf(s);
  document.body.style.setProperty('--world', M.color);
  const hosting = ev && ev.brain;
  paint(`
  <div class="fn-tv ${drawer ? 'drawer' : ''}">
    <header class="fn-top">
      <div class="fn-brand"><span class="fn-logo">THE FUNCTION</span><span class="fn-mode">${M.emoji} ${M.title}</span></div>
      <h1 class="fn-name">${esc(title(s))}</h1>
      ${nextHtml(s)}
      <div class="fn-online">${Object.keys(s.players || {}).length} here${rsvpCounts(s).heads ? ` <small>of ${rsvpCounts(s).heads} coming</small>` : ''}${hosting ? '' : ' · <small>hosted from a phone</small>'}</div>
    </header>
    <main class="fn-main" data-k="${esc(momentKey(n))}">${mainHtml(s, n)}</main>
    <aside class="fn-rail">
      <div class="fn-join"><div class="q">${qrSvg(guestUrl(s.code))}</div><div><small>Join on your phone</small><b>${s.code}</b><span>${esc(guestUrl(s.code).replace(/^https?:\/\//, '').replace(/\?.*$/, ''))}</span></div></div>
      ${s.branches.length ? cupHtml(s) : ''}
      ${Object.keys(s.players || {}).length ? boardHtml(s, 7) : ''}
    </aside>
    <footer class="fn-ticker"><div class="fn-tk">${(s.feed || []).slice(0, 8).map((f) => `<span>${esc(f.t)}</span>`).join('') || '<span>Scan the code to join. Missions, photos, games and prizes all night.</span>'}</div></footer>
    ${annHtml(s)}
    ${(s.reacts || []).map((r, i) => `<div class="fn-react" style="left:${12 + ((i * 37) % 70)}%;animation-delay:${(i % 3) * 0.2}s">${esc(r.e)}<small>${esc(r.n)}</small></div>`).join('')}
    ${ev && ev.key ? `<button class="fn-hostbtn" id="hostbtn">🎛️ Host <small>(H)</small></button>` : ''}
    ${drawer ? `<div class="fn-drawer"><div class="fn-dh"><b>Host controls</b><button class="chip" id="closeDrawer">✕</button></div><div id="hp">${hostPanelHtml(s, { photos, key: ev.key, onTv: true })}</div>
      <div class="hp-qr small"><div>${qrSvg(hostPhoneUrl(s.code, ev.key))}</div><p><b>Run it from your phone:</b> scan to get these controls on your phone.</p></div></div>` : ''}
  </div>`);
  // overlays live in their own layer so the 1-second timer redraw doesn't restart their animation
  let ov = document.getElementById('mm-ovroot');
  if (!ov) { ov = document.createElement('div'); ov.id = 'mm-ovroot'; document.body.appendChild(ov); }
  const oh = mmTvOverlay(s, photos);
  if (ov.dataset.h !== oh) { ov.dataset.h = oh; ov.innerHTML = oh; }
  tickBars();
  const hb = document.getElementById('hostbtn'); if (hb) hb.onclick = () => { drawer = !drawer; render(); };
  const cd = document.getElementById('closeDrawer'); if (cd) cd.onclick = () => { drawer = false; render(); };
  const hp = document.getElementById('hp'); if (hp) bindHostPanel(hp, (c) => ev.send({ type: 'host', key: ev.key, pid: 'tv', ...c }), render);
}

function mainHtml(s, n) {
  switch (n.kind) {
    case 'popup': return `<div class="fn-pop"><div class="e">${n.emoji}</div><h2>${esc(n.t)}</h2><p>${esc(n.d)}</p>${n.pts ? `<div class="fn-in">Tap <b>I'm in!</b> on your phone for +${n.pts} · ${Object.keys(n.in || {}).length} in so far</div>` : ''}</div>`;
    case 'flash': case 'finale': return quizHtml(s, n);
    case 'poll': { const tot = Object.keys(n.votes || {}).length || 1; const counts = n.opts.map((_, i) => Object.values(n.votes || {}).filter((v) => v === i).length); return `<div class="fn-poll"><div class="k">📊 HOT TAKE · vote on your phone</div><h2>${esc(n.q)}</h2>${n.opts.map((o, i) => `<div class="fn-bar"><span>${esc(o)}</span><i style="width:${Math.round((counts[i] / tot) * 100)}%"></i><b>${counts[i]}</b></div>`).join('')}<div class="fn-sub">${Object.keys(n.votes || {}).length} votes · +5 for voting</div></div>`; }
    case 'game': return `<div class="fn-pop"><div class="e">🎬</div><h2>GENERATIONS is starting</h2><p>Phones: tap <b>Join the game</b>. ${ev && ev.brain ? 'This screen switches over in a few seconds…' : `Open GENERATIONS on the TV with code <b>${n.gcode}</b>.`}</p></div>`;
    case 'finaleEnd': { const sc = Object.entries(n.score || {}).sort((a, b) => b[1] - a[1]).slice(0, 5); return `<div class="fn-pop"><div class="e">🎙️</div><h2>Who knows the family best?</h2>${sc.map(([pid, k], i) => `<div class="fn-rank">${i === 0 ? '👑' : i + 1} ${av(s.players[pid], 40)} <b>${esc((s.players[pid] || {}).name || '')}</b> <span>${k} right</span></div>`).join('') || '<p>Nobody answered. Next time!</p>'}</div>`; }
    case 'awards': return awardsHtml(s, n);
    case 'oclock': { const sec = Math.max(0, Math.ceil((n.until - Date.now()) / 1000)); const r = Object.values(n.res || {}); return `<div class="fn-oc"><div class="clock">${n.emoji}</div><h2>${esc(n.t)}</h2><p>${esc(n.d)}</p>${n.sip ? `<div class="fn-resp">🫶🏾 ${esc(SIP_RESP)}</div>` : ''}<div class="fn-sub">${r.length} checked in${n.sip ? ` · 💧 ${r.filter((x) => x === 'water').length} chose water` : ''} · ${sec}s</div></div>`; }
    case 'mlt': return mltHtml(s, n);
    case 'tot': return totHtml(s, n);
    case 'quip': return quipHtml(s, n);
    case 'mmEnd': return mmTvEnd(s, photos);
    case 'uo': return uoTvLive(s);
    case 'st': return stTvLive(s);
    case 'stEnd': return stTvEnd(s);
    case 'dr': return drTv(s);
    case 'drEnd': return drTvEnd(s);
    case 'uoEnd': return uoTvEnd(s);
    default: return ambientHtml(s);
  }
}
function quizHtml(s, n) {
  const now = Date.now(), reading = now < n.openAt, a = n.reveal ? dec(n.a) : -1;
  const left = Math.max(0, Math.ceil(((reading ? n.openAt : n.closeAt) - now) / 1000));
  const counts = n.ch.map((_, i) => Object.values(n.answers || {}).filter((v) => v === i).length);
  return `<div class="fn-quiz">
    <div class="k">${n.kind === 'finale' ? `🎙️ FAMILY FINALE · ${n.n} of ${n.of}` : `⚡ FLASH QUIZ${n.cat ? ' · ' + esc(n.cat) : ''}`}</div>
    <h2>${esc(n.q)}</h2>
    <div class="fn-ch">${n.ch.map((c, i) => `<div class="c ${n.reveal ? (i === a ? 'right' : 'dim') : ''}"><span>${'ABCD'[i]}</span>${esc(c)}${n.reveal ? `<b>${counts[i]}</b>` : ''}</div>`).join('')}</div>
    ${n.reveal ? `<div class="fn-sub">${(n.right || []).length ? `🧠 ${(n.right || []).map((p) => esc((s.players[p] || {}).name || '')).slice(0, 6).join(', ')} got it` : 'Nobody got it!'}${n.ctx ? `<p class="ctx">${esc(n.ctx)}</p>` : ''}</div>`
    : `<div class="fn-timer ${reading ? 'read' : ''}"><span>${reading ? `👀 Read it… answers open in ${left}` : `Answer on your phone · ${left}s · ${Object.keys(n.answers || {}).length} in`}</span></div>`}
  </div>`;
}
function awardsHtml(s, n) {
  const shown = Math.min(n.list.length, Math.floor((Date.now() - n.at) / 3500) + 1);
  if (shown < n.list.length) setTimeout(render, 3600);
  return `<div class="fn-awards"><h2>🏆 The Awards</h2><div class="fn-aw">${n.list.slice(0, shown).map((a) => `<div class="aw"><div class="e">${a.emoji}</div><b>${esc(a.t)}</b><span>${esc(a.name)}</span><small>${esc(a.why)}</small></div>`).join('')}</div>
    ${shown >= n.list.length ? `<div class="fn-yb"><div class="q">${qrSvg(yearbookUrl(s.code))}</div><p><b>📖 The Yearbook is ready.</b><br>Scan to save the photos, stories and standings.</p></div>` : ''}</div>`;
}
function ambientHtml(s) {
  const kind = PANELS[panel];
  // Who Did It?: its own mode always shows the game; at a party it takes every other slot while it's on
  if (s.mode === 'opinion') return uoTvLobby(s);
  if (s.mode === 'killer' || ((s.mm || {}).phase === 'live' && panel % 2 === 0)) return mmTvPanel(s);
  // The Setup: every third slot while it runs (and the final board after)
  const sut = ['live', 'over'].includes((s.su || {}).phase) && panel % 3 === 1 ? suTvPanel(s) : '';
  if (sut) return sut;
  const approved = Object.values(s.subs || {}).filter((x) => x.st === 'ok' && x.media && photos[x.media]).sort((a, b) => b.at - a.at);
  const waiting = Object.values(s.subs || {}).filter((x) => x.st === 'wait');
  if (kind === 'photos' && approved.length) return `<div class="fn-wall"><div class="k">📸 THE PHOTO WALL</div><div class="g">${approved.slice(0, 9).map((x, i) => `<figure style="--r:${((i * 7) % 9) - 4}deg"><img src="${photos[x.media]}" alt=""><figcaption>${esc((mission(x.mid) || {}).t || '')} · ${esc((s.players[x.pid] || {}).name || '')}</figcaption></figure>`).join('')}</div></div>`;
  if (kind === 'next' && (s.sched.length || s.ann.length)) {
    const day = todayDay();
    const items = s.sched.filter((x) => dayIx(x.day) >= dayIx(day) || !['Thu', 'Fri', 'Sat', 'Sun', 'Mon'].includes(day)).slice(0, 6);
    return `<div class="fn-next"><div class="k">📅 WHAT'S NEXT${s.themes[day] ? ` · TODAY IS ${esc(s.themes[day]).toUpperCase()}` : ''}</div>${items.map((x) => `<div class="it"><b>${esc(x.day)} ${fmtTime(x.time)}</b><span>${esc(x.t)}</span>${x.where ? `<small>${esc(x.where)}</small>` : ''}</div>`).join('')}${s.ann[0] ? `<div class="fn-annl">📣 ${esc(s.ann[0].t)}</div>` : ''}</div>`;
  }
  if (kind === 'here') {
    const G = Object.values(s.guests || {}); const here = G.filter((g) => g.arr).sort((a, b) => b.arr - a.arr); const coming = G.filter((g) => !g.arr && (g.rsvp === 'yes' || g.rsvp === 'invited' || g.rsvp === 'maybe'));
    if (here.length) return `<div class="fn-here"><div class="k">📝 THE SIGN-IN LIST · ${here.length} here${coming.length ? ` · ${coming.length} still coming` : ''}</div><div class="g">${here.slice(0, 24).map((g) => `<div class="h">${av(s.players[g.pid] || { name: g.name }, 54)}<b>${esc(g.name)}</b></div>`).join('')}</div>${coming.length ? `<div class="fn-sub">On the way: ${coming.slice(0, 12).map((g) => esc(g.name)).join(', ')}</div>` : ''}</div>`;
  }
  if (kind === 'book' && (s.book || []).length) {
    const B = s.book.slice(-6).reverse();
    return `<div class="fn-book"><div class="k">✍🏾 THE GUESTBOOK · sign it on your phone</div>${B.map((b, i) => `<div class="b" style="--r:${(i % 2 ? 1 : -1) * 1.2}deg"><p>"${esc(b.t)}"</p><span>${esc(b.name)}</span></div>`).join('')}</div>`;
  }
  if (kind === 'fact' && facts.length) return `<div class="fn-fact"><div class="k">✨ DID YOU KNOW?</div><p>${esc(facts[Math.floor(Date.now() / 13000) % facts.length])}</p></div>`;
  if (kind === 'missions' || kind === 'photos' || kind === 'next') {
    const ms = MISSIONS.filter((m) => m.kind !== 'chat');
    const off = Math.floor(Date.now() / 13000);
    const pick3 = [0, 1, 2].map((i) => ms[(off * 3 + i) % ms.length]);
    const secrets = Object.values(s.players || {}).reduce((n, p) => n + ((p.st || {}).spy || 0), 0);
    return `<div class="fn-ms"><div class="k">🎯 LIVE MISSIONS · open Missions on your phone</div><div class="g">${pick3.map((m) => `<div class="m"><span>${m.kind === 'photo' ? '📸' : '🙌🏾'}</span><b>${esc(m.t)}</b><p>${esc(m.d)}</p><i>+${m.pts}</i></div>`).join('')}</div>
      <div class="fn-sub">🕵🏾 Everybody has a secret Undercover Cousin mission. ${secrets} pulled off so far.${waiting.length ? ` · 👍🏾 ${waiting.length} waiting for your vote` : ''}</div></div>`;
  }
  // default: the big leaderboard
  return `<div class="fn-bigboard"><div class="k">🏆 WHO'S RUNNING THE FUNCTION</div>${s.branches.length ? cupHtml(s, true) : ''}${boardHtml(s, 10, true)}${!Object.keys(s.players).length ? '<p class="fn-empty">Nobody\'s here yet. Scan the code in the corner to pull up!</p>' : ''}</div>`;
}
function boardHtml(s, k, big) {
  const L = leaderboard(s).slice(0, k);
  return `<div class="fn-lb ${big ? 'big' : ''}">${L.map((p, i) => `<div class="r">${i === 0 ? '👑' : `<i>${i + 1}</i>`}${av(p, big ? 46 : 32)}<b>${esc(p.name)}</b>${s.branches[p.branch] !== undefined ? `<em style="--c:${BRANCH_COLORS[p.branch % 6]}">${esc(s.branches[p.branch])}</em>` : ''}<span>${p.pts || 0}</span></div>`).join('')}</div>`;
}
function cupHtml(s, big) {
  const C = cupStandings(s), max = Math.max(1, ...C.map((c) => c.pts));
  return `<div class="fn-cup ${big ? 'big' : ''}"><div class="h">🏆 ${s.mode === 'weekend' ? 'FAMILY CUP' : 'SIDES'}</div>${C.map((c) => `<div class="c"><span>${esc(c.name)}</span><i style="width:${Math.round((c.pts / max) * 100)}%;background:${BRANCH_COLORS[c.i % 6]}"></i><b>${c.pts}</b></div>`).join('')}</div>`;
}
function annHtml(s) {
  const a = (s.ann || [])[0];
  if (!a || Date.now() - a.at > 45000) return '';
  setTimeout(render, 45000 - (Date.now() - a.at) + 50);
  return `<div class="fn-ann">📣 ${esc(a.t)}</div>`;
}
window.FN = { get ev() { return ev; }, get s() { return S; }, nowLabel, gameName };

function nextHtml(s) {
  const h = s.heads; const now = Date.now();
  if (h && !h.now && h.at > now) return `<div class="fn-nextchip">⏰ <b>${esc(h.t)}</b> in ${Math.max(1, Math.ceil((h.at - now) / 60000))} min</div>`;
  const d = new Date(), today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()], hhmm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const nx = (s.sched || []).find((x) => !x.done && (x.day === today || x.day === 'Tonight') && x.time > hhmm);
  return nx ? `<div class="fn-nextchip">NEXT · <b>${esc(nx.t)}</b> ${fmtTime(nx.time)}</div>` : '';
}
// a timer bar that drains toward n.until (filled in by tickBars)
const tbar = (until) => (until ? `<div class="fn-tbar" data-u="${until}"><i></i><b></b></div>` : '');
function mltHtml(s, n) {
  const ps = Object.entries(s.players || {});
  const c = n.counts || {}; const tot = Object.keys(n.votes || {}).length;
  if (!n.reveal) return `<div class="fn-mlt"><div class="k">🫵🏾 MOST LIKELY TO · vote on your phone</div><h2>${esc(n.q)}</h2><div class="fn-faces">${ps.map(([pid, p]) => `<span class="${(n.votes || {})[pid] ? 'in' : ''}">${av(p, 54, (n.votes || {})[pid] ? 'cheer' : 'idle')}</span>`).join('')}</div><div class="fn-sub">${tot} of ${ps.length} voted</div>${tbar(n.until)}</div>`;
  const rows = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5), top = rows.length ? rows[0][1] : 1;
  return `<div class="fn-mlt"><div class="k">🫵🏾 THE ROOM HAS SPOKEN</div><h2>${esc(n.q)}</h2>${rows.map(([pid, k], i) => `<div class="fn-rank">${i === 0 ? '👑' : ''} ${av(s.players[pid], 48, i === 0 ? 'cheer' : 'idle')} <b>${esc((s.players[pid] || {}).name || '')}</b> <span class="bar"><i style="--w:${Math.round((k / top) * 100)}%"></i></span><span>${k} vote${k === 1 ? '' : 's'}</span></div>`).join('') || '<p>Nobody voted!</p>'}</div>`;
}
function totHtml(s, n) {
  if (n.done) return `<div class="fn-tot"><div class="k">↔️ THIS OR THAT · the results</div>${n.qs.map((q, i) => { const r = n.res[i] || [0, 0]; return `<div class="tr"><span class="${r[0] > r[1] ? 'w' : ''}">${esc(q[0])} <b>${r[0]}</b></span><i>vs</i><span class="${r[1] > r[0] ? 'w' : ''}">${esc(q[1])} <b>${r[1]}</b></span></div>`; }).join('')}</div>`;
  const q = n.qs[n.i] || ['', '']; const r = n.between ? n.res[n.i] || [0, 0] : null;
  return `<div class="fn-tot"><div class="k">↔️ THIS OR THAT · ${n.i + 1} of ${n.qs.length} · match the room for +5</div><div class="vs"><div class="o ${r && r[0] > r[1] ? 'w' : ''}">${esc(q[0])}${r ? `<b>${r[0]}</b>` : ''}</div><i>or</i><div class="o ${r && r[1] > r[0] ? 'w' : ''}">${esc(q[1])}${r ? `<b>${r[1]}</b>` : ''}</div></div>${r ? '' : `<div class="fn-sub">${Object.keys(n.votes || {}).length} picked</div>${tbar(n.until)}`}</div>`;
}
function quipHtml(s, n) {
  const sec = Math.max(0, Math.ceil((n.until - Date.now()) / 1000));
  if (n.stage === 'write') return `<div class="fn-quip"><div class="k">😂 ANSWER OFF · write the funniest answer on your phone</div><h2>${esc(n.q)}</h2><div class="fn-sub">${Object.keys(n.answers || {}).length} of ${Object.keys(s.players || {}).length} answered</div>${tbar(n.until)}</div>`;
  if (n.stage === 'vote') return `<div class="fn-quip"><div class="k">😂 ANSWER OFF · vote for the funniest</div><h2>${esc(n.q)}</h2><div class="g">${n.list.map((x, i) => `<div class="a"><span>${'ABCDEFGHIJKL'[i] || i + 1}</span>${esc(x.t)}</div>`).join('')}</div><div class="fn-sub">${Object.keys(n.votes || {}).length} votes</div>${tbar(n.until)}</div>`;
  const L = n.list.slice().sort((a, b) => (b.v || 0) - (a.v || 0));
  return `<div class="fn-quip"><div class="k">😂 ANSWER OFF · winners</div><h2>${esc(n.q)}</h2><div class="g">${L.map((x, i) => `<div class="a ${i === 0 && x.v ? 'win' : ''}"><span>${x.v || 0}</span>${esc(x.t)}<em>${esc((s.players[x.by] || {}).name || '')}</em></div>`).join('')}</div></div>`;
}

// The TV runs the game: keep its screen on, and catch up at once if it slept anyway.
let wakeTv = null;
async function keepTvAwake() { try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeTv) { wakeTv = await navigator.wakeLock.request('screen'); wakeTv.addEventListener('release', () => { wakeTv = null; }); } } catch (e) { /* not allowed */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { keepTvAwake(); if (ev && ev.brain) { ev.brain.onTick(); ev.brain.publish(); } } });
document.addEventListener('pointerdown', keepTvAwake, { once: true });
setInterval(keepTvAwake, 15000);

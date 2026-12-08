// THE FUNCTION: 💌 the invite page (invite.html?e=CODE).
// One link the host texts to everybody before the party: details, a countdown, RSVP with headcount,
// a "who's bringing what" list, chip-in buttons, the host's latest update, and Add to Calendar.
// RSVPs go into the event's inbox, so they count even if the host's screen is closed:
// the brain picks them up the next time the event is open.
import { openEvent, QS, myPid } from './client.js';
import { esc, av, title, modeOf, guestUrl } from './ui.js';
import { randomAvatar } from '../avatar.js';
import { whenText, countdown, rsvpCounts } from './rsvp.js';

const app = document.getElementById('app');
const demo = /[?&]demo\b/.test(location.search);
const store = demo ? sessionStorage : localStorage;
let ev = null, S = null, pid = myPid(), lastHtml = '', toastT = 0;
let prof = (() => { try { return JSON.parse(store.getItem('fn-profile') || 'null'); } catch (e) { return null; } })() || { name: '', av: randomAvatar() };
let mine = (() => { try { return JSON.parse(store.getItem('fn-rsvp-' + QS.get('e')) || 'null'); } catch (e) { return null; } })();
let form = { ans: (mine && mine.ans) || '', n: (mine && mine.n) || 1 }, editing = !mine;

export const ANS = { yes: ['🎉', "I'm there"], maybe: ['🤔', 'Maybe'], no: ['😢', "Can't make it"] };

boot();
async function boot() {
  const code = (QS.get('e') || '').toUpperCase();
  if (!code) return paint('<div class="iv-card"><h2>No invite code in this link.</h2><p>Ask the host to send it again.</p></div>');
  paint('<div class="iv-card"><div class="iv-e">💌</div><h2>Opening your invite…</h2></div>');
  ev = await openEvent({ code, onState: (s) => { S = s; render(); } });
  if (ev.notFound) return paint('<div class="iv-card"><div class="iv-e">🤷🏾</div><h2>We couldn\'t find that invite.</h2><p>Double-check the link with the host.</p></div>');
  setInterval(render, 1000);
}

function paint(html) {
  if (html === lastHtml) return;
  const keep = {}; app.querySelectorAll('input[id],textarea[id]').forEach((el) => { keep[el.id] = el.value; });
  const f = document.activeElement && document.activeElement.id;
  lastHtml = html; app.innerHTML = html;
  for (const [id, v] of Object.entries(keep)) { const el = document.getElementById(id); if (el && v) el.value = v; }
  if (f) { const el = document.getElementById(f); if (el) el.focus(); }
}
function toast(t) { clearTimeout(toastT); let el = document.getElementById('iv-toast'); if (!el) { el = document.createElement('div'); el.id = 'iv-toast'; document.body.appendChild(el); } el.textContent = t; el.className = 'on'; toastT = setTimeout(() => { el.className = ''; }, 2600); }

function render() {
  if (!S) return;
  const s = S, iv = s.invite || {}, md = modeOf(s);
  document.body.style.setProperty('--world', md.color);
  document.title = `💌 ${title(s)}`;
  const cd = iv.when ? countdown(iv.when) : '';
  // the button to jump in shows once it's party time, or right away if the host never set a time
  const live = cd === 'live' || (!iv.when && Object.keys(s.players || {}).length > 0);
  const c = rsvpCounts(s);
  const r = (s.rsvp || {})[pid] || mine;
  const going = Object.entries(s.rsvp || {}).filter(([, x]) => x.ans === 'yes').sort((a, b) => a[1].at - b[1].at);
  const maybes = Object.entries(s.rsvp || {}).filter(([, x]) => x.ans === 'maybe');
  const ann = (s.ann || [])[0];
  const bring = iv.bring || [];
  const cash = (iv.cashapp || '').replace(/^\$/, ''), venmo = (iv.venmo || '').replace(/^@/, '');
  paint(`<div class="iv">
    <div class="iv-hero"><div class="iv-k">💌 YOU'RE INVITED</div><h1>${esc(title(s))}</h1><div class="iv-mode">${md.emoji} ${esc(md.title)}</div>
      ${iv.when ? `<div class="iv-when">📅 ${esc(whenText(iv.when))}</div>` : '<div class="iv-when">📅 Date coming soon</div>'}
      ${cd && cd !== 'live' && cd !== 'past' ? `<div class="iv-cd"><small>STARTS IN</small><b>${cd}</b></div>` : ''}
      ${live || cd === 'live' ? `<a class="btn big iv-go" href="${guestUrl(s.code)}">🎉 It's on! Join the party</a>` : ''}
    </div>
    ${iv.place || iv.address ? `<div class="iv-card"><div class="iv-h">📍 WHERE</div><b>${esc(iv.place || '')}</b>${iv.address ? `<p>${esc(iv.address)}</p><a class="btn sm navy" target="_blank" rel="noopener" href="https://maps.google.com/?q=${encodeURIComponent(iv.address)}">🗺️ Directions</a>` : ''}</div>` : ''}
    ${iv.note || iv.theme ? `<div class="iv-card">${iv.theme ? `<div class="iv-h">👗 THEME / DRESS CODE</div><p><b>${esc(iv.theme)}</b></p>` : ''}${iv.note ? `<div class="iv-h">📝 FROM THE HOST</div><p>${esc(iv.note).replace(/\n/g, '<br>')}</p>` : ''}</div>` : ''}
    ${ann && Date.now() - ann.at < 7 * 864e5 ? `<div class="iv-card iv-ann"><div class="iv-h">📣 LATEST UPDATE</div><p>${esc(ann.t)}</p></div>` : ''}
    <div class="iv-card iv-rsvp">${rsvpBox(s, r)}</div>
    <div class="iv-card"><div class="iv-h">🙋🏾 WHO'S COMING · ${c.heads} ${c.heads === 1 ? 'PERSON' : 'PEOPLE'}</div>
      ${going.length ? `<div class="iv-ppl">${going.map(([p, x]) => `<span>${av(x, 34)}${esc(x.name)}${x.n > 1 ? ` <em>+${x.n - 1}</em>` : ''}</span>`).join('')}</div>` : '<p class="iv-muted">Be the first to say yes!</p>'}
      ${maybes.length ? `<p class="iv-muted">🤔 Maybe: ${maybes.map(([, x]) => esc(x.name)).join(', ')}</p>` : ''}</div>
    ${bring.length ? `<div class="iv-card"><div class="iv-h">🧺 WHO'S BRINGING WHAT</div><div class="iv-bring">${bring.map((b) => { const who = (b.by || []).filter((p) => (s.rsvp || {})[p]); const me = (b.by || []).includes(pid); return `<button class="${me ? 'on' : ''} ${who.length ? 'taken' : ''}" data-act="bring" data-id="${b.id}"><span>${esc(b.t)}</span><small>${who.length ? who.map((p) => esc(s.rsvp[p].name)).join(', ') : 'Nobody yet: tap to claim'}</small>${me ? '<b>✓ You</b>' : ''}</button>`; }).join('')}</div>${r ? '' : '<p class="iv-muted">RSVP first, then tap what you\'re bringing.</p>'}</div>` : ''}
    ${cash || venmo ? `<div class="iv-card"><div class="iv-h">💸 CHIP IN${iv.amt ? ` · $${esc(iv.amt)} A HEAD` : ''}</div><div class="iv-chip">${cash ? `<a class="btn" target="_blank" rel="noopener" href="https://cash.app/$${encodeURIComponent(cash)}${iv.amt ? '/' + encodeURIComponent(iv.amt) : ''}">💚 Cash App $${esc(cash)}</a>` : ''}${venmo ? `<a class="btn navy" target="_blank" rel="noopener" href="https://venmo.com/u/${encodeURIComponent(venmo)}">💙 Venmo @${esc(venmo)}</a>` : ''}</div><p class="iv-muted">Opens the app. Nothing is charged from this page.</p></div>` : ''}
    <div class="iv-row">${iv.when ? '<button class="btn navy" data-act="ics">📅 Add to calendar</button>' : ''}<button class="btn navy" data-act="share">📤 Share invite</button></div>
    <p class="iv-foot">Made with The Function · on the day, this page turns into the party</p>
  </div>`);
}
function rsvpBox(s, r) {
  if (r && !editing) {
    const [e, t] = ANS[r.ans] || ANS.yes;
    return `<div class="iv-h">YOUR RSVP</div><div class="iv-mine"><span class="e">${e}</span><div><b>${esc(t)}</b>${r.ans === 'yes' && r.n > 1 ? `<small>You + ${r.n - 1}</small>` : ''}<small>as ${esc(r.name)}</small></div><button class="chip" data-act="edit">Change</button></div>`;
  }
  return `<div class="iv-h">CAN YOU MAKE IT?</div>
    <input id="iv-name" maxlength="18" placeholder="Your name" value="${esc((r && r.name) || prof.name || '')}">
    <div class="iv-ans">${Object.entries(ANS).map(([k, [e, t]]) => `<button class="${form.ans === k ? 'on' : ''}" data-act="ans" data-v="${k}"><span>${e}</span>${t}</button>`).join('')}</div>
    ${form.ans === 'yes' ? `<div class="iv-n"><span>How many in your group (with you)?</span><div><button class="chip" data-act="n" data-v="-1">−</button><b>${form.n}</b><button class="chip" data-act="n" data-v="1">+</button></div></div>` : ''}
    <input id="iv-note" maxlength="120" placeholder="Note for the host (optional)" value="${esc((r && r.note) || '')}">
    <button class="btn big" data-act="send" ${form.ans ? '' : 'disabled'}>💌 Send my RSVP</button>`;
}

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || !S) return;
  const d = el.dataset;
  switch (d.act) {
    case 'ans': form.ans = d.v; break;
    case 'n': form.n = Math.max(1, Math.min(12, form.n + +d.v)); break;
    case 'edit': editing = true; break;
    case 'send': {
      const name = (document.getElementById('iv-name').value || '').trim().slice(0, 18);
      if (!name) return toast('Put your name in first');
      const note = (document.getElementById('iv-note').value || '').trim().slice(0, 120);
      const msg = { type: 'rsvp', pid, name, ans: form.ans, n: form.ans === 'yes' ? form.n : 0, note, av: prof.av };
      ev.send(msg);
      mine = { ...msg, at: Date.now() }; store.setItem('fn-rsvp-' + S.code, JSON.stringify(mine));
      prof.name = name; store.setItem('fn-profile', JSON.stringify(prof));
      editing = false;
      toast(form.ans === 'yes' ? '🎉 See you there!' : form.ans === 'maybe' ? '🤔 Got it. Hope you can make it!' : '😢 We\'ll miss you!');
      break;
    }
    case 'bring': if (!((S.rsvp || {})[pid] || mine)) return toast('RSVP first, then claim something'); ev.send({ type: 'bring', pid, id: d.id }); toast('🧺 Got it'); break;
    case 'ics': ics(S); return;
    case 'share': share(S); return;
  }
  lastHtml = ''; render();
});

function ics(s) {
  const iv = s.invite || {}, d = new Date(iv.when); if (isNaN(d)) return;
  const f = (x) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(+d + 4 * 3600e3);
  const esc2 = (t) => String(t || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Function//EN', 'BEGIN:VEVENT', `UID:${s.code}@thefunction`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(d)}`, `DTEND:${f(end)}`, `SUMMARY:${esc2(title(s))}`, `LOCATION:${esc2([iv.place, iv.address].filter(Boolean).join(', '))}`, `DESCRIPTION:${esc2((iv.note || '') + '\n\nInvite: ' + location.href)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  a.download = `${title(s).replace(/[^\w ]+/g, '').trim() || 'party'}.ics`;
  a.click();
}
async function share(s) {
  const url = location.href.split('#')[0];
  const text = `💌 You're invited: ${title(s)}${(s.invite || {}).when ? ` · ${whenText(s.invite.when)}` : ''}`;
  try { if (navigator.share) { await navigator.share({ title: title(s), text, url }); return; } } catch (e) { return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('🔗 Link copied. Paste it in the group chat!'); } catch (e) { toast(url); }
}

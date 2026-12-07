// THE FUNCTION: the host's controls. Shown in the phone's Host tab and in the TV's host drawer.
import { POPUPS, BRACKET_GAMES, PLANS } from './data.js';
import { esc, av, mission, tvUrl, guestUrl, yearbookUrl, qrSvg, fmtTime, inviteUrl } from './ui.js';
import { rsvpCounts } from './rsvp.js';
import { DAYS, gameName, cupStandings } from './brain.js';
import { mmHostBody } from './murderui.js';
import { uoHostBody } from './opinionui.js';
import { rulesOf } from './rules.js';
import { drHostBody } from './drawui.js';

let open = null;
const sec = (id, t, body, s) => `<section class="hp-sec ${open === id ? 'open' : ''}"><button class="hp-h" data-hp-open="${id}">${t}</button>${open === id ? `<div class="hp-b">${body(s)}</div>` : ''}</section>`;

export function hostPanelHtml(s, ctx) {
  if (open === null) open = s.mode === 'killer' ? 'mm' : s.mode === 'opinion' ? 'uo' : 'now';
  const pend = Object.entries(s.subs || {}).filter(([, x]) => x.st === 'wait');
  const n = s.now || {};
  const nowBody = () => `
    <div class="hp-now">On every screen now: <b>${nowLabel(n)}</b>${n.kind !== 'ambient' ? ' <button class="chip" data-hp="end">End it</button>' : ''}${n.kind === 'finale' ? ' <button class="chip" data-hp="next">Next ▶</button>' : ''}</div>
    <div class="hp-grid">
      <button class="hp-big" data-hp="game"><span>🎬</span>Start GENERATIONS<small>the game show, on the TV</small></button>
      <button class="hp-big" data-hp="flash"><span>⚡</span>Flash quiz<small>one question, every phone</small></button>
      <button class="hp-big" data-hp="poll"><span>📊</span>Hot-take poll<small>the room votes</small></button>
      <button class="hp-big" data-hp="awards"><span>🏆</span>Awards<small>end the night strong</small></button>
    </div>
    <div class="hp-l">Pop-up events</div>
    <div class="hp-chips">${POPUPS.map((p) => `<button class="chip" data-hp="popup" data-id="${p.id}">${p.emoji} ${esc(p.t)}</button>`).join('')}</div>
    <div class="hp-row"><input id="hp-ann" maxlength="200" placeholder="📣 Announcement to every phone…"><button class="btn sm" data-hp="ann">Send</button></div>`;
  const approveBody = () => (pend.length ? pend.map(([sid, x]) => { const mi = mission(x.mid) || {}; const p = (s.players || {})[x.pid] || {}; return `<div class="hp-sub">${x.media && ctx.photos[x.media] ? `<img src="${ctx.photos[x.media]}" alt="">` : `<div class="hp-txt">${esc(x.text || '(did it in person)')}</div>`}<div><b>${esc(p.name || '')}</b> · ${esc(mi.t || '')}<br><small>👍🏾 ${Object.keys(x.up || {}).length} · 👎🏾 ${Object.keys(x.dn || {}).length}</small></div><button class="chip ok" data-hp="approve" data-sid="${sid}" data-ok="1">✅</button><button class="chip" data-hp="approve" data-sid="${sid}" data-ok="0">❌</button></div>`; }).join('') : '<p class="hp-muted">Nothing waiting. Photos and missions the room hasn\'t voted on show up here.</p>');
  const planBody = () => `
    ${!s.sched.length ? '<button class="btn sm" data-hp="plan">✨ Use the starter weekend plan (Fri, Sat, Sun)</button>' : ''}
    <div class="hp-row wrap"><select id="hp-day">${DAYS.map((d) => `<option ${d === 'Sat' ? 'selected' : ''}>${d}</option>`).join('')}</select><input id="hp-time" type="time" value="12:00"><input id="hp-t" placeholder="What's happening" maxlength="60"><input id="hp-where" placeholder="Where (optional)" maxlength="40"><button class="btn sm" data-hp="sched">Add</button></div>
    ${DAYS.filter((d) => s.sched.some((x) => x.day === d) || s.themes[d]).map((d) => `<div class="hp-day"><b>${d}</b> <input class="hp-theme" data-day="${d}" value="${esc(s.themes[d] || '')}" placeholder="Theme for ${d}"></div>${s.sched.filter((x) => x.day === d).map((x) => `<div class="hp-item">${fmtTime(x.time)} · ${esc(x.t)}${x.where ? ` <small>@ ${esc(x.where)}</small>` : ''} <button class="x" data-hp="unsched" data-id="${x.id}">✕</button></div>`).join('')}`).join('')}`;
  const L = s.logi || {};
  const logiBody = () => `
    <div class="hp-l">The place</div>
    <div class="hp-row wrap"><input id="hp-addr" placeholder="Address" value="${esc(L.info.address || '')}"><input id="hp-wifi" placeholder="Wi-Fi name / password" value="${esc(L.info.wifi || '')}"><input id="hp-notes" placeholder="Notes (parking, what to bring…)" value="${esc(L.info.notes || '')}"><button class="btn sm" data-hp="info">Save</button></div>
    ${listEd('rooms', '🛏️ Rooms', [['name', 'Room or cabin'], ['who', 'Who\'s in it']], L.rooms, (x) => `${esc(x.name)} · ${esc(x.who || '')}`)}
    ${listEd('meals', '🍽️ Meals', [['day', 'Day'], ['time', 'Time'], ['what', 'What'], ['cook', 'Who\'s cooking']], L.meals, (x) => `${esc(x.day || '')} ${esc(x.time || '')} · ${esc(x.what)}${x.cook ? ` (${esc(x.cook)})` : ''}`)}
    ${listEd('rides', '🚗 Rides', [['driver', 'Driver'], ['seats', 'Seats'], ['from', 'Leaving from']], L.rides, (x) => `${esc(x.driver)} · ${x.who.length}/${esc(x.seats || 4)} seats · ${esc(x.from || '')}`)}
    ${listEd('signups', '📝 Sign-ups', [['item', 'What we need'], ['need', 'How many people']], L.signups, (x) => `${esc(x.item)} · ${x.who.length}/${esc(x.need || 1)} signed up`)}`;
  const bracketBody = () => `
    <div class="hp-row wrap"><select id="hp-bg">${BRACKET_GAMES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select><input id="hp-bt" placeholder="Name it (optional)" maxlength="40"></div>
    <textarea id="hp-be" rows="4" placeholder="One player or team per line (Ray & Pearl)">${esc(Object.values(s.players || {}).map((p) => p.name).join('\n'))}</textarea>
    <button class="btn sm" data-hp="bracket">Make the bracket</button>
    ${(s.brackets || []).map((b) => `<div class="hp-br"><b>${esc(b.title || gameName(b.game))}</b>${b.champ ? ` · 🏆 ${esc(b.champ)}` : ''} <button class="x" data-hp="unbracket" data-id="${b.id}">✕</button>
      ${b.rounds.map((r, ri) => r.map((m, mi) => (m.a && m.b && !m.w ? `<div class="hp-match">R${ri + 1} T${m.table}: <button class="chip" data-hp="bwin" data-bid="${b.id}" data-r="${ri}" data-m="${mi}" data-w="a">${esc(m.a)}</button> vs <button class="chip" data-hp="bwin" data-bid="${b.id}" data-r="${ri}" data-m="${mi}" data-w="b">${esc(m.b)}</button> <small>tap the winner</small></div>` : '')).join('')).join('')}</div>`).join('')}`;
  const storyBody = () => `<p>${(s.stories || []).length} stories saved. The Family Finale turns them into "Who told this story?" questions${(s.stories || []).length < 3 ? ' (GENERATIONS questions fill in until there are a few)' : ''}.</p>
    <button class="btn sm" data-hp="finale">🎙️ Start the Family Finale</button>`;
  const eventBody = () => `
    <div class="hp-row"><input id="hp-name" maxlength="40" value="${esc(s.name || '')}" placeholder="Name your event"><button class="btn sm" data-hp="name">Save</button></div>
    <div class="hp-l">Version</div>
    <div class="hp-chips"><button class="chip ${s.mode === 'party' ? 'on' : ''}" data-hp="mode" data-m="party">🎉 Party Room</button><button class="chip ${s.mode === 'weekend' ? 'on' : ''}" data-hp="mode" data-m="weekend">🏕️ The Weekend</button><button class="chip ${s.mode === 'killer' ? 'on' : ''}" data-hp="mode" data-m="killer">🔪 Just Who Did It?</button><button class="chip ${s.mode === 'opinion' ? 'on' : ''}" data-hp="mode" data-m="opinion">🔥 Just Unpopular Opinion</button><a class="chip" href="host.html?ename=${encodeURIComponent(s.name || '')}">🎮 Just a Game Night</a></div>
    <div class="hp-l">Sides / family branches <small>(one per line, blank = everybody for themselves)</small></div>
    <textarea id="hp-branches" rows="3" placeholder="The Johnsons&#10;The Smiths">${esc((s.branches || []).join('\n'))}</textarea>
    <button class="btn sm" data-hp="branches">Save sides</button>
    ${(s.branches || []).length ? `<div class="hp-cup">${cupStandings(s).map((c) => `<span>${esc(c.name)} <b>${c.pts}</b></span>`).join('')}</div>` : ''}
    <div class="hp-l">Screens</div>
    ${ctx.onTv ? '' : `<div class="hp-qr"><div>${qrSvg(tvUrl(s.code, ctx.key))}</div><p><b>Put it on the TV:</b> open this link on the TV or laptop. It takes over hosting from this phone.<br><a href="${tvUrl(s.code, ctx.key)}" target="_blank" rel="noopener">${esc(tvUrl(s.code, ctx.key))}</a></p></div>`}
    <p class="hp-muted">Guests join at <b>${esc(guestUrl(s.code))}</b> or with code <b>${s.code}</b>.</p>
    <p><a class="btn sm navy" href="${yearbookUrl(s.code)}" target="_blank" rel="noopener">📖 Open the Yearbook</a></p>`;
  const mmSec = sec('mm', `🔪 Who Did It?${(s.mm || {}).phase === 'live' ? ' <span class="hp-badge">LIVE</span>' : ''}`, mmHostBody, s);
  const rulesBody = () => {
    const r = rulesOf(s), ps = Object.entries(s.players || {}).sort((a, b) => a[1].name.localeCompare(b[1].name));
    const tog = (k, on, label, hint) => `<button class="hp-tog ${on ? 'on' : ''}" data-hp="rule" data-k="${k}" data-v="${on ? '' : '1'}"><span class="sw"></span><span><b>${label}</b><small>${hint}</small></span></button>`;
    return `<p class="hp-muted">One switch for the whole event. Applies to every game and every phone.</p>
      <div class="hp-l">Who's in the room?</div>
      <div class="hp-chips"><button class="chip ${r.spice === 'family' ? 'on' : ''}" data-hp="rule" data-k="spice" data-v="family">😇 Family-friendly</button><button class="chip ${r.spice === 'grown' ? 'on' : ''}" data-hp="rule" data-k="spice" data-v="grown">🌶️ Grown folks</button></div>
      ${tog('filter', r.filter, '🤬 Bleep cuss words', 'In names, opinions, captions and stories people type')}
      ${tog('slow', r.slow, '🐢 Extra time', 'About 60% longer timers so nobody gets rushed')}
      <div class="hp-l">Remove somebody <small>(they can't rejoin this event)</small></div>
      <div class="hp-chips">${ps.filter(([, p]) => !p.host).map(([pid, p]) => `<button class="chip" data-hp="kick" data-pid="${pid}" data-n="${esc(p.name)}">✖ ${esc(p.name)}</button>`).join('') || '<span class="hp-muted">Nobody else here yet.</span>'}</div>`;
  };
  const rulesSec = sec('rules', '🏠 House Rules', rulesBody, s);
  const drSec = sec('dr', `🎨 Draw It!${(s.dr || {}).phase === 'play' ? ' <span class="hp-badge">LIVE</span>' : ''}`, drHostBody, s);
  const inviteBody = () => {
    const iv = s.invite || {}, c = rsvpCounts(s), url = inviteUrl(s.code);
    const list = Object.values(s.rsvp || {}).sort((a, b) => ({ yes: 0, maybe: 1, no: 2 }[a.ans] - { yes: 0, maybe: 1, no: 2 }[b.ans]) || a.at - b.at);
    const f = (id, label, val, ph, type = 'text', max = 60) => `<label class="hp-f"><span>${label}</span><input id="${id}" type="${type}" maxlength="${max}" value="${esc(val || '')}" placeholder="${esc(ph)}"></label>`;
    return `<p class="hp-muted">Text this link to everybody before the party. They RSVP, see who's coming, claim what they're bringing, and on the day it turns into the party.</p>
      <div class="hp-qr"><div>${qrSvg(url)}</div><p><a href="${url}" target="_blank" rel="noopener">${esc(url)}</a><br><button class="btn sm" data-hp="ivcopy" data-url="${esc(url)}">📋 Copy invite link</button></p></div>
      <div class="hp-rsvp"><span>🎉 <b>${c.yes}</b> yes${c.heads > c.yes ? ` (${c.heads} people)` : ''}</span><span>🤔 <b>${c.maybe}</b> maybe</span><span>😢 <b>${c.no}</b> can't</span></div>
      ${list.length ? `<details class="hp-rlist"><summary>See everybody (${list.length})</summary>${list.map((r) => `<div>${r.ans === 'yes' ? '🎉' : r.ans === 'maybe' ? '🤔' : '😢'} <b>${esc(r.name)}</b>${r.n > 1 ? ` +${r.n - 1}` : ''}${r.note ? ` · <i>${esc(r.note)}</i>` : ''}</div>`).join('')}</details>` : ''}
      <div class="hp-l">The details</div>
      ${f('iv-when', '📅 When', iv.when, '', 'datetime-local', 20)}
      ${f('iv-place', '📍 Place', iv.place, "Aunt Denise's house")}
      ${f('iv-address', '🏠 Address', iv.address, '123 Main St, Orlando FL', 'text', 140)}
      ${f('iv-theme', '👗 Theme / dress code', iv.theme, 'All white · 90s · Ugly sweaters')}
      <label class="hp-f"><span>📝 Note to everybody</span><textarea id="iv-note" rows="2" maxlength="400" placeholder="Bring a chair! Kids welcome.">${esc(iv.note || '')}</textarea></label>
      <label class="hp-f"><span>🧺 Bring list <small>(one per line; people claim them)</small></span><textarea id="iv-bring" rows="3" placeholder="Potato salad&#10;Ice&#10;Cups and plates">${esc((iv.bring || []).map((b) => b.t).join('\n'))}</textarea></label>
      <div class="hp-l">Chip in <small>(optional; adds Cash App / Venmo buttons)</small></div>
      <div class="hp-3">${f('iv-cash', 'Cash App $', iv.cashapp, 'yourcashtag', 'text', 30)}${f('iv-venmo', 'Venmo @', iv.venmo, 'your-venmo', 'text', 30)}${f('iv-amt', '$ a head', iv.amt, '20', 'text', 6)}</div>
      <button class="btn" data-hp="invite">💾 Save the invite</button>
      <p class="hp-muted">Send updates with 📣 Announcements: the newest one shows on the invite too.</p>`;
  };
  const inviteSec = sec('invite', `💌 Invite & RSVPs${Object.keys(s.rsvp || {}).length ? ` <span class="hp-badge">${rsvpCounts(s).heads}</span>` : ''}`, inviteBody, s);
  const uoSec = sec('uo', `🔥 Unpopular Opinion${(s.uo || {}).phase === 'play' ? ' <span class="hp-badge">LIVE</span>' : ''}`, uoHostBody, s);
  if (s.mode === 'opinion') return `<div class="hp">${uoSec}${drSec}${sec('now', '🎛️ Announcements and awards', nowBody, s)}${inviteSec}${rulesSec}${sec('event', '⚙️ Event and screens', eventBody, s)}</div>`;
  if (s.mode === 'killer') return `<div class="hp">${mmSec}${drSec}${sec('now', '🎛️ Announcements and awards', nowBody, s)}${inviteSec}${rulesSec}${sec('event', '⚙️ Event and screens', eventBody, s)}</div>`;
  return `<div class="hp">
    ${sec('now', '🎛️ Right now', nowBody, s)}
    ${mmSec}
    ${uoSec}
    ${drSec}
    ${sec('approve', `✅ Approve${pend.length ? ` <span class="hp-badge">${pend.length}</span>` : ''}`, approveBody, s)}
    ${s.mode === 'weekend' ? sec('plan', '📅 Schedule', planBody, s) : ''}
    ${s.mode === 'weekend' ? sec('logi', '🧳 Rooms, meals, rides, sign-ups', logiBody, s) : ''}
    ${sec('bracket', '🏅 Brackets', bracketBody, s)}
    ${sec('story', '🎙️ Story Booth + Family Finale', storyBody, s)}
    ${inviteSec}
    ${rulesSec}
    ${sec('event', '⚙️ Event, sides and screens', eventBody, s)}
  </div>`;
}
function listEd(list, label, fields, items, line) {
  return `<div class="hp-l">${label}</div>${(items || []).map((x) => `<div class="hp-item">${line(x)} <button class="x" data-hp="logidel" data-list="${list}" data-id="${x.id}">✕</button></div>`).join('')}
    <div class="hp-row wrap">${fields.map(([k, ph]) => `<input data-f="${list}.${k}" placeholder="${ph}" maxlength="60">`).join('')}<button class="btn sm" data-hp="logiadd" data-list="${list}">Add</button></div>`;
}
export function nowLabel(n) {
  return ({ ambient: 'the party screen (photos, scores, what\'s next)', popup: `${n.emoji || ''} ${n.t || ''}`, flash: '⚡ Flash quiz', poll: '📊 Hot-take poll', game: '🎬 GENERATIONS', finale: '🎙️ Family Finale', finaleEnd: '🎙️ Family Finale results', awards: '🏆 Awards', mmEnd: '🔪 Who Did It? reveal', uo: '🔥 Unpopular Opinion', uoEnd: '🔥 Unpopular Opinion results', dr: '🎨 Draw It!', drEnd: '🎨 Draw It! results' })[n.kind] || n.kind;
}

/** Wire the panel. send(cmdObject) sends a host command; rerender() redraws. */
export function bindHostPanel(root, send, rerender) {
  const v = (id) => { const el = root.querySelector('#' + id); return el ? el.value.trim() : ''; };
  root.onclick = (e) => {
    const o = e.target.closest('[data-hp-open]');
    if (o) { open = open === o.dataset.hpOpen ? '' : o.dataset.hpOpen; return rerender(); }
    const b = e.target.closest('[data-hp]'); if (!b) return;
    const d = b.dataset, cmd = d.hp;
    const flash = () => { b.classList.add('sent'); setTimeout(() => b.classList.remove('sent'), 700); };
    switch (cmd) {
      case 'game': case 'flash': case 'poll': case 'awards': case 'end': case 'next': case 'finale': send({ cmd }); break;
      case 'popup': send({ cmd, id: d.id }); break;
      case 'ann': if (v('hp-ann')) { send({ cmd, text: v('hp-ann') }); root.querySelector('#hp-ann').value = ''; } break;
      case 'approve': send({ cmd, sid: d.sid, ok: d.ok === '1' }); break;
      case 'plan': send({ cmd: 'sched', op: 'plan' }); break;
      case 'sched': if (v('hp-t')) send({ cmd, op: 'add', day: v('hp-day'), time: v('hp-time'), t: v('hp-t'), where: v('hp-where') }); break;
      case 'unsched': send({ cmd: 'sched', op: 'del', id: d.id }); break;
      case 'info': send({ cmd: 'logi', op: 'info', address: v('hp-addr'), wifi: v('hp-wifi'), notes: v('hp-notes') }); break;
      case 'logiadd': { const item = {}; root.querySelectorAll(`[data-f^="${d.list}."]`).forEach((el) => { item[el.dataset.f.split('.')[1]] = el.value.trim(); }); if (Object.values(item)[0]) send({ cmd: 'logi', op: 'add', list: d.list, item }); break; }
      case 'logidel': send({ cmd: 'logi', op: 'del', list: d.list, id: d.id }); break;
      case 'bracket': send({ cmd, game: v('hp-bg'), title: v('hp-bt'), entrants: v('hp-be').split('\n').map((x) => x.trim()).filter(Boolean) }); break;
      case 'unbracket': send({ cmd: 'bracketDel', id: d.id }); break;
      case 'bwin': send({ cmd: 'bwin', bid: d.bid, r: +d.r, m: +d.m, w: d.w }); break;
      case 'name': send({ cmd, name: v('hp-name') }); break;
      case 'invite': send({ cmd, when: v('iv-when'), place: v('iv-place'), address: v('iv-address'), theme: v('iv-theme'), note: v('iv-note'), bring: v('iv-bring'), cashapp: v('iv-cash'), venmo: v('iv-venmo'), amt: v('iv-amt') }); flash(); break;
      case 'ivcopy': { const u = d.url; (navigator.share ? navigator.share({ title: 'You\'re invited', url: u }).catch(() => {}) : navigator.clipboard.writeText(u)); break; }
      case 'mode': send({ cmd, mode: d.m }); break;
      case 'uoopt': send({ cmd: 'uo', op: 'opt', opt: { [d.k]: d.v } }); break;
      case 'uoop': send({ cmd: 'uo', op: d.op, one: !!d.one, id: d.id }); break;
      case 'dropt': send({ cmd: 'dr', op: 'opt', [d.k]: d.v }); break;
      case 'drop': send({ cmd: 'dr', op: d.op }); break;
      case 'rule': send({ cmd: 'rules', [d.k]: d.k === 'spice' ? d.v : !!d.v }); break;
      case 'kick': if (confirm(`Remove ${d.n}? They won't be able to rejoin.`)) send({ cmd: 'kick', pid: d.pid }); break;
      case 'mmopt': send({ cmd: 'mm', op: 'opt', opt: { [d.k]: d.v } }); break;
      case 'mmop': if (d.op === 'end' && !confirm('End Who Did It? and reveal the killer?')) return; send({ cmd: 'mm', op: d.op, pid: d.pid }); break;
      case 'branches': send({ cmd, list: v('hp-branches').split('\n') }); break;
      default: return;
    }
    flash();
  };
  root.onchange = (e) => { const t = e.target.closest('.hp-theme'); if (t) send({ cmd: 'sched', op: 'theme', day: t.dataset.day, text: t.value }); };
}

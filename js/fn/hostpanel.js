// THE FUNCTION: the host's controls. Shown in the phone's Host tab and in the TV's host drawer.
import { POPUPS, BRACKET_GAMES, PLANS, OCLOCK, SIP_RESP } from './data.js';
import { esc, av, mission, tvUrl, guestUrl, yearbookUrl, qrSvg, fmtTime, inviteUrl } from './ui.js';
import { rsvpCounts } from './rsvp.js';
import { DAYS, gameName, cupStandings, CUES, cueTitle } from './brain.js';
import { mmHostBody } from './murderui.js';
import { suHostBody } from './setupui.js';
import { uoHostBody } from './opinionui.js';
import { rulesOf } from './rules.js';
import { drHostBody } from './drawui.js';
import { stHostBody } from './stringui.js';

let open = null;
const sec = (id, t, body, s) => `<section class="hp-sec ${open === id ? 'open' : ''}"><button class="hp-h" data-hp-open="${id}">${t}</button>${open === id ? `<div class="hp-b">${body(s)}</div>` : ''}</section>`;

export function hostPanelHtml(s, ctx) {
  if (open === null) open = s.mode === 'killer' ? 'mm' : s.mode === 'opinion' ? 'uo' : ['lobby', 'play'].includes((s.st || {}).phase) ? 'st' : 'now';
  const pend = Object.entries(s.subs || {}).filter(([, x]) => x.st === 'wait');
  const n = s.now || {};
  const nowBody = () => `
    <div class="hp-now">On every screen now: <b>${nowLabel(n)}</b>${n.kind !== 'ambient' ? ' <button class="chip" data-hp="end">End it</button>' : ''}${n.kind === 'finale' ? ' <button class="chip" data-hp="next">Next ▶</button>' : ''}</div>
    <div class="hp-grid">
      <button class="hp-big" data-hp="game"><span>🎬</span>Start GENERATIONS<small>the game show, on the TV</small></button>
      <button class="hp-big" data-hp="flash"><span>⚡</span>Flash quiz<small>one question, every phone</small></button>
      <button class="hp-big" data-hp="poll"><span>📊</span>Hot-take poll<small>the room votes</small></button>
      <button class="hp-big" data-hp="awards"><span>🏆</span>Awards<small>end the night strong</small></button>
      <button class="hp-big" data-hp="mlt"><span>🫵🏾</span>Most Likely To<small>vote for a guest</small></button>
      <button class="hp-big" data-hp="tot"><span>↔️</span>This or That<small>5 quick picks</small></button>
      <button class="hp-big" data-hp="quip"><span>😂</span>Answer Off<small>funniest answer wins</small></button>
    </div>
    <div class="hp-l">O'Clock alerts</div>
    <div class="hp-chips">${OCLOCK.filter((o) => !o.sip || s.sip.on).map((o) => `<button class="chip" data-hp="oclock" data-id="${o.id}">${o.emoji} ${esc(o.t)}</button>`).join('')}</div>
    <div class="hp-l">Pop-up events</div>
    <div class="hp-chips">${POPUPS.map((p) => `<button class="chip" data-hp="popup" data-id="${p.id}">${p.emoji} ${esc(p.t)}</button>`).join('')}</div>
    <div class="hp-row"><input id="hp-ann" maxlength="200" placeholder="📣 Announcement to every phone…"><button class="btn sm" data-hp="ann">Send</button></div>`;
  const approveBody = () => (pend.length ? pend.map(([sid, x]) => { const mi = mission(x.mid) || {}; const p = (s.players || {})[x.pid] || {}; return `<div class="hp-sub">${x.media && ctx.photos[x.media] ? `<img src="${ctx.photos[x.media]}" alt="">` : `<div class="hp-txt">${esc(x.text || '(did it in person)')}</div>`}<div><b>${esc(p.name || '')}</b> · ${esc(mi.t || '')}<br><small>👍🏾 ${Object.keys(x.up || {}).length} · 👎🏾 ${Object.keys(x.dn || {}).length}</small></div><button class="chip ok" data-hp="approve" data-sid="${sid}" data-ok="1">✅</button><button class="chip" data-hp="approve" data-sid="${sid}" data-ok="0">❌</button></div>`; }).join('') : '<p class="hp-muted">Nothing waiting. Photos and missions the room hasn\'t voted on show up here.</p>');
  const planBody = () => `
    <p class="hp-muted">The app runs the night for you: each item can start its game or alert by itself at that time, and every phone gets a 5-minute heads-up.</p>
    ${!s.sched.length ? (s.mode === 'weekend' ? '<button class="btn sm" data-hp="plan">✨ Use the starter weekend plan (Fri, Sat, Sun)</button>' : '<button class="btn sm" data-hp="partyplan">✨ Plan tonight for me (a cue every 30 minutes, starting next hour)</button>') : ''}
    <div class="hp-row wrap">${s.mode === 'weekend' ? `<select id="hp-day">${DAYS.map((d) => `<option ${d === 'Sat' ? 'selected' : ''}>${d}</option>`).join('')}</select>` : '<input type="hidden" id="hp-day" value="Tonight">'}<input id="hp-time" type="time" value="${nextHalf()}"><select id="hp-cue">${CUES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><input id="hp-t" placeholder="What's happening (optional with a cue)" maxlength="60"><input id="hp-where" placeholder="Where (optional)" maxlength="40"><button class="btn sm" data-hp="sched">Add</button></div>
    ${s.mode !== 'weekend' ? s.sched.map((x) => `<div class="hp-item">${x.done ? '✔️' : '🕒'} ${fmtTime(x.time)} · ${esc(x.t)}${x.cue ? ' <small>(auto)</small>' : ''} <button class="x" data-hp="unsched" data-id="${x.id}">✕</button></div>`).join('') : ''}
    ${s.mode !== 'weekend' ? '' : DAYS.filter((d) => s.sched.some((x) => x.day === d) || s.themes[d]).map((d) => `<div class="hp-day"><b>${d}</b> <input class="hp-theme" data-day="${d}" value="${esc(s.themes[d] || '')}" placeholder="Theme for ${d}"></div>${s.sched.filter((x) => x.day === d).map((x) => `<div class="hp-item">${fmtTime(x.time)} · ${esc(x.t)}${x.where ? ` <small>@ ${esc(x.where)}</small>` : ''} <button class="x" data-hp="unsched" data-id="${x.id}">✕</button></div>`).join('')}`).join('')}`;
  void cueTitle;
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
  const G = Object.entries(s.guests || {}).sort((a, b) => (b[1].arr ? 1 : 0) - (a[1].arr ? 1 : 0) || a[1].name.localeCompare(b[1].name));
  const arrivedN = G.filter(([, g]) => g.arr).length;
  const going = G.filter(([, g]) => g.rsvp === 'yes'), plus = G.reduce((n, [, g]) => n + (g.rsvp === 'yes' ? g.plus || 0 : 0), 0);
  const stIso = s.start ? new Date(s.start - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
  const guestBody = () => `
    <div class="hp-cup"><span>✅ ${arrivedN} here</span><span>💌 ${going.length} going${plus ? ` +${plus}` : ''}</span><span>🤔 ${G.filter(([, g]) => g.rsvp === 'maybe').length} maybe</span><span>${G.length} on the list</span></div>
    <div class="hp-row wrap"><label class="hp-muted">Party starts <input type="datetime-local" id="hp-start" value="${stIso}"></label><button class="btn sm" data-hp="start">Save</button></div>
    <p class="hp-muted">Before it starts, the guest link shows an RSVP (going, maybe, can't make it, plus-ones). On the day, it's the door check-in. RSVPs from the 💌 Invite page land here too.</p>
    <textarea id="hp-gadd" rows="2" placeholder="Add names, one per line (for the sign-in list)"></textarea><button class="btn sm" data-hp="guestAdd">Add to the list</button>
    ${G.map(([gid, g]) => `<div class="hp-item">${g.arr ? '✅' : '⬜'} <b>${esc(g.name)}</b> <small>${esc({ yes: 'going', maybe: 'maybe', no: "can't make it", invited: 'invited', 'walk-in': 'walk-in' }[g.rsvp] || '')}${g.plus ? ` +${g.plus}` : ''}${g.note ? ` · ${esc(g.note)}` : ''}</small> ${g.pid ? '' : `<button class="chip" data-hp="checkin" data-gid="${gid}">${g.arr ? 'Undo' : 'Check in'}</button>`} <button class="x" data-hp="guestDel" data-gid="${gid}">✕</button></div>`).join('')}`;
  const sipBody = () => `
    <p class="hp-muted">${esc(SIP_RESP)} Guests choose for themselves on their phones. Anyone not drinking gets a toast or water card instead. Same points either way.</p>
    <div class="hp-row wrap"><label class="hp-muted"><input type="checkbox" id="hp-sipon" ${s.sip.on ? 'checked' : ''}> Grown Folks Sip Mode (21+)</label>
      <label class="hp-muted">Limit per person <select id="hp-cap">${[1, 2, 3, 4, 5, 6].map((n) => `<option ${s.sip.cap === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="hp-muted">Shot O'Clock every <select id="hp-every">${[[0, 'Only when I tap it'], [30, '30 min'], [45, '45 min'], [60, '1 hour'], [90, '90 min']].map(([v, l]) => `<option value="${v}" ${s.sip.every === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button class="btn sm" data-hp="sip">Save</button></div>
    ${s.sip.on && s.sip.every && s.sip.next ? `<p class="hp-muted">Next Shot O'Clock around ${new Date(s.sip.next).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. A Water O'Clock follows every second round.</p>` : ''}
    <div class="hp-chips">${OCLOCK.filter((o) => !o.sip || s.sip.on).map((o) => `<button class="chip" data-hp="oclock" data-id="${o.id}">${o.emoji} ${esc(o.t)}</button>`).join('')}</div>`;
  const suSec = sec('su', `🎭 The Setup${(s.su || {}).phase === 'live' ? ' <span class="hp-badge">LIVE</span>' : ''}`, suHostBody, s);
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
  const stSec = sec('st', `🧵 String${(s.st || {}).phase === 'play' ? ' <span class="hp-badge">LIVE</span>' : ''}`, stHostBody, s);
  const uoSec = sec('uo', `🔥 Unpopular Opinion${(s.uo || {}).phase === 'play' ? ' <span class="hp-badge">LIVE</span>' : ''}`, uoHostBody, s);
  if (s.mode === 'opinion') return `<div class="hp">${uoSec}${stSec}${drSec}${sec('now', '🎛️ Announcements and awards', nowBody, s)}${inviteSec}${rulesSec}${sec('event', '⚙️ Event and screens', eventBody, s)}</div>`;
  if (s.mode === 'killer') return `<div class="hp">${mmSec}${stSec}${drSec}${sec('now', '🎛️ Announcements and awards', nowBody, s)}${inviteSec}${rulesSec}${sec('event', '⚙️ Event and screens', eventBody, s)}</div>`;
  return `<div class="hp">
    ${sec('now', '🎛️ Right now', nowBody, s)}
    ${suSec}
    ${mmSec}
    ${stSec}
    ${uoSec}
    ${drSec}
    ${sec('approve', `✅ Approve${pend.length ? ` <span class="hp-badge">${pend.length}</span>` : ''}`, approveBody, s)}
    ${sec('guests', `📝 Guest list${arrivedN ? ` <span class="hp-badge">${arrivedN} here</span>` : ''}`, guestBody, s)}
    ${inviteSec}
    ${sec('plan', s.mode === 'weekend' ? '📅 Schedule' : "📅 Tonight's run of show", planBody, s)}
    ${sec('sip', "🥃 Sip Mode & O'Clock timers", sipBody, s)}
    ${s.mode === 'weekend' ? sec('logi', '🧳 Rooms, meals, rides, sign-ups', logiBody, s) : ''}
    ${sec('bracket', '🏅 Brackets', bracketBody, s)}
    ${sec('story', '🎙️ Story Booth + Family Finale', storyBody, s)}
    ${rulesSec}
    ${sec('event', '⚙️ Event, sides and screens', eventBody, s)}
  </div>`;
}
function listEd(list, label, fields, items, line) {
  return `<div class="hp-l">${label}</div>${(items || []).map((x) => `<div class="hp-item">${line(x)} <button class="x" data-hp="logidel" data-list="${list}" data-id="${x.id}">✕</button></div>`).join('')}
    <div class="hp-row wrap">${fields.map(([k, ph]) => `<input data-f="${list}.${k}" placeholder="${ph}" maxlength="60">`).join('')}<button class="btn sm" data-hp="logiadd" data-list="${list}">Add</button></div>`;
}
export function nowLabel(n) {
  return ({ ambient: 'the party screen (photos, scores, what\'s next)', popup: `${n.emoji || ''} ${n.t || ''}`, flash: '⚡ Flash quiz', poll: '📊 Hot-take poll', game: '🎬 GENERATIONS', finale: '🎙️ Family Finale', finaleEnd: '🎙️ Family Finale results', awards: '🏆 Awards', oclock: `${n.emoji || ''} ${n.t || ''}`, mlt: '🫵🏾 Most Likely To', tot: '↔️ This or That', quip: '😂 Answer Off', mmEnd: '🔪 Who Did It? reveal', st: '🧵 String', stEnd: '🧵 String results', uo: '🔥 Unpopular Opinion', uoEnd: '🔥 Unpopular Opinion results', dr: '🎨 Draw It!', drEnd: '🎨 Draw It! results' })[n.kind] || n.kind;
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
      case 'game': case 'flash': case 'poll': case 'awards': case 'end': case 'next': case 'finale': case 'mlt': case 'tot': case 'quip': send({ cmd }); break;
      case 'oclock': send({ cmd, id: d.id }); break;
      case 'partyplan': send({ cmd: 'sched', op: 'partyplan' }); break;
      case 'guestAdd': if (v('hp-gadd')) { send({ cmd, names: v('hp-gadd').split('\n') }); root.querySelector('#hp-gadd').value = ''; } break;
      case 'guestDel': send({ cmd, gid: d.gid }); break;
      case 'checkin': send({ cmd, gid: d.gid }); break;
      case 'start': send({ cmd, ts: v('hp-start') ? new Date(v('hp-start')).getTime() : 0 }); break;
      case 'sip': send({ cmd, on: root.querySelector('#hp-sipon').checked, cap: +v('hp-cap'), every: +v('hp-every') }); break;
      case 'popup': send({ cmd, id: d.id }); break;
      case 'ann': if (v('hp-ann')) { send({ cmd, text: v('hp-ann') }); root.querySelector('#hp-ann').value = ''; } break;
      case 'approve': send({ cmd, sid: d.sid, ok: d.ok === '1' }); break;
      case 'plan': send({ cmd: 'sched', op: 'plan' }); break;
      case 'sched': { const cue = v('hp-cue'); const t = v('hp-t') || (cue ? cueTitle(cue) : ''); if (t) send({ cmd, op: 'add', day: v('hp-day'), time: v('hp-time'), t, where: v('hp-where'), cue }); break; }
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
      case 'stopt': send({ cmd: 'st', op: 'opt', opt: { [d.k]: d.v } }); break;
      case 'stop': if (d.op === 'end' && !confirm('End String now?')) return; send({ cmd: 'st', op: d.op, v: d.v }); break;
      case 'sttopic': if (v('st-topic')) { send({ cmd: 'st', op: 'topic', t: v('st-topic') }); root.querySelector('#st-topic').value = ''; } break;
      case 'dropt': send({ cmd: 'dr', op: 'opt', [d.k]: d.v }); break;
      case 'drop': send({ cmd: 'dr', op: d.op }); break;
      case 'rule': send({ cmd: 'rules', [d.k]: d.k === 'spice' ? d.v : !!d.v }); break;
      case 'kick': if (confirm(`Remove ${d.n}? They won't be able to rejoin.`)) send({ cmd: 'kick', pid: d.pid }); break;
      case 'suopt': send({ cmd: 'su', op: 'opt', opt: { [d.k]: d.v } }); break;
      case 'su': if (d.op === 'end' && !confirm('End The Setup and show the winner?')) return; send({ cmd: 'su', op: d.op }); break;
      case 'mmopt': send({ cmd: 'mm', op: 'opt', opt: { [d.k]: d.v } }); break;
      case 'mmop': if (d.op === 'end' && !confirm('End Who Did It? and reveal the killer?')) return; send({ cmd: 'mm', op: d.op, pid: d.pid }); break;
      case 'branches': send({ cmd, list: v('hp-branches').split('\n') }); break;
      default: return;
    }
    flash();
  };
  root.onchange = (e) => { const t = e.target.closest('.hp-theme'); if (t) send({ cmd: 'sched', op: 'theme', day: t.dataset.day, text: t.value }); };
}

function nextHalf() { const d = new Date(); let h = d.getHours(), m = d.getMinutes() < 30 ? 30 : 0; if (!m) h = (h + 1) % 24; return `${String(h).padStart(2, '0')}:${m ? '30' : '00'}`; }

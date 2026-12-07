// THE FUNCTION: what 🔥 Unpopular Opinion looks like on phones, the TV and in the host panel.
import { esc, av } from './ui.js';
import { UO_BUCKETS, UO_CATS, OPINIONS } from '../opinions.js';
import { UO_ROUNDS, UO_SRC, UO_SPICE, UO_PTS, UO_MAXSUB, subsOf, freshSubs } from './opinion.js';
import { unob } from './murder.js';

const nm = (s, p) => esc((s.players[p] || {}).name || 'Somebody');
const left = (end) => Math.max(0, Math.ceil((end - Date.now()) / 1000));
const bar = (cur, total) => `<div class="uo-time"><i style="width:${Math.max(0, Math.min(100, ((cur.end - Date.now()) / total) * 100))}%"></i></div>`;
const catLabel = (c) => (c === 'family' ? '🏠 Dropped by somebody here' : UO_CATS[c] || '🔥');

// ---------------- phone ----------------
let pick = { id: '', a: null, g: null }, draft = '', named = true, sentAt = 0;

/** The submit box. compact = a smaller version for the Party Room home screen. */
export function uoSubmitCard(s, pid, compact) {
  const u = s.uo || {}, mine = subsOf(u, pid);
  const full = mine.length >= UO_MAXSUB;
  return `<div class="fn-big uo-sub ${compact ? 'compact' : ''}"><div class="k">🔥 DROP AN UNPOPULAR OPINION</div>
    ${compact ? '' : '<p>Got a take the family is going to fight you on? Drop it. It shows up anonymous, and everybody guesses who said it.</p>'}
    ${full ? `<p class="fn-tiny">You dropped ${UO_MAXSUB}. That's the limit. 😅</p>` : `<textarea id="uo-in" maxlength="140" rows="2" placeholder="Unpopular opinion: …">${esc(draft)}</textarea>
    <label class="uo-named"><input type="checkbox" id="uo-named" data-act="uo-named" ${named ? 'checked' : ''}> Let people guess it was me (shows my name at the end)</label>
    <button class="btn big" data-act="uo-send">🔥 Drop it</button>`}
    ${mine.length ? `<details class="uo-mine"><summary>Your drops (${mine.length}/${UO_MAXSUB})</summary>${mine.map((x) => `<div>${x.used ? '✅' : '⏳'} ${esc(x.t)}</div>`).join('')}</details>` : ''}
    ${Date.now() - sentAt < 4000 ? '<div class="uo-ok">🔥 Dropped! Keep it to yourself.</div>' : ''}</div>`;
}

/** Cards for the phone's Home tab while a set is on, or in the Unpopular Opinion version. */
export function uoPhone(s, pid) {
  const u = s.uo || {}, n = s.now || {};
  if (n.kind === 'uoEnd') return endCard(s, pid);
  if (u.phase !== 'play' || !u.cur) return s.mode === 'opinion' ? lobbyCard(s, pid) : '';
  const c = u.cur, head = `<div class="k">🔥 UNPOPULAR OPINION · ${u.n} OF ${u.total} · ${left(c.end)}s</div>`;
  const op = `<div class="uo-op">“${esc(c.t)}”</div><div class="uo-cat">${catLabel(c.c)}</div>`;
  if (pick.id !== c.id) pick = { id: c.id, a: null, g: null };
  if (c.stage === 'vote') {
    const mine = (c.votes || {})[pid];
    if (mine) return `<div class="fn-big uo">${head}${op}<div class="uo-locked">🔒 Locked in: <b>${mine.a ? '👍🏾 Agree' : '👎🏾 Disagree'}</b>, and you think <b>${UO_BUCKETS[mine.g].t.toLowerCase()}</b> agree${mine.g === 0 ? 's' : ''}.</div><p class="fn-tiny">Waiting on everybody…</p></div>`;
    return `<div class="fn-big uo">${head}${op}
      <div class="uo-l">1. What do YOU think?</div>
      <div class="fn-2"><button class="btn big uo-a ${pick.a === 1 ? 'on' : ''}" data-act="uo-a" data-v="1">👍🏾 Agree</button><button class="btn big uo-d ${pick.a === 0 ? 'on' : ''}" data-act="uo-a" data-v="0">👎🏾 Disagree</button></div>
      <div class="uo-l">2. How much of the ROOM agrees?</div>
      <div class="uo-bk">${UO_BUCKETS.map((b, i) => `<button class="${pick.g === i ? 'on' : ''}" data-act="uo-g" data-v="${i}"><span>${b.e}</span>${b.t}</button>`).join('')}</div>
      <button class="btn big" data-act="uo-lock" ${pick.a === null || pick.g === null ? 'disabled' : ''}>🔒 Lock it in</button>
      <p class="fn-tiny">Guess the room right: +${UO_PTS.right}</p></div>`;
  }
  if (c.stage === 'who') {
    const mineOb = c.by && unob(c.by) === pid;
    if (mineOb) return `<div class="fn-big uo">${head}${op}<div class="uo-locked">🤫 This one's YOURS. Keep a straight face while they guess. +${UO_PTS.fooled} for everybody you fool.</div></div>`;
    const g = (c.who || {})[pid];
    const others = Object.keys(s.players).filter((p) => p !== pid);
    return `<div class="fn-big uo">${head}${op}<div class="uo-l">👀 Who dropped this one?</div>
      <div class="uo-who">${others.map((p) => `<button class="${g === p ? 'on' : ''}" data-act="uo-who" data-who="${p}">${av(s.players[p], 46)}<span>${nm(s, p)}</span></button>`).join('')}</div>
      <p class="fn-tiny">Right guess: +${UO_PTS.who}${g ? ' · you can change it' : ''}</p></div>`;
  }
  const r = c.res || {}, mine = (c.votes || {})[pid];
  const right = (r.right || []).includes(pid), isl = (r.island || []).includes(pid), whoOk = (r.whoRight || []).includes(pid);
  const yours = r.author === pid;
  return `<div class="fn-big uo">${head}${op}
    <div class="uo-split"><i style="width:${r.pct}%"></i><span>👍🏾 ${r.pct}% agree</span><span>👎🏾 ${100 - r.pct}%</span></div>
    <div class="uo-l">The room: <b>${UO_BUCKETS[r.b].e} ${UO_BUCKETS[r.b].t}</b></div>
    ${mine ? `<div class="mm-res ${right ? 'ok' : 'no'}">${right ? `🔮 You read the room! +${UO_PTS.right}` : `You guessed ${UO_BUCKETS[mine.g].t.toLowerCase()}. Not quite.`}</div>` : ''}
    ${isl ? '<div class="uo-island">🏝️ You\'re on an island with this one.</div>' : ''}
    ${r.author && c.named ? `<p>Dropped by <b>${nm(s, r.author)}</b>${whoOk ? ` · you called it! +${UO_PTS.who}` : ''}${r.hot ? ' · 🌶️ CERTIFIED UNPOPULAR' : ''}</p>` : ''}
    ${yours && r.hot ? `<div class="mm-res ok">🌶️ Certified Unpopular! +${UO_PTS.hot}</div>` : ''}</div>`;
}
function lobbyCard(s, pid) {
  const u = s.uo || {};
  return `<div class="fn-big uo"><div class="e">🔥</div><div class="k">UNPOPULAR OPINION</div><h2>Say it with your chest.</h2>
    <p>Every round: agree or disagree, then guess how much of the room is with you. Read the room right and you score. End up alone and you're on an island. 🏝️</p>
    <p class="fn-tiny">${freshSubs(u).length} opinion${freshSubs(u).length === 1 ? '' : 's'} dropped so far · the host starts it</p></div>${uoSubmitCard(s, pid)}`;
}
function endCard(s, pid) {
  const u = s.uo || {}, pts = (u.game || {})[pid] || 0;
  const rank = Object.entries(u.game || {}).sort((a, b) => b[1] - a[1]).findIndex(([p]) => p === pid);
  return `<div class="fn-big uo"><div class="e">🔥</div><div class="k">UNPOPULAR OPINION · THAT'S A WRAP</div>
    <h2>${pts ? `+${pts} for you` : 'No points this time'}</h2>${rank === 0 ? '<div class="mm-res ok">🔮 You read the room best!</div>' : ''}
    <p>Check the TV for the hottest take of the night.</p><button class="btn navy sm fn-share" data-act="share-uo">📤 Share the results</button></div>${s.mode === 'opinion' ? uoSubmitCard(s, pid) : ''}`;
}

export function uoClick(act, d, send, toast, rerender) {
  const grab = () => { const el = document.getElementById('uo-in'); if (el) draft = el.value; const ch = document.getElementById('uo-named'); if (ch) named = ch.checked; };
  switch (act) {
    case 'uo-named': { const el = document.getElementById('uo-in'); if (el) draft = el.value; named = !named; break; }
    case 'uo-a': grab(); pick.a = +d.v; break;
    case 'uo-g': grab(); pick.g = +d.v; break;
    case 'uo-lock': if (pick.a === null || pick.g === null) return true; send({ type: 'uoVote', a: pick.a, g: pick.g }); toast('🔒 Locked in'); break;
    case 'uo-who': send({ type: 'uoWho', who: d.who }); toast('👀 Guess saved'); break;
    case 'uo-send': { grab(); const t = draft.trim(); if (t.length < 6) { toast('Say a little more than that 😅'); return true; } send({ type: 'uoSub', t, named }); draft = ''; sentAt = Date.now(); setTimeout(rerender, 4100); toast('🔥 Dropped!'); break; }
    default: return false;
  }
  rerender();
  return true;
}
/** keep typed text when the phone redraws */
export function uoKeepDraft() { const el = document.getElementById('uo-in'); if (el) draft = el.value; }

// ---------------- TV ----------------
export function uoTvLobby(s) {
  const u = s.uo || {}, n = freshSubs(u).length;
  const fam = OPINIONS.filter((o) => !o.g);
  const sample = fam[((Date.now() / 8000) | 0) % fam.length];
  return `<div class="uo-tv lobby"><div class="uo-logo">🔥 UNPOPULAR OPINION</div><h2>Say it with your chest.</h2>
    <div class="uo-sample">“${esc(sample.t)}”<small>Agree or disagree?</small></div>
    <ol class="mm-how"><li><b>Drop your own</b> unpopular opinions on your phone. Nobody knows they're yours.</li>
    <li>Each round: <b>agree or disagree</b>, then <b>guess how much of the room agrees</b>. Read the room right and you score.</li>
    <li>Your own opinion comes up? Everybody guesses who dropped it. Keep a straight face.</li></ol>
    <p class="uo-n">🔥 ${n} dropped so far · ${Object.keys(s.players || {}).length} here</p></div>`;
}
export function uoTvLive(s) {
  const u = s.uo || {}, c = u.cur;
  if (!c) return uoTvLobby(s);
  const head = `<div class="uo-tvh"><span class="uo-logo sm">🔥 UNPOPULAR OPINION</span><span class="uo-cnt">${u.n} / ${u.total}</span></div>`;
  const op = `<div class="uo-cat">${catLabel(c.c)}</div><div class="uo-big">“${esc(c.t)}”</div>`;
  const ids = Object.keys(s.players || {});
  if (c.stage === 'vote') {
    return `<div class="uo-tv">${head}${op}${bar(c, c.dur || 25000)}<div class="uo-voted">${ids.map((p) => `<div class="${c.votes[p] ? 'in' : ''}">${av(s.players[p], 54, c.votes[p] ? 'cheer' : 'idle')}<span>${nm(s, p)}</span></div>`).join('')}</div>
      <div class="uo-foot">On your phone: <b>agree or disagree</b>, then guess how much of the room agrees · ${Object.keys(c.votes).length}/${ids.length} in · ${left(c.end)}s</div></div>`;
  }
  if (c.stage === 'who') {
    return `<div class="uo-tv">${head}${op}${bar(c, c.dur || 20000)}<h2 class="uo-whoh">👀 Somebody in this room said this. WHO?</h2>
      <div class="uo-voted">${ids.map((p) => `<div class="${c.who[p] ? 'in' : ''}">${av(s.players[p], 54, 'idle')}<span>${nm(s, p)}</span></div>`).join('')}</div>
      <div class="uo-foot">Guess on your phone · ${left(c.end)}s</div></div>`;
  }
  const r = c.res || {};
  const names = (l) => l.map((p) => `<span class="uo-chip">${av(s.players[p], 34)} ${nm(s, p)}</span>`).join('');
  return `<div class="uo-tv reveal">${head}${op}
    <div class="uo-bigsplit"><div class="a" style="width:${Math.max(r.pct, 0)}%"><b>${r.pct}%</b> agree</div><div class="d" style="width:${100 - r.pct}%"><b>${100 - r.pct}%</b> disagree</div></div>
    <div class="uo-verdict">${UO_BUCKETS[r.b].e} <b>${UO_BUCKETS[r.b].t.toUpperCase()}</b> ${r.b === 0 ? 'agreed. Truly unpopular.' : r.b === 4 ? 'agreed. Not unpopular at all!' : 'agreed.'}</div>
    <div class="uo-rows">
      ${(r.right || []).length ? `<div><em>🔮 Read the room (+${UO_PTS.right})</em>${names(r.right)}</div>` : '<div><em>🔮 Nobody read the room</em></div>'}
      ${(r.island || []).length ? `<div class="isl"><em>🏝️ On an island</em>${names(r.island)}</div>` : ''}
      ${r.author && c.named ? `<div class="by"><em>👀 Dropped by</em><span class="uo-chip big">${av(s.players[r.author], 54, r.hot ? 'cheer' : 'gasp')} ${nm(s, r.author)}</span>${r.hot ? '<b class="uo-hot">🌶️ CERTIFIED UNPOPULAR</b>' : ''}${(r.whoRight || []).length ? `<small>${(r.whoRight || []).length} called it</small>` : '<small>Nobody guessed it!</small>'}</div>` : ''}
    </div></div>`;
}
export function uoTvEnd(s) {
  const u = s.uo || {}, top = Object.entries(u.game || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const H = (u.hist || []).filter((h) => h.total >= 2);
  const hot = H.slice().sort((a, b) => a.pct - b.pct)[0], warm = H.slice().sort((a, b) => b.pct - a.pct)[0];
  return `<div class="uo-tv end"><div class="uo-logo">🔥 UNPOPULAR OPINION</div><h2>That's a wrap!</h2>
    <div class="uo-endgrid">
      <div class="uo-box"><div class="h">🔮 READ THE ROOM BEST</div>${top.length ? top.map(([p, n], i) => `<div class="uo-rk">${i === 0 ? '👑' : i + 1} ${av(s.players[p], 40)} <b>${nm(s, p)}</b><span>+${n}</span></div>`).join('') : '<p>Nobody scored. Wow.</p>'}</div>
      <div class="uo-box">${hot ? `<div class="h">🌶️ HOTTEST TAKE</div><div class="uo-q">“${esc(hot.t)}”</div><p>Only ${hot.pct}% agreed${hot.by ? ` · dropped by <b>${nm(s, hot.by)}</b>` : ''}</p>` : ''}
        ${warm && warm !== hot ? `<div class="h">🤝 NOT SO UNPOPULAR</div><div class="uo-q">“${esc(warm.t)}”</div><p>${warm.pct}% agreed</p>` : ''}</div>
    </div></div>`;
}

// ---------------- host panel ----------------
export function uoHostBody(s) {
  const u = s.uo || {}, o = u.opt || {};
  const ch = (k, list) => list.map(([v, l]) => `<button class="chip ${String(o[k]) === String(v) ? 'on' : ''}" data-hp="uoopt" data-k="${k}" data-v="${v}">${l}</button>`).join('');
  const subs = Object.entries(u.subs || {}).filter(([, x]) => !x.used).sort((a, b) => b[1].at - a[1].at);
  if (u.phase === 'play' && u.cur) {
    return `<div class="hp-now">🔥 Opinion ${u.n} of ${u.total} · ${u.cur.stage === 'vote' ? 'voting' : u.cur.stage === 'who' ? 'guessing who' : 'reveal'}</div>
      <p class="hp-muted">It moves on by itself. Use Next to skip ahead.</p>
      <div class="hp-chips"><button class="btn sm" data-hp="uoop" data-op="next">⏭️ Next</button><button class="chip" data-hp="uoop" data-op="end">🛑 End the set</button></div>`;
  }
  return `<p>An opinion hits the TV. Everybody agrees or disagrees and guesses how much of the room agrees. Guests can drop their own from their phone.</p>
    <div class="hp-chips"><button class="btn sm" data-hp="uoop" data-op="start">🔥 Play a set</button>${s.mode !== 'opinion' ? '<button class="chip" data-hp="uoop" data-op="start" data-one="1">⚡ Just one, right now</button>' : ''}</div>
    <div class="hp-l">How many?</div><div class="hp-chips">${ch('rounds', UO_ROUNDS)}</div>
    <div class="hp-l">Where do the opinions come from?</div><div class="hp-chips">${ch('src', UO_SRC)}</div>
    <div class="hp-l">Spice level</div><div class="hp-chips">${ch('spice', UO_SPICE)}</div>
    <div class="hp-l">Deck categories ${o.cats && o.cats.length ? '' : '(all)'}</div><div class="hp-chips"><button class="chip ${!(o.cats || []).length ? 'on' : ''}" data-hp="uoopt" data-k="cat" data-v="all">All</button>${Object.entries(UO_CATS).filter(([k]) => k !== 'grown').map(([k, l]) => `<button class="chip ${(o.cats || []).includes(k) ? 'on' : ''}" data-hp="uoopt" data-k="cat" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="hp-l">Dropped by guests (${subs.length}) · names stay hidden</div>
    ${subs.length ? `<div class="uo-hlist">${subs.map(([id, x]) => `<div class="${x.hid ? 'hid' : ''}"><span>${esc(x.t)}</span><button class="chip" data-hp="uoop" data-op="hide" data-id="${id}">${x.hid ? '↺ Use it' : '🙈 Skip'}</button></div>`).join('')}</div>` : '<p class="hp-muted">None yet. Guests tap 🔥 Drop an opinion on their phone.</p>'}
    ${u.phase === 'over' ? '<button class="chip" data-hp="uoop" data-op="off">Put it away</button>' : ''}`;
}

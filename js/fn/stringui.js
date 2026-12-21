// THE FUNCTION: what 🧵 String looks like on phones, the TV and in the host panel.
import { esc, av } from './ui.js';
import { ST_TIME, ST_LIVES, ST_ROUNDS, ST_TEAMS, ST_DECKS, ST_PTS, sideOf, sideName, aliveSides, towelable, voters, tallyTowel, TOPICS } from './string.js';

const left = (end) => Math.max(0, Math.ceil(((end || 0) - Date.now()) / 1000));
const pname = (s, p) => esc((s.players[p] || {}).name || 'Somebody');
const sn = (g, k, s) => esc(sideName(g, k, s));
const strikesOf = (g, x) => `<span class="st-x">${Array.from({ length: g.opt.lives }, (_, i) => `<i class="${i < x.strikes ? 'on' : ''}"></i>`).join('')}</span>`;
const sideTag = (g, k, s, big) => { const x = g.sides[k] || {}; return x.team ? `<span class="st-team" style="--c:${x.c}">${esc(x.name)}</span>` : `<span class="st-who">${av(s.players[x.m[0]], big ? 54 : 30)} ${sn(g, k, s)}</span>`; };
const WHY = { time: '⏰ Out of time', dup: '♻️ Already on the list', none: '🤷🏾 Got nothing', toss: '🟥 Tossed by the room', wrong: '🟥 Wrong towel' };
function lastLine(g, s) {
  const L = g.last; if (!L || Date.now() - L.at > 7000) return '';
  const [said, was] = String(L.t || '').split('|');
  const extra = L.why === 'dup' ? `: "${esc(said)}" (already said as "${esc(was)}")` : L.t && L.why !== 'dup' ? `: "${esc(L.t)}"` : '';
  return `<div class="st-last ${L.out ? 'out' : ''}" data-k="${L.id}">${WHY[L.why] || ''} · <b>${sn(g, L.side, s)}</b>${extra}${L.out ? ' · <b>OUT</b>' : ' · strike'}</div>`;
}

// ---------------- phone ----------------
let draft = '', draftFor = '';
export function stPhone(s, pid) {
  const g = s.st || {}, n = s.now || {};
  if (n.kind === 'stEnd' || g.phase === 'over') return endCard(s, pid);
  if (g.phase === 'lobby') return lobbyCard(s);
  if (g.phase !== 'play') return '';
  const mine = sideOf(g, pid), me = g.sides[mine];
  const tp = g.topic || {};
  const head = `<div class="k">🧵 STRING · TOPIC ${g.n} OF ${g.total}</div><div class="st-topic">${esc(tp.t || '')}</div>${tp.s ? '<div class="st-sing">🎶 Sing a line out loud first, then type the song</div>' : ''}`;
  const myLine = me ? `<div class="st-me">${me.team ? `You're on <b style="color:${me.c}">${esc(me.name)}</b> · ` : ''}${me.out ? '<b>You\'re out of this topic</b>' : `Strikes ${strikesOf(g, me)}`}</div>` : '<div class="st-me">You\'re in on the next topic.</div>';
  const recent = (g.list || []).slice(-6).reverse();
  const list = recent.length ? `<div class="st-plist">${recent.map((x) => `<span class="${x.tossed ? 'tossed' : ''}">${esc(x.t)}</span>`).join('')}</div><div class="fn-tiny">${(g.list || []).filter((x) => !x.tossed).length} on the list</div>` : '';
  if (g.stage === 'ready') return `<div class="fn-big st">${head}<h2>Get ready…</h2><p>${left(g.end)}s</p>${tp.ex ? `<p class="fn-tiny">Like: ${esc(tp.ex)}</p>` : ''}${myLine}</div>`;
  if (g.stage === 'towel' || g.stage === 'ruled') {
    const c = g.ch || {}, r = c.res, T = tallyTowel(g, s);
    const canVote = voters(g, s).includes(pid), v = (c.votes || {})[pid];
    let body;
    if (r) body = `<div class="mm-res ${r.toss ? 'no' : 'ok'}">${r.toss ? `🟥 TOSSED. "${esc(c.t)}" is off the list.` : `✅ IT STAYS. "${esc(c.t)}" counts.`}${r.host ? ' (host\'s call)' : ''}</div>`;
    else if (pid === c.who) body = `<p><b>${pname(s, c.by)}</b> says your answer doesn't count. Defend it out loud!</p><p class="fn-tiny">${T.keep + T.toss} of ${T.n} voted</p>`;
    else if (pid === c.by && !canVote) body = '<p>You threw the towel. Make your case out loud!</p><p class="fn-tiny">Wrong towel = a strike on you.</p>';
    else if (canVote) body = `<p>Does it count?</p><div class="fn-2"><button class="btn big st-keep ${v === 1 ? 'on' : ''}" data-act="st-vote" data-v="1">✅ Keep it</button><button class="btn big st-toss ${v === 0 ? 'on' : ''}" data-act="st-vote" data-v="0">🟥 Toss it</button></div><p class="fn-tiny">${v !== undefined ? 'Voted. You can change it.' : 'A tie keeps the answer.'} · ${left(c.end)}s</p>`;
    else body = '<p>The room is voting…</p>';
    return `<div class="fn-big st towel"><div class="k">🟥 RED TOWEL!</div><div class="st-ch">"${esc(c.t)}"</div><p class="fn-tiny">${pname(s, c.by)} threw it on ${sn(g, c.vs, s)}'s answer for <b>${esc(tp.t || '')}</b></p>${body}</div>`;
  }
  if (g.stage === 'roundEnd') {
    const r = g.res || {}, won = r.win && r.win === mine;
    return `<div class="fn-big st">${head}<h2>${r.win ? (won ? '🏆 You won this topic!' : `🏆 ${sn(g, r.win, s)} won it`) : 'Topic skipped'}</h2><p>${r.n} answers on the list.${won ? ` +${ST_PTS.win}` : ''}</p><p class="fn-tiny">${g.q && g.q.length ? 'Next topic in a few seconds…' : 'That was the last one!'}</p></div>`;
  }
  // a turn
  const cur = g.cur || {}, up = cur.side === mine && me && !me.out;
  const tw = towelable(g);
  const canTowel = tw && me && !me.out && tw.side !== mine;
  const tow = canTowel ? `<div class="st-twl"><div>${up ? 'Before you answer, does this count?' : 'Newest:'} <b>"${esc(tw.t)}"</b> from ${sn(g, tw.side, s)}</div><button class="btn big st-towel" data-act="st-towel" data-id="${tw.id}">🟥 Throw the red towel</button><p class="fn-tiny">Right: +${ST_PTS.towel} and they get a strike. Wrong: the strike is yours.</p></div>` : '';
  if (up) {
    if (draftFor !== cur.id) { draftFor = cur.id; draft = ''; }
    return `<div class="fn-big st up">${head}<div class="st-your">🎤 YOUR TURN · ${left(cur.end)}s</div><div class="st-bar"><i style="width:${Math.max(0, Math.min(100, ((cur.end - Date.now()) / (cur.dur || 15000)) * 100))}%"></i></div>
      <input id="st-in" class="st-in" maxlength="48" autocomplete="off" autocapitalize="words" placeholder="Type your answer" value="${esc(draft)}">
      <button class="btn big" data-act="st-say">✅ Add it to the list</button>
      <button class="chip" data-act="st-none">🤷🏾 I got nothing (take the strike)</button>
      ${lastLine(g, s)}${tow}${myLine}${list}</div>`;
  }
  return `<div class="fn-big st">${head}<div class="st-upnow">Up now: ${sideTag(g, cur.side, s)} · ${left(cur.end)}s</div>${lastLine(g, s)}${tow}${myLine}${list}</div>`;
}
function lobbyCard(s) {
  return `<div class="fn-big st"><div class="e">🧵</div><div class="k">STRING</div><h2>Keep the list going.</h2>
    <p>A topic goes up. Take turns adding one thing to the list before your clock runs out. No repeats.</p>
    <p>Think somebody's answer doesn't count? <b>Throw the 🟥 red towel</b> before the next answer goes in, and the room votes.</p>
    <p class="fn-tiny">${Object.keys(s.players || {}).length} here · the host starts it</p></div>`;
}
function endCard(s, pid) {
  const g = s.st || {}, pts = (g.game || {})[pid] || 0, mine = sideOf(g, pid);
  const top = Object.entries(g.sides || {}).sort((a, b) => b[1].pts - a[1].pts)[0];
  return `<div class="fn-big st"><div class="e">🧵</div><div class="k">STRING · THAT'S A WRAP</div>
    <h2>${top && top[0] === mine ? '🏆 You took it!' : top ? `🏆 ${sn(g, top[0], s)} took it` : 'That\'s a wrap'}</h2><p>${pts ? `+${pts} for you` : 'No points this time'}</p></div>`;
}
export function stClick(act, d, send, toast, rerender) {
  const grab = () => { const el = document.getElementById('st-in'); if (el) draft = el.value; };
  switch (act) {
    case 'st-say': { grab(); const t = draft.trim(); if (!t) { toast('Type something first'); return true; } send({ type: 'stSay', t }); draft = ''; const el = document.getElementById('st-in'); if (el) el.value = ''; toast('🧵 Added'); break; }
    case 'st-none': send({ type: 'stNone' }); toast('🤷🏾 Strike taken'); break;
    case 'st-towel': send({ type: 'stTowel', id: d.id }); toast('🟥 Towel thrown!'); break;
    case 'st-vote': send({ type: 'stVote', v: +d.v }); toast(+d.v ? '✅ Keep it' : '🟥 Toss it'); break;
    default: return false;
  }
  rerender();
  return true;
}

// ---------------- TV ----------------
const tbar = (end) => `<div class="fn-tbar" data-u="${end}"><i></i><b></b></div>`;
export function stTvLobby(s) {
  const sample = TOPICS[((Date.now() / 9000) | 0) % TOPICS.length];
  return `<div class="st-tv lobby"><div class="st-logo">🧵 STRING</div><h2>Keep the list going.</h2>
    <div class="st-sample">${esc(sample.t)}<small>${esc(sample.ex)}…</small></div>
    <ol class="mm-how"><li>A topic goes up. <b>Take turns</b> adding one thing to the list on your phone.</li>
    <li><b>Strike</b> if your clock runs out or you repeat something already said. Too many strikes and you're out.</li>
    <li>Think an answer doesn't count? <b>Throw the 🟥 red towel</b> before the next play. The room votes. Wrong towel? The strike is yours.</li>
    <li>Last one standing wins the topic.</li></ol>
    <p class="st-n">${Object.keys(s.players || {}).length} here · the host starts it from the 🎛️ Host controls</p></div>`;
}
export function stTvLive(s) {
  const g = s.st || {};
  if (g.phase === 'lobby') return stTvLobby(s);
  if (g.phase === 'over') return stTvEnd(s);
  if (g.phase !== 'play') return stTvLobby(s);
  const tp = g.topic || {};
  const head = `<div class="st-tvh"><span class="st-logo sm">🧵 STRING</span><span class="st-cnt">Topic ${g.n} / ${g.total}</span></div>
    <div class="st-tvtopic" data-k="${esc(g.rid || '')}">${esc(tp.t || '')}</div>${tp.s ? '<div class="st-sing">🎶 Sing a line out loud, then type the song</div>' : ''}`;
  const sides = (g.order || []).map((k) => { const x = g.sides[k]; return `<div class="st-side ${x.out ? 'out' : ''} ${g.cur && g.cur.side === k && g.stage === 'turn' ? 'up' : ''}" ${x.team ? `style="--c:${x.c}"` : ''}>${x.team ? `<b>${esc(x.name)}<small>${x.m.filter((p) => s.players[p]).map((p) => pname(s, p)).join(', ')}</small></b>` : `${av(s.players[x.m[0]], 40, x.out ? 'gasp' : 'idle')}<b>${sn(g, k, s)}</b>`}${strikesOf(g, x)}</div>`; }).join('');
  const items = (g.list || []);
  const wall = `<div class="st-wall">${items.map((x, i) => `<span class="${x.tossed ? 'tossed' : ''} ${i === items.length - 1 ? 'new' : ''} ${x.held ? 'held' : ''}" data-k="${x.id}${x.tossed ? 't' : ''}">${esc(x.t)}</span>`).join('') || `<em>${tp.ex ? `Like: ${esc(tp.ex)}…` : 'First answer goes here'}</em>`}</div>`;
  if (g.stage === 'ready') return `<div class="st-tv">${head}<div class="st-ready">Get ready… <b>${left(g.end)}</b></div><div class="st-sides">${sides}</div>${tp.ex ? `<p class="st-n">Like: ${esc(tp.ex)}…</p>` : ''}</div>`;
  if (g.stage === 'roundEnd') {
    const r = g.res || {};
    return `<div class="st-tv">${head}<div class="st-win">${r.win ? `🏆 ${sideTag(g, r.win, s, true)} wins this topic!` : 'Topic skipped'}</div><div class="st-n">${r.n} answers on the list${g.q && g.q.length ? ' · next topic coming up' : ' · last one!'}</div>${wall}</div>`;
  }
  if (g.stage === 'towel' || g.stage === 'ruled') {
    const c = g.ch || {}, r = c.res, T = tallyTowel(g, s);
    return `<div class="st-tv">${head}<div class="st-towelbox ${r ? (r.toss ? 'tossed' : 'kept') : ''}" data-k="${c.id}${r ? 'r' : ''}">
      <div class="st-towelh">🟥 RED TOWEL!</div><div class="st-towelq">"${esc(c.t)}"</div>
      <div class="st-n">${pname(s, c.by)} says it doesn't count. ${pname(s, c.who)}, defend it!</div>
      ${r ? `<div class="st-verdict">${r.toss ? '🟥 TOSSED' : '✅ IT STAYS'}${r.host ? ' · host\'s call' : ''}</div><div class="st-n">${r.keep} keep · ${r.tossN} toss</div>`
    : `${tbar(c.end)}<div class="st-n">Vote on your phone · ${T.keep + T.toss} of ${T.n} in</div>`}</div><div class="st-sides">${sides}</div></div>`;
  }
  const cur = g.cur || {};
  return `<div class="st-tv">${head}<div class="st-up" data-k="${cur.id}">Up now: ${sideTag(g, cur.side, s, true)}</div>${tbar(cur.end)}${lastLine(g, s)}${wall}<div class="st-sides">${sides}</div></div>`;
}
export function stTvEnd(s) {
  const g = s.st || {};
  const sides = Object.entries(g.sides || {}).sort((a, b) => b[1].pts - a[1].pts).slice(0, 8);
  const ppl = Object.entries(g.game || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<div class="st-tv end"><div class="st-logo">🧵 STRING</div><h2>That's a wrap!</h2>
    <div class="uo-endgrid"><div class="uo-box"><div class="h">🏆 FINAL STANDINGS</div>${sides.map(([k, x], i) => `<div class="uo-rk">${i === 0 ? '👑' : i + 1} ${x.team ? `<span class="st-team" style="--c:${x.c}">${esc(x.name)}</span>` : `${av(s.players[x.m[0]], 40)} <b>${sn(g, k, s)}</b>`}<span>${x.pts} pts${x.wins ? ` · ${x.wins} 🏆` : ''}</span></div>`).join('')}</div>
    <div class="uo-box"><div class="h">🧵 THE TOPICS</div>${(g.hist || []).map((h) => `<div class="uo-rk"><b>${esc(h.t)}</b><span>${h.n} answers${h.win ? ` · ${sn(g, h.win, s)}` : ''}</span></div>`).join('')}
    ${ppl.length && sides.some(([, x]) => x.team) ? `<div class="h">⭐ MVPs</div>${ppl.map(([p, n]) => `<div class="uo-rk">${av(s.players[p], 34)} <b>${pname(s, p)}</b><span>+${n}</span></div>`).join('')}` : ''}</div></div></div>`;
}

// ---------------- host panel ----------------
export function stHostBody(s) {
  const g = s.st || {}, o = g.opt || {};
  const ch = (k, list) => list.map(([v, l]) => `<button class="chip ${String(o[k]) === String(v) ? 'on' : ''}" data-hp="stopt" data-k="${k}" data-v="${v}">${l}</button>`).join('');
  if (g.phase === 'play') {
    const st = { ready: 'getting ready', turn: `${esc(sideName(g, (g.cur || {}).side, s))} is up`, towel: 'red towel vote', ruled: 'red towel ruled', roundEnd: 'topic over' }[g.stage] || '';
    return `<div class="hp-now">🧵 "${esc((g.topic || {}).t || '')}" · topic ${g.n} of ${g.total} · ${st} · ${aliveSides(g).length} still in</div>
      ${g.stage === 'towel' ? `<div class="hp-l">Red towel on "${esc((g.ch || {}).t || '')}". Make the call yourself?</div><div class="hp-chips"><button class="btn sm" data-hp="stop" data-op="rule" data-v="keep">✅ Keep it</button><button class="btn sm red" data-hp="stop" data-op="rule" data-v="toss">🟥 Toss it</button></div>` : ''}
      <div class="hp-chips"><button class="chip" data-hp="stop" data-op="skip">⏭️ ${g.stage === 'roundEnd' ? 'Next topic now' : 'Skip this topic'}</button><button class="chip" data-hp="stop" data-op="end">🛑 End String</button></div>`;
  }
  return `<p>A topic hits the TV. Everybody takes turns adding to the list. Repeat something or run out of time and it's a strike. Anybody can throw the 🟥 red towel on an answer and the room votes.</p>
    <div class="hp-chips"><button class="btn sm" data-hp="stop" data-op="start">🧵 Start String</button>${g.phase !== 'lobby' ? '<button class="chip" data-hp="stop" data-op="lobby">📺 Show the rules on the TV first</button>' : ''}</div>
    <div class="hp-l">Players</div><div class="hp-chips">${ch('teams', ST_TEAMS)}</div>
    <div class="hp-l">Time per turn (gets 2 seconds shorter every lap)</div><div class="hp-chips">${ch('time', ST_TIME)}</div>
    <div class="hp-l">Strikes before you're out</div><div class="hp-chips">${ch('lives', ST_LIVES)}</div>
    <div class="hp-l">How many topics?</div><div class="hp-chips">${ch('rounds', ST_ROUNDS)}</div>
    <div class="hp-l">Topics from</div><div class="hp-chips">${Object.entries(ST_DECKS).map(([k, l]) => `<button class="chip ${o.deck === k ? 'on' : ''}" data-hp="stopt" data-k="deck" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="hp-l">Your own topic (goes first)</div><div class="hp-row"><input id="st-topic" maxlength="60" placeholder="Vegetables, Frankie Beverly songs…"><button class="chip" data-hp="sttopic">➕ Add</button></div>
    ${(g.mine || []).length ? `<p class="hp-muted">Up first: ${(g.mine || []).map(esc).join(' · ')}</p>` : ''}
    ${g.phase === 'over' || g.phase === 'lobby' ? '<button class="chip" data-hp="stop" data-op="off">Put it away</button>' : ''}`;
}

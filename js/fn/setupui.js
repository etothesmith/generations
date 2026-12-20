// THE SETUP: phone cards, TV panel and host controls.
import { esc, av } from './ui.js';
import { TIERS, taskById, myRec, callsLeft, SU_MIX, SU_MIN, unob } from './setup.js';

let peekUntil = 0, callOpen = false, showId = '';
const nm = (s, p) => esc((s.players[p] || {}).name || 'Someone');

/** Cards for one phone. Empty when The Setup isn't running. */
export function suPhone(s, pid) {
  const u = s.su || {}; if (u.phase === 'over') return Date.now() - (u.endedAt || 0) < 10 * 60000 ? overCard(s, pid) : '';
  if (u.phase !== 'live') return '';
  const cards = [];
  // somebody says they got you: confirm (always on top)
  const asks = Object.entries(u.conf || {}).filter(([, c]) => c.to === pid);
  for (const [id, c] of asks) {
    const t = taskById(c.task) || { t: '?', tier: 'tricky' }, T = TIERS[t.tier];
    cards.push(`<div class="fn-big su ask"><div class="k">🎭 YOU'VE BEEN SET UP… MAYBE</div>
      ${av(s.players[unob(c.h)], 64, 'cheer')}<h2>${nm(s, unob(c.h))} says they got you.</h2>
      <div class="su-task"><span class="tier">${T.e} ${T.t} · +${T.pts}</span>${esc(t.t.replace(/^Get them to/, 'Get you to'))}</div>
      <p>Did you really do it? Be honest!</p>
      <div class="su-row"><button class="btn big green" data-act="su-confirm" data-id="${id}" data-yes="1">😩 Yes, you got me</button><button class="btn navy" data-act="su-confirm" data-id="${id}" data-yes="0">🙅🏾 No, I didn't</button></div></div>`);
  }
  // your mark: hidden until you peek, since people can see your screen
  const r = myRec(s, pid);
  if (r && r.t) {
    const t = taskById(r.task) || { t: '?', tier: 'tricky' }, T = TIERS[t.tier];
    const waiting = Object.entries(u.conf || {}).find(([, c]) => unob(c.h) === pid);
    const note = r.note && Date.now() - r.note.at < 30000 ? `<div class="mm-note ${r.note.ok ? 'ok' : ''}">${esc(r.note.t)}</div>` : '';
    if (waiting) {
      const [id] = waiting;
      cards.push(`<div class="fn-big su show"><div class="k">📱 SHOW ${nm(s, r.t).toUpperCase()} YOUR PHONE</div>
        <div class="su-task big"><span class="tier">${T.e} ${T.t} · +${T.pts}</span>${esc(t.t)}</div>
        <p>${av(s.players[r.t], 40, 'idle')} Waiting for <b>${nm(s, r.t)}</b> to confirm on their phone…</p></div>`);
      showId = id;
    } else if (Date.now() < peekUntil) {
      cards.push(`<div class="fn-big su mine">${note}<div class="k">🎭 YOUR MARK · ${r.sets || 0} SETUP${(r.sets || 0) === 1 ? '' : 'S'} SO FAR</div>
        <div class="su-mark">${av(s.players[r.t], 76, 'idle')}<b>${nm(s, r.t)}</b></div>
        <div class="su-task"><span class="tier">${T.e} ${T.t} · +${T.pts}</span>${esc(t.t)}</div>
        <p class="fn-tiny">Don't let them know it's a task. When they do it, tap below and show them your phone.</p>
        <button class="btn big green" data-act="su-did">✅ They did it!</button>
        <div class="su-row">${r.swaps > 0 ? `<button class="chip" data-act="su-swap">🔄 New task (${r.swaps} left)</button><button class="chip" data-act="su-swap" data-mark="1">👤 New mark</button>` : '<span class="fn-tiny">No swaps left.</span>'}<button class="chip" data-act="su-hide">🙈 Hide</button></div></div>`);
    } else {
      cards.push(`<div class="fn-big su peek" data-act="su-peek">${note}<div class="k">🎭 THE SETUP</div><h3>👁️ Tap to see your secret mark</h3><p class="fn-tiny">Cover your screen. It hides again by itself.</p></div>`);
    }
  }
  // think somebody's working on you? call them out
  const left = callsLeft(s, pid), lc = u.lastCall && u.lastCall.by === pid && Date.now() - u.lastCall.at < 20000 ? u.lastCall : null;
  const others = Object.keys(s.players).filter((p) => p !== pid);
  cards.push(`<div class="fn-big su call"><div class="k">🕵🏾 SOMEBODY ACTING FUNNY?</div>
    ${lc ? `<div class="mm-note ${lc.ok ? 'ok' : ''}">${lc.ok ? `🎯 You caught ${nm(s, lc.who)}! They were trying to: ${esc((lc.task || '').replace(/^Get them to /, ''))} +15` : `Nope, ${nm(s, lc.who)} isn't working on you.`}</div>` : ''}
    ${left > 0 ? (callOpen ? `<p>Who's trying to set you up?</p><label class="mm-sel"><select id="su-who">${others.map((p) => `<option value="${p}">${(s.players[p] || {}).name ? esc(s.players[p].name) : 'Someone'}</option>`).join('')}</select></label><div class="su-row"><button class="btn big" data-act="su-call">🕵🏾 Call it out</button><button class="chip" data-act="su-callx">Never mind</button></div>`
      : `<button class="btn navy" data-act="su-callopen">🕵🏾 Call somebody out (${left} left)</button><p class="fn-tiny">Right: +15 and their setup is busted. Wrong: you just lose the guess.</p>`) : '<p class="fn-tiny">No call-outs left. Trust nobody.</p>'}
    </div>`);
  cards.push(boardCard(s, pid));
  return cards.join('');
}
function boardCard(s, pid) {
  const u = s.su, rows = Object.keys(s.players).map((p) => ({ p, n: (u.done || []).filter((d) => d.h === p).length })).sort((a, b) => b.n - a.n).slice(0, 5);
  return `<details class="fn-big su-board"><summary>🎭 Setups so far: ${(u.done || []).length}</summary>
    <div class="su-top">${rows.map((x, i) => `<div><span>${i + 1}</span>${av(s.players[x.p], 28, 'idle')}<b>${nm(s, x.p)}</b><em>${x.n}</em></div>`).join('')}</div>
    <div class="mm-plog">${(u.log || []).slice(0, 4).map((l) => `<div>${esc(l.t)}</div>`).join('')}</div></details>`;
}
function overCard(s, pid) {
  const u = s.su, b = u.board || [], me = b.find((x) => x.pid === pid);
  return `<div class="fn-big su"><div class="k">🎭 THE SETUP IS OVER</div><h2>${b[0] && b[0].score ? `${nm(s, b[0].pid)} was the smoothest operator.` : 'That\'s a wrap.'}</h2>
    ${me ? `<p>You pulled off <b>${me.sets}</b> setup${me.sets === 1 ? '' : 's'} for <b>${me.score}</b> points.</p>` : ''}
    <div class="su-top">${b.slice(0, 5).map((x, i) => `<div><span>${i + 1}</span>${av(s.players[x.pid], 28, i ? 'idle' : 'cheer')}<b>${nm(s, x.pid)}</b><em>${x.sets}</em></div>`).join('')}</div></div>`;
}

export function suClick(a, d, send, toast, rerender) {
  switch (a) {
    case 'su-peek': peekUntil = Date.now() + 12000; rerender(); setTimeout(rerender, 12100); break;
    case 'su-hide': peekUntil = 0; rerender(); break;
    case 'su-did': send({ type: 'suDid' }); peekUntil = 0; toast('📱 Now show them your phone!'); break;
    case 'su-confirm': send({ type: 'suConfirm', id: d.id, yes: d.yes === '1' }); toast(d.yes === '1' ? '😩 They got you!' : 'Okay, no points.'); break;
    case 'su-swap': send({ type: 'suSwap', mark: !!d.mark }); toast(d.mark ? '👤 New mark coming up' : '🔄 New task coming up'); peekUntil = Date.now() + 12000; break;
    case 'su-callopen': callOpen = true; rerender(); break;
    case 'su-callx': callOpen = false; rerender(); break;
    case 'su-call': { const w = (document.getElementById('su-who') || {}).value; if (!w) break; send({ type: 'suCall', who: w }); callOpen = false; toast('🕵🏾 Calling it out…'); break; }
  }
}

/** The TV's panel while The Setup runs: who's pulled off the most, and what just happened. */
export function suTvPanel(s) {
  const u = s.su || {};
  const rows = Object.keys(s.players).map((p) => ({ p, n: (u.done || []).filter((d) => d.h === p).length, pts: (u.done || []).filter((d) => d.h === p).reduce((a, d) => a + (TIERS[(taskById(d.task) || {}).tier] || { pts: 0 }).pts, 0) })).sort((a, b) => b.pts - a.pts);
  const last = (u.log || [])[0];
  if (u.phase !== 'live' && !(u.phase === 'over' && Date.now() - (u.endedAt || 0) < 10 * 60000)) return '';
  return `<div class="su-tv"><div class="k">🎭 THE SETUP ${u.phase === 'over' ? '· FINAL' : '· LIVE ALL PARTY'}</div>
    <h2>${u.phase === 'over' ? (rows[0] && rows[0].pts ? `${nm(s, rows[0].p)} is the smoothest operator!` : "That's a wrap.") : 'Somebody in this room is setting you up.'}</h2>
    ${last && u.phase === 'live' ? `<div class="su-last">${esc(last.t)}</div>` : ''}
    <div class="su-tvrows">${rows.slice(0, 8).map((x, i) => `<div class="r ${i === 0 && x.pts ? 'top' : ''}"><span>${i + 1}</span>${av(s.players[x.p], 48, i === 0 && x.pts ? 'cheer' : 'idle')}<b>${nm(s, x.p)}</b><em>${x.n} setup${x.n === 1 ? '' : 's'}</em><i>${x.pts}</i></div>`).join('')}</div>
    ${u.phase === 'live' ? '<p class="su-how">Everybody has a secret mark and a secret task. Get them to do it without knowing, then show them your phone. Think somebody\'s working on you? Call them out on your phone.</p>' : ''}</div>`;
}

export function suHostBody(s) {
  const u = s.su || {}, o = u.opt || {}, n = Object.keys(s.players).length;
  const ch = (k, list) => list.map(([v, l]) => `<button class="chip ${String(o[k]) === String(v) ? 'on' : ''}" data-hp="suopt" data-k="${k}" data-v="${v}">${l}</button>`).join('');
  if (u.phase === 'live') return `<p class="hp-muted">Live since ${new Date(u.startedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}: ${(u.done || []).length} setups pulled off. It runs until you end it.</p>
    <div class="hp-row"><button class="hp-btn red" data-hp="su" data-op="end">🏁 End The Setup and show the winner</button></div>`;
  return `<p class="hp-muted">A game for the whole party. Everybody gets a secret mark and a task ("Get them to teach you a dance move"). Pull it off without them knowing, show them your phone, they confirm, you score. Marks can call out who's working on them.</p>
    <div class="hp-l">Tasks</div><div class="hp-chips">${ch('mix', SU_MIX)}</div>
    <div class="hp-l">Swaps each</div><div class="hp-chips">${ch('swaps', [[0, 'None'], [2, '2'], [5, '5']])}</div>
    <div class="hp-l">Call-outs each</div><div class="hp-chips">${ch('calls', [[0, 'None'], [2, '2'], [3, '3']])}</div>
    <div class="hp-row"><button class="hp-btn" data-hp="su" data-op="start" ${n < SU_MIN ? 'disabled' : ''}>🎭 Start The Setup${n < SU_MIN ? ` (needs ${SU_MIN} people, ${n} here)` : ''}</button></div>`;
}

// THE FUNCTION: what 🎨 Draw It! looks like: the drawer's sketch pad, guessers' phones, the TV, the host panel.
import { esc, av } from './ui.js';
import { dec, DR_ROUNDS, DR_DECKS, DR_PTS, DR_DRAWER } from './draw.js';

const nm = (s, p) => esc((s.players[p] || {}).name || 'Somebody');
const left = (end) => Math.max(0, Math.ceil((end - Date.now()) / 1000));
export function strokesSvg(strokes, cls = '') {
  return `<svg class="dr-svg ${cls}" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet"><rect width="1000" height="1000" fill="#fff"/>${(strokes || []).map((st) => {
    const p = st.p || [], pts = []; for (let i = 0; i + 1 < p.length; i += 2) pts.push(`${p[i]},${p[i + 1]}`);
    return pts.length === 1 ? `<circle cx="${p[0]}" cy="${p[1]}" r="${(st.w || 7) * 1.6}" fill="${st.c}"/>` : `<polyline points="${pts.join(' ')}" fill="none" stroke="${st.c}" stroke-width="${(st.w || 7) * 3.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('')}</svg>`;
}
const blanks = (c) => esc(c.hint || c.len || '').split('').map((ch) => (ch === ' ' ? '<i class="sp"></i>' : `<span>${ch === '_' ? '' : ch}</span>`)).join('');

// ---------------- phone ----------------
let guessDraft = '';
export function drPhone(s, pid) {
  const d = s.dr || {}, n = s.now || {};
  if (n.kind === 'drEnd') return endCard(s, pid);
  if (d.phase !== 'play' || !d.cur) return '';
  const c = d.cur, head = `<div class="k">🎨 DRAW IT! · ${d.n} OF ${d.total} · ${c.stage === 'draw' ? `${left(c.end)}s` : 'REVEAL'}</div>`;
  if (c.stage === 'reveal') {
    const got = c.got.includes(pid), me = c.drawer === pid;
    return `<div class="fn-big dr">${head}<h2>It was: ${esc((c.word || '').toUpperCase())}</h2>${strokesSvg(c.strokes, 'sm')}
      <div class="mm-res ${got || (me && c.got.length) ? 'ok' : 'no'}">${me ? (c.got.length ? `🎨 ${c.got.length} got your drawing! +${c.got.length * DR_DRAWER}` : '😅 Nobody got it') : got ? `✅ You got it! +${DR_PTS[c.got.indexOf(pid)] || 5}` : 'You didn\'t get this one'}</div></div>`;
  }
  if (c.drawer === pid) return `<div class="fn-big dr"><div class="e">🎨</div>${head}<h2>You're drawing!</h2><p>Your sketch pad is open. No letters or numbers!</p><button class="btn big" data-act="dr-pad">✏️ Open my sketch pad</button></div>`;
  const got = c.got.includes(pid), close = Date.now() - ((c.close || {})[pid] || 0) < 5000;
  return `<div class="fn-big dr">${head}<p><b>${nm(s, c.drawer)}</b> is drawing…</p>${strokesSvg(c.strokes, 'sm')}
    <div class="dr-blanks">${blanks(c)}</div>
    ${got ? `<div class="mm-res ok">✅ You got it! Keep quiet so the others can guess 🤫</div>`
      : `<div class="fn-row dr-g"><input id="dr-in" maxlength="40" autocomplete="off" autocapitalize="off" placeholder="Type your guess" value="${esc(guessDraft)}"><button class="btn" data-act="dr-guess">Guess</button></div>${close ? '<div class="dr-close">🔥 So close!</div>' : ''}`}
    <p class="fn-tiny">First right +${DR_PTS[0]}, then +${DR_PTS[1]}, then +${DR_PTS[2]}</p></div>`;
}
function endCard(s, pid) {
  const d = s.dr || {}, mine = (d.game || {})[pid] || 0;
  const top = Object.entries(d.game || {}).sort((a, b) => b[1] - a[1])[0];
  return `<div class="fn-big dr"><div class="e">🎨</div><div class="k">DRAW IT! · THAT'S A WRAP</div><h2>${top && top[0] === pid ? '🏆 You won Draw It!' : mine ? `+${mine} for you` : 'Good game!'}</h2>${top ? `<p>Winner: <b>${nm(s, top[0])}</b> with ${top[1]}</p>` : ''}<button class="btn navy sm fn-share" data-act="share-dr">📤 Share the results</button></div>`;
}
export function drClick(act, d, send, toast, rerender) {
  switch (act) {
    case 'dr-guess': {
      const el = document.getElementById('dr-in'); const g = el ? el.value.trim() : '';
      if (!g) return true;
      send({ type: 'drGuess', g }); guessDraft = ''; if (el) { el.value = ''; el.focus(); } break;
    }
    case 'dr-pad': padForce = true; break;
    default: return false;
  }
  rerender();
  return true;
}

// The drawer's sketch pad: its own layer over the page so the 1-second redraw never wipes the drawing.
let pad = null, padForce = false;
const COLORS = ['#1A1B3A', '#E0263F', '#E8590C', '#F2B632', '#1E9E5A', '#2FA8FF', '#5B3FA0', '#8B5A2B', '#FFFFFF'];
export function syncPad(s, pid, send) {
  const c = (s.dr || {}).cur;
  const want = c && (s.dr || {}).phase === 'play' && c.stage === 'draw' && c.drawer === pid;
  if (!want) { if (pad) { pad.close(); pad = null; } padForce = false; return; }
  if (pad && pad.id !== c.id) { pad.close(); pad = null; }
  if (!pad) pad = openPad(c, send);
  pad.update(c);
}
function openPad(c, send) {
  const el = document.createElement('div');
  el.className = 'dr-pad';
  el.innerHTML = `<div class="dr-top"><div><small>DRAW THIS</small><b id="dr-word"></b></div><span id="dr-time"></span></div>
    <canvas id="dr-cv"></canvas>
    <div class="dr-tools"><div class="dr-cols">${COLORS.map((col, i) => `<button data-c="${col}" class="${i === 0 ? 'on' : ''}" style="background:${col}" title="${col === '#FFFFFF' ? 'Eraser' : ''}">${col === '#FFFFFF' ? '🧽' : ''}</button>`).join('')}</div>
    <div class="dr-sz">${[3, 7, 16].map((w, i) => `<button data-w="${w}" class="${i === 1 ? 'on' : ''}"><i style="width:${w + 4}px;height:${w + 4}px"></i></button>`).join('')}<button data-x="undo">↩️</button><button data-x="clear">🗑️</button><button data-x="skip">🔄 New word</button></div></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('#dr-cv'), g = cv.getContext('2d');
  const size = Math.min(window.innerWidth - 20, window.innerHeight - 230, 560);
  const dpr = window.devicePixelRatio || 1;
  cv.style.width = cv.style.height = size + 'px'; cv.width = cv.height = Math.round(size * dpr);
  let col = COLORS[0], w = 7, mine = [], curS = null, skipped = false;
  const k = (v) => Math.round((v / size) * 1000);
  const draw = () => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    const f = cv.width / 1000;
    for (const st of mine) {
      g.strokeStyle = g.fillStyle = st.c; g.lineWidth = st.w * 3.2 * f; g.lineCap = g.lineJoin = 'round';
      if (st.p.length <= 2) { g.beginPath(); g.arc(st.p[0] * f, st.p[1] * f, st.w * 1.6 * f, 0, 7); g.fill(); g.fillStyle = '#fff'; continue; }
      g.beginPath(); g.moveTo(st.p[0] * f, st.p[1] * f); for (let i = 2; i + 1 < st.p.length; i += 2) g.lineTo(st.p[i] * f, st.p[i + 1] * f); g.stroke();
    }
  };
  draw();
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [k(e.clientX - r.left), k(e.clientY - r.top)]; };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); curS = { id: Math.random().toString(36).slice(2, 8), c: col, w, p: [x, y] }; mine.push(curS); draw(); });
  cv.addEventListener('pointermove', (e) => { if (!curS) return; e.preventDefault(); const [x, y] = pos(e); const L = curS.p.length; if (Math.abs(curS.p[L - 2] - x) + Math.abs(curS.p[L - 1] - y) < 6) return; curS.p.push(x, y); draw(); });
  const up = () => { curS = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  // send what's new every quarter second (strokes go in pieces while the finger is down)
  const sent = new Map();
  const flush = () => {
    const out = [];
    for (const st of mine) { const n = sent.get(st.id) || 0; if (st.p.length > n) { const from = n ? n - 2 : 0; out.push({ id: st.id, c: st.c, w: st.w, p: st.p.slice(from) }); sent.set(st.id, st.p.length); } }
    if (out.length) send({ type: 'drStroke', st: out });
  };
  const fl = setInterval(flush, 250);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) { col = b.dataset.c; el.querySelectorAll('.dr-cols button').forEach((x) => x.classList.toggle('on', x === b)); }
    if (b.dataset.w) { w = +b.dataset.w; el.querySelectorAll('.dr-sz [data-w]').forEach((x) => x.classList.toggle('on', x === b)); }
    if (b.dataset.x === 'undo') { flush(); const st = mine.pop(); if (st) { sent.delete(st.id); send({ type: 'drUndo' }); } draw(); }
    if (b.dataset.x === 'clear') { if (!confirm('Clear your whole drawing?')) return; mine = []; sent.clear(); send({ type: 'drClear' }); draw(); }
    if (b.dataset.x === 'skip') { if (skipped) return; skipped = true; mine = []; sent.clear(); send({ type: 'drSkip' }); draw(); b.disabled = true; }
  });
  let end = c.end;
  const tick = setInterval(() => { const t = el.querySelector('#dr-time'); if (t) t.textContent = `${Math.max(0, Math.ceil((end - Date.now()) / 1000))}s`; }, 300);
  return {
    id: c.id,
    update(cc) { end = cc.end; const wd = el.querySelector('#dr-word'); const word = dec(cc.w).toUpperCase(); if (wd.textContent !== word) wd.textContent = word; el.querySelector('#dr-time').title = `${cc.got.length} got it`; el.dataset.got = cc.got.length; },
    close() { flush(); clearInterval(fl); clearInterval(tick); el.remove(); },
  };
}

// ---------------- TV ----------------
export function drTv(s) {
  const d = s.dr || {}, c = d.cur;
  if (!c) return '';
  const ids = Object.keys(s.players || {}).filter((p) => p !== c.drawer);
  const pct = Math.max(0, Math.min(100, ((c.end - Date.now()) / (c.dur || 75000)) * 100));
  return `<div class="dr-tv"><div class="dr-tvl">${strokesSvg(c.strokes)}</div>
    <div class="dr-tvr"><div class="dr-logo">🎨 DRAW IT!</div><div class="dr-cnt">${d.n} of ${d.total}</div>
      <div class="dr-who">${av(s.players[c.drawer], 70, 'focused')}<div><small>DRAWING</small><b>${nm(s, c.drawer)}</b></div></div>
      ${c.stage === 'draw' ? `<div class="dr-blanks big">${blanks(c)}</div><div class="uo-time"><i style="width:${pct}%"></i></div><div class="dr-sec">${left(c.end)}s</div>` : `<div class="dr-word">It was <b>${esc((c.word || '').toUpperCase())}</b></div>`}
      <div class="dr-got">${ids.map((p) => `<span class="${c.got.includes(p) ? 'in' : ''}">${av(s.players[p], 40, c.got.includes(p) ? 'cheer' : 'idle')}${c.got.includes(p) ? '✅' : ''}</span>`).join('')}</div>
      ${c.stage === 'draw' ? `<div class="dr-gs">${(c.guesses || []).slice(-5).map((g) => `<div><b>${nm(s, g.pid)}:</b> ${esc(g.t)}</div>`).join('') || '<div class="iv-muted">Type your guesses on your phone!</div>'}</div>` : ''}
    </div></div>`;
}
export function drTvEnd(s) {
  const d = s.dr || {}, top = Object.entries(d.game || {}).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return `<div class="uo-tv end"><div class="dr-logo big">🎨 DRAW IT!</div><h2>${top.length ? `🏆 ${nm(s, top[0][0])} wins!` : "That's a wrap!"}</h2>
    <div class="uo-box" style="max-width:520px;margin:0 auto;width:100%">${top.map(([p, n], i) => `<div class="uo-rk">${i === 0 ? '👑' : i + 1} ${av(s.players[p], 40)} <b>${nm(s, p)}</b><span>${n}</span></div>`).join('') || '<p>No points this time.</p>'}</div></div>`;
}

// ---------------- host panel ----------------
export function drHostBody(s) {
  const d = s.dr || {}, o = d.opt || {};
  if (d.phase === 'play' && d.cur) return `<div class="hp-now">🎨 Drawing ${d.n} of ${d.total} · ${nm(s, d.cur.drawer)} is drawing · ${d.cur.got.length} got it</div>
    <div class="hp-chips"><button class="btn sm" data-hp="drop" data-op="next">⏭️ ${d.cur.stage === 'draw' ? 'Reveal now' : 'Next drawing'}</button><button class="chip" data-hp="drop" data-op="end">🛑 End Draw It!</button></div>`;
  const ch = (k, list) => list.map(([v, l]) => `<button class="chip ${String(o[k]) === String(v) ? 'on' : ''}" data-hp="dropt" data-k="${k}" data-v="${v}">${l}</button>`).join('');
  return `<p>One person draws on their phone, the TV shows it live, and everybody else types guesses. Great for the kids.</p>
    <div class="hp-l">How many drawings?</div><div class="hp-chips">${ch('rounds', DR_ROUNDS)}</div>
    <div class="hp-l">Words</div><div class="hp-chips">${ch('deck', Object.entries(DR_DECKS))}</div>
    <button class="btn" data-hp="drop" data-op="start">🎨 Start Draw It!</button>`;
}

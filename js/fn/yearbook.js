// THE FUNCTION: the keepsake page. Photos, stories, awards and standings on one page to save or print.
import { createTransport } from '../transport.js';
import { normalize, leaderboard, cupStandings, gameName } from './brain.js';
import { esc, av, title, modeOf, mission, photoStore } from './ui.js';
import { BRANCH_COLORS } from './data.js';

const app = document.getElementById('app');
const code = (new URLSearchParams(location.search).get('e') || '').toUpperCase();
let S = null, photos = {};
(async () => {
  app.innerHTML = '<div class="fn-load">📖 Opening the yearbook…</div>';
  const T = await createTransport();
  await T.watchRoom(code);
  T.onState((st) => { if (st && st.kind === 'fn') { S = normalize(st); draw(); } });
  photos = photoStore(T, () => draw());
  setTimeout(() => {
    if (S) return;
    try { const sv = JSON.parse(localStorage.getItem('fn-save-' + code) || 'null'); if (sv && sv.s) { S = normalize(sv.s); draw(); return; } } catch (e) { /* none */ }
    app.innerHTML = `<div class="fn-load">Couldn't find event <b>${esc(code)}</b>.</div>`;
  }, 4000);
})();
let raf = 0;
function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }
function render() {
  if (!S) return;
  const s = S, M = modeOf(s);
  document.body.style.setProperty('--world', M.color);
  const L = leaderboard(s);
  const pics = Object.values(s.subs).filter((x) => x.st === 'ok' && x.media && photos[x.media]).sort((a, b) => a.at - b.at);
  const aw = s.awards.length ? s.awards : [];
  const d = new Date(s.created || Date.now());
  app.innerHTML = `<div class="fn-yb">
    <header><div class="fn-logo">THE FUNCTION</div><h1>${esc(title(s))}</h1><p>${M.emoji} ${M.title} · ${d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} · ${L.length} people</p>
      <button class="btn" onclick="window.print()">🖨️ Save as PDF / print</button></header>
    ${aw.length ? `<section><h2>🏆 Awards</h2><div class="yb-aw">${aw.map((a) => `<div><span>${a.emoji}</span><b>${esc(a.t)}</b><em>${esc(a.name)}</em><small>${esc(a.why)}</small></div>`).join('')}</div></section>` : ''}
    ${s.branches.length ? `<section><h2>🏆 ${s.mode === 'weekend' ? 'Family Cup' : 'Sides'}</h2>${cupStandings(s).map((c, i) => `<div class="yb-row"><b style="color:${BRANCH_COLORS[c.i % 6]}">${i === 0 ? '👑 ' : ''}${esc(c.name)}</b><span>${c.pts} pts</span></div>`).join('')}</section>` : ''}
    ${s.book.length ? `<section><h2>✍🏾 The guestbook</h2>${s.book.map((b) => `<blockquote><p>${esc(b.t)}</p><cite>${esc(b.name)}</cite></blockquote>`).join('')}</section>` : ''}
    ${Object.values(s.guests).some((g) => g.arr) ? `<section><h2>📝 Who pulled up</h2><p>${Object.values(s.guests).filter((g) => g.arr).sort((a, b) => a.arr - b.arr).map((g) => esc(g.name)).join(' · ')}</p></section>` : ''}
    <section><h2>📊 Final standings</h2><div class="yb-lb">${L.map((p, i) => `<div>${i + 1}. ${av(p, 36)} <b>${esc(p.name)}</b> <span>${p.pts || 0}</span></div>`).join('')}</div></section>
    ${pics.length ? `<section><h2>📸 Photo wall</h2><div class="yb-pics">${pics.map((x) => `<figure><img src="${photos[x.media]}" alt=""><figcaption>${esc((mission(x.mid) || {}).t || '')} · ${esc((s.players[x.pid] || {}).name || '')}</figcaption></figure>`).join('')}</div></section>` : ''}
    ${s.stories.length ? `<section><h2>🎙️ Family stories</h2>${s.stories.map((x) => `<blockquote><p>${esc(x.text)}</p><cite>${esc(x.elder)}${x.prompt ? ` · asked "${esc(x.prompt)}"` : ''} · recorded by ${esc((s.players[x.by] || {}).name || '')}</cite></blockquote>`).join('')}</section>` : ''}
    ${s.brackets.some((b) => b.champ) ? `<section><h2>🏅 Bracket champions</h2>${s.brackets.filter((b) => b.champ).map((b) => `<div class="yb-row"><b>${esc(b.title || gameName(b.game))}</b><span>🏆 ${esc(b.champ)}</span></div>`).join('')}</section>` : ''}
    ${Object.values(s.subs).some((x) => x.st === 'ok' && x.text) ? `<section><h2>💬 Things we found out</h2>${Object.values(s.subs).filter((x) => x.st === 'ok' && x.text).map((x) => `<div class="yb-row"><b>${esc((mission(x.mid) || {}).t || '')}</b><span>${esc(x.text)} · ${esc((s.players[x.pid] || {}).name || '')}</span></div>`).join('')}</section>` : ''}
    <footer>Made with The Function · GENERATIONS</footer></div>`;
}

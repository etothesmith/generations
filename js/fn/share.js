// THE FUNCTION: 📤 share cards. Turns a result into a picture (1080×1350, the shape group chats and
// Instagram like) and opens the phone's share sheet, or downloads it where sharing files isn't supported.
import { renderAvatar } from '../avatar.js';
import { title } from './ui.js';

const svgImg = (svg) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
function wrap(g, text, maxW) {
  const words = String(text).split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** o = { label, emoji, head, sub, rows: [[left, right]], avatars: [{av, name}], color } */
export async function shareCard(o, s) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const disp = getComputedStyle(document.body).getPropertyValue('--display').trim() || 'Arial Black, sans-serif';
  const body = getComputedStyle(document.body).fontFamily || 'sans-serif';
  try { await document.fonts.ready; } catch (e) { /* fine */ }
  const ink = '#1A1B3A';
  // background: the event's color with sunburst rays
  g.fillStyle = o.color || '#FF3D8B'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, H * 0.42); g.fillStyle = 'rgba(255,255,255,.1)';
  for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1400); g.lineTo(90, -1400); g.closePath(); g.fill(); }
  g.restore();
  // card
  g.fillStyle = ink; rr(g, 76, 116, W - 140, H - 230, 48); g.fill();
  g.fillStyle = '#FFF6E3'; rr(g, 64, 100, W - 140, H - 230, 48); g.fill(); g.lineWidth = 8; g.strokeStyle = ink; g.stroke();
  g.textAlign = 'center'; g.fillStyle = o.color || '#FF3D8B';
  g.font = `900 34px ${body}`; g.fillText((o.label || '').toUpperCase(), W / 2 - 6, 180);
  let y = 345;
  if (o.emoji) { g.font = `140px ${body}`; g.fillText(o.emoji, W / 2 - 6, y); y += 50; }
  g.fillStyle = ink;
  g.font = `76px ${disp}`;
  for (const ln of wrap(g, o.head || '', W - 260).slice(0, 3)) { y += 84; g.fillText(ln, W / 2 - 6, y); }
  if (o.sub) { g.font = `600 40px ${body}`; g.fillStyle = '#444'; for (const ln of wrap(g, o.sub, W - 280).slice(0, 4)) { y += 54; g.fillText(ln, W / 2 - 6, y); } }
  // avatars
  const avs = (o.avatars || []).slice(0, 4);
  if (avs.length) {
    y += 40; const size = avs.length > 2 ? 170 : 230, gap = 30, tot = avs.length * size + (avs.length - 1) * gap;
    let x = W / 2 - 6 - tot / 2;
    for (const a of avs) {
      const im = a.av ? await svgImg(renderAvatar(a.av, a.expr || 'cheer', size)) : null;
      if (im) g.drawImage(im, x, y, size, size);
      g.font = `800 36px ${body}`; g.fillStyle = ink; g.fillText(a.name || '', x + size / 2, y + size + 44);
      x += size + gap;
    }
    y += size + 70;
  }
  // rows (a mini leaderboard)
  g.font = `700 40px ${body}`;
  for (const [l, r] of (o.rows || []).slice(0, 5)) {
    if (y > H - 220) break;
    y += 58; g.textAlign = 'left'; g.fillStyle = ink; g.fillText(l, 150, y); g.textAlign = 'right'; g.fillText(r, W - 160, y);
  }
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `900 34px ${body}`;
  g.fillText(`🎉 ${title(s)} · THE FUNCTION`, W / 2, H - 52);
  const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
  const file = new File([blob], `${(o.file || 'the-function').replace(/[^\w-]+/g, '-')}.png`, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: o.head }); return 'shared'; } } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  return 'downloaded';
}

/** Builds the card for whatever just finished. kind: uo | mm | dr | aw */
export function cardFor(kind, s, pid) {
  const P = (p) => (s.players || {})[p] || {};
  const color = getComputedStyle(document.body).getPropertyValue('--world').trim();
  if (kind === 'uo') {
    const u = s.uo || {}, top = Object.entries(u.game || {}).sort((a, b) => b[1] - a[1]);
    const H = (u.hist || []).filter((h) => h.total >= 2), hot = H.slice().sort((a, b) => a.pct - b.pct)[0];
    return { label: '🔥 Unpopular Opinion', emoji: '🌶️', head: hot ? `“${hot.t}”` : 'Unpopular Opinion', sub: hot ? `Only ${hot.pct}% agreed${hot.by && P(hot.by).name ? ` · dropped by ${P(hot.by).name}` : ''}` : '', avatars: top.slice(0, 1).map(([p]) => ({ av: P(p).av, name: `🔮 ${P(p).name} read the room` })), rows: top.slice(0, 4).map(([p, n], i) => [`${i + 1}. ${P(p).name}`, `+${n}`]), color, file: 'unpopular-opinion' };
  }
  if (kind === 'mm') {
    const m = s.mm || {}, R = m.reveal || [];
    return { label: '🔪 Who Did It?', emoji: m.winner === 'guests' ? '🎉' : '🔪', head: m.winner === 'guests' ? 'The guests caught the killer!' : `The killer${R.length > 1 ? 's' : ''} got away with it`, sub: `It was ${R.map((r) => `${P(r.pid).name} (${r.kills.length} kill${r.kills.length === 1 ? '' : 's'})`).join(' and ')}`, avatars: R.map((r) => ({ av: P(r.pid).av, name: P(r.pid).name, expr: m.winner === 'killers' ? 'cheer' : 'gasp' })), color, file: 'who-did-it' };
  }
  if (kind === 'dr') {
    const d = s.dr || {}, top = Object.entries(d.game || {}).sort((a, b) => b[1] - a[1]);
    return { label: '🎨 Draw It!', emoji: '🏆', head: top.length ? `${P(top[0][0]).name} wins Draw It!` : 'Draw It!', avatars: top.slice(0, 1).map(([p]) => ({ av: P(p).av, name: P(p).name })), rows: top.slice(0, 5).map(([p, n], i) => [`${i + 1}. ${P(p).name}`, `${n}`]), color, file: 'draw-it' };
  }
  if (kind === 'aw') {
    const L = ((s.now || {}).list || []);
    const mine = L.filter((a) => a.pid === pid);
    return { label: '🏆 The Awards', emoji: mine.length ? mine[0].emoji : '🏆', head: mine.length ? `${P(pid).name}: ${mine.map((a) => a.t).join(' + ')}` : 'The Awards', avatars: mine.length ? [{ av: P(pid).av, name: P(pid).name }] : [], rows: L.slice(0, 5).map((a) => [`${a.emoji} ${a.t}`, a.name]), color, file: 'awards' };
  }
  return null;
}

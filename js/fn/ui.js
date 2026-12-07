// THE FUNCTION: small shared view helpers (TV, phones, yearbook).
import qrcode from '../../vendor/qrcode.mjs';
import { esc } from '../util.js';
import { renderAvatar } from '../avatar.js';
import { MISSIONS, MODES } from './data.js';
export { esc };

export function qrSvg(text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); }
export const base = () => location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
const demoQ = () => (/[?&]demo\b/.test(location.search) ? '&demo' : '');
export const guestUrl = (code) => `${base()}guest.html?e=${code}${demoQ()}`;
export const tvUrl = (code, key) => `${base()}event.html?e=${code}&k=${key}&tv=1${demoQ()}`;
export const hostPhoneUrl = (code, key) => `${base()}guest.html?e=${code}&k=${key}${demoQ()}`;
export const inviteUrl = (code) => `${base()}invite.html?e=${code}${demoQ()}`;
export const yearbookUrl = (code) => `${base()}yearbook.html?e=${code}${demoQ()}`;
export const av = (p, size = 44, expr = 'idle') => (p && p.av ? renderAvatar(p.av, expr, size) : `<span class="fn-av0" style="width:${size}px;height:${size}px">${esc(((p && p.name) || '?').slice(0, 1))}</span>`);
export const mission = (id) => MISSIONS.find((m) => m.id === id);
export const modeOf = (s) => MODES[s.mode] || MODES.party;
export const title = (s) => s.name || (s.mode === 'weekend' ? 'The Weekend' : s.mode === 'killer' ? 'Who Did It?' : s.mode === 'opinion' ? 'Unpopular Opinion' : 'The Party Room');
export const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : `${Math.round(m / 60)}h ago`; };

/** Photos travel on the room's chat channel (kind 'photo'), keyed by a media id. */
export function photoStore(T, onNew) {
  const map = {};
  if (T && T.onChat) T.onChat((m) => { if (m && m.kind === 'photo' && m.mid && m.img && !map[m.mid]) { map[m.mid] = m.img; if (onNew) onNew(m.mid); } }, 120);
  return map;
}
export function vib(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* not on this device */ } }
export function fmtTime(t) { const [h, m] = String(t || '').split(':').map(Number); if (isNaN(h)) return t || ''; return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }
export function todayDay() { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]; }

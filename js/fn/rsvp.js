// THE FUNCTION: small RSVP helpers shared by the invite page, host panel and TV.
export function whenText(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
export function countdown(iso) {
  const ms = new Date(iso) - Date.now();
  if (isNaN(ms)) return '';
  if (ms <= 0) return ms > -8 * 3600e3 ? 'live' : 'past';
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4), sec = Math.floor((ms % 6e4) / 1e3);
  return d ? `${d} day${d > 1 ? 's' : ''} ${h} hr` : h ? `${h} hr ${m} min` : `${m}:${String(sec).padStart(2, '0')}`;
}
export function rsvpCounts(s) {
  const c = { yes: 0, maybe: 0, no: 0, heads: 0 };
  for (const r of Object.values(s.rsvp || {})) { if (c[r.ans] !== undefined) c[r.ans]++; if (r.ans === 'yes') c.heads += Math.max(1, +r.n || 1); }
  return c;
}

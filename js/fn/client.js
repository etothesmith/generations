// THE FUNCTION: connecting a screen to an event, and running the brain on whichever device hosts it.
import { createTransport } from '../transport.js';
import { roomCode, uid } from '../util.js';
import { Brain, newEvent, normalize } from './brain.js';

export const QS = new URLSearchParams(location.search);
export const isNarrow = () => Math.min(innerWidth, innerHeight) < 600;
export function keyFor(code) { return localStorage.getItem('fn-key-' + code) || ''; }
export function myPid() {
  let p = localStorage.getItem('fn-pid');
  if (!p) { p = uid(12); localStorage.setItem('fn-pid', p); }
  // demo mode: every tab is its own guest
  if (/[?&]demo\b/.test(location.search)) { p = sessionStorage.getItem('fn-pid-tab') || uid(12); sessionStorage.setItem('fn-pid-tab', p); }
  return p;
}
export function remember(s, key) {
  try {
    if (key) localStorage.setItem('fn-key-' + s.code, key);
    localStorage.setItem('fn-last', JSON.stringify({ code: s.code, mode: s.mode, name: s.name || '', at: Date.now(), host: !!key }));
  } catch (e) { /* private mode */ }
}
async function loadBank() {
  try { const r = await fetch('data/questions.json'); const j = await r.json(); return Array.isArray(j) ? j : j.questions || []; } catch (e) { return []; }
}

/**
 * Open an event. Returns { T, code, key, brain|null, getState, onState(cb) }.
 *  create: { mode, name, split, branches }  -> brand new event, this device hosts it
 *  code + key on the device that created it -> resume hosting
 *  code + key + takeover -> ask the current host device to hand over (phone -> TV)
 *  code only -> just watch / play
 */
export async function openEvent({ code, key, create, takeover, onState, onHandoff }) {
  const T = await createTransport();
  let s = null, brain = null;
  const subs = [];
  const emit = () => { for (const f of subs) f(s, !!brain); };
  if (onState) subs.push(onState);
  const startBrain = async (state) => {
    if (T.claimHost) T.claimHost(state.code);
    await T.createRoom(state.code);
    s = normalize(state);
    const bank = await loadBank();
    brain = new Brain(T, s, { key, bank, onChange: (st, why) => { s = st; if (why === 'handoff') { brain = null; if (onHandoff) onHandoff(); } emit(); } });
    T.onInput((m) => brain && brain.handle(m));
    if (T.onPresence) T.onPresence((map) => { if (brain) brain.online = map; });
    remember(s, key);
    brain.publish();
    emit();
  };
  if (create) {
    key = key || uid(16);
    code = roomCode();
    for (let i = 0; i < 6 && await T.roomExists(code); i++) code = roomCode();
    await startBrain(newEvent({ code, ...create }));
    return api();
  }
  code = String(code || '').toUpperCase();
  // see the current state first
  await (T.watchRoom ? T.watchRoom(code) : null);
  let first = null;
  const got = new Promise((res) => {
    T.onState((st) => {
      if (brain) return;
      if (!st || st.kind !== 'fn') { if (!first) { first = st || {}; res(first); } return; }
      s = normalize(st); if (!first) { first = s; res(s); } emit();
    });
    setTimeout(() => res(first), 3500);
  });
  let st = await got;
  if (!st || st.kind !== 'fn') {
    // demo mode keeps a local copy; also covers a refresh before Firebase answered
    try { const saved = JSON.parse(localStorage.getItem('fn-save-' + code) || 'null'); if (saved && saved.s && saved.s.kind === 'fn') st = saved.s; } catch (e) { /* none */ }
  }
  if (!st || st.kind !== 'fn') return { notFound: true, T, code, state: first };
  s = normalize(st);
  if (key) {
    const mine = T.amHost ? await T.amHost(code) : false;
    const stale = Date.now() - (s.brainAt || 0) > 25000;
    if (mine) { await startBrain(s); return api(); }
    if (takeover) {
      // ask the device that hosts it now to hand over
      const pid = myPid();
      if (T.joinRoom) await T.joinRoom(code, pid);
      T.sendInput({ type: 'takeover', key, uid: T.myUid, pid });
      await new Promise((res) => {
        const t0 = Date.now();
        const iv = setInterval(async () => {
          const ok = T.amHost ? await T.amHost(code) : false;
          if (ok || (s && s.brainAt === 0) || Date.now() - t0 > 15000) { clearInterval(iv); res(); }
        }, 700);
      });
      if (T.amHost && await T.amHost(code)) { await startBrain(s); return api(); }
    }
  }
  return api();

  function api() {
    return {
      T, code: (s && s.code) || code, key, get brain() { return brain; }, get state() { return s; },
      onState(cb) { subs.push(cb); if (s) cb(s, !!brain); },
      // send an input: straight into the brain when this device hosts it
      send(m) { if (brain) brain.handle({ ...m, at: Date.now() }); else T.sendInput(m); },
    };
  }
}

// compress a photo to a small JPEG data URL (fits the database, loads fast on the TV)
export function shrinkPhoto(file, max = 640, q = 0.62) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      res(c.toDataURL('image/jpeg', q));
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

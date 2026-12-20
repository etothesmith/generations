// Push alerts: party alerts on the lock screen, even when the app is closed.
// The phone asks the browser for permission, gets a Firebase Cloud Messaging token and saves it
// under pushtok/<room>/<player>. The push server (functions/index.js) sends the alerts the
// host's game queues in rooms/<room>/push/out.
import { firebaseConfig, VAPID_KEY, USE_FIREBASE } from '../config.js';

const V = '10.12.2';
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/** What this phone can do: 'on' | 'ready' (can be turned on) | 'install' (iPhone: add to Home Screen first) | 'blocked' | 'off' (no push server set up) */
export function pushStatus(code, pid) {
  if (!USE_FIREBASE || !VAPID_KEY) return 'off';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return isIOS() && !standalone() ? 'install' : 'off';
  if (Notification.permission === 'denied') return 'blocked';
  if (Notification.permission === 'granted' && localStorage.getItem(`fn-push-${code}-${pid}`)) return 'on';
  return 'ready';
}

/** Turn push alerts on for this player in this room. Must be called from a tap. */
export async function enablePush(T, code, pid) {
  if (pushStatus(code, pid) === 'off') return 'off';
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return 'blocked';
  try {
    const reg = await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    const { initializeApp, getApps } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    const { getMessaging, getToken, onMessage } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-messaging.js`);
    const app = getApps().find((a) => a.name === 'push') || initializeApp(firebaseConfig, 'push');
    const messaging = getMessaging(app);
    const token = await getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    if (!token) return 'blocked';
    await T.savePushToken(pid, token);
    localStorage.setItem(`fn-push-${code}-${pid}`, '1');
    onMessage(messaging, () => { /* the app is open: it already shows its own alert */ });
    return 'on';
  } catch (e) {
    console.warn('push setup failed', e);
    return 'error';
  }
}

/** The card that offers it, or '' when there's nothing to offer. */
export function pushCard(code, pid) {
  const st = pushStatus(code, pid);
  if (st === 'ready') return `<div class="fn-big push"><div class="k">🔔 DON'T MISS ANYTHING</div><h3>Get party alerts on your lock screen</h3><p class="fn-tiny">Bodies, meetings, O'Clock alerts, your Setup confirmations. Even with the app closed.</p><button class="btn big" data-act="push-on">🔔 Turn on alerts</button></div>`;
  if (st === 'install' && !localStorage.getItem('fn-push-ios-seen')) return `<div class="fn-big push"><div class="k">🔔 ON IPHONE?</div><h3>Add The Function to your Home Screen for alerts</h3><p class="fn-tiny">Tap the Share button, then <b>Add to Home Screen</b>. Open it from there and tap Turn on alerts.</p><button class="chip" data-act="push-ios-ok">Got it</button></div>`;
  return '';
}

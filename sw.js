// THE FUNCTION: service worker. It shows party alerts (a body was found, a meeting, Shot O'Clock,
// your Setup confirmation) on the lock screen, even when the app is closed.
// It does not cache anything, so updates always come straight through.
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({
    apiKey: 'AIzaSyAEYnIGNwFmgRiamAZFKO6y26GSEl6Tb6E',
    authDomain: 'generations-game.firebaseapp.com',
    databaseURL: 'https://generations-game-default-rtdb.firebaseio.com',
    projectId: 'generations-game',
    storageBucket: 'generations-game.firebasestorage.app',
    messagingSenderId: '1095438385024',
    appId: '1:1095438385024:web:b9e4e2e50df3ace5e38b65',
  });
  firebase.messaging().onBackgroundMessage((p) => {
    const d = p.data || {};
    return self.registration.showNotification(d.title || 'The Function', { body: d.body || '', tag: d.tag || 'fn', renotify: true, icon: 'assets/icon-192.png', badge: 'assets/icon-192.png', vibrate: [300, 100, 300], data: { url: d.url || './' } });
  });
} catch (e) { /* offline or blocked: the app still alerts while it's open */ }

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => (cs[0] ? cs[0].focus() : self.clients.openWindow(url))));
});

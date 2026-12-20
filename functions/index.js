// THE FUNCTION: push server.
// The host's game writes an alert to rooms/<room>/push/out/<id> ({ title, body, to, url, uid }).
// This sends it to every phone in the room that turned alerts on (or only the players in `to`),
// then deletes it. Tokens live in pushtok/<room>/<player>, which only this server can read.
const { onValueCreated } = require('firebase-functions/v2/database');
const { initializeApp } = require('firebase-admin/app');
const { getDatabase } = require('firebase-admin/database');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();

exports.sendPartyAlert = onValueCreated(
  { ref: '/rooms/{code}/push/out/{id}', instance: 'generations-game-default-rtdb', region: 'us-central1' },
  async (event) => {
    const db = getDatabase();
    const { code } = event.params;
    const msg = event.data.val() || {};
    const done = () => event.data.ref.remove();
    // only the room's host may send alerts
    const host = (await db.ref(`rooms/${code}/meta/hostUid`).get()).val();
    if (!host || msg.uid !== host) return done();
    const toks = (await db.ref(`pushtok/${code}`).get()).val() || {};
    const want = Array.isArray(msg.to) && msg.to.length ? new Set(msg.to) : null;
    const entries = Object.entries(toks).filter(([pid, v]) => v && v.t && (!want || want.has(pid)));
    if (!entries.length) return done();
    const res = await getMessaging().sendEachForMulticast({
      tokens: entries.map(([, v]) => v.t),
      data: { title: String(msg.title || 'The Function').slice(0, 80), body: String(msg.body || '').slice(0, 180), url: String(msg.url || './'), tag: 'fn-' + code },
      webpush: { headers: { Urgency: 'high', TTL: '1800' }, fcmOptions: { link: String(msg.url || './') } },
    });
    // forget phones that uninstalled or turned alerts off
    const dead = [];
    res.responses.forEach((r, i) => {
      const c = r.error && r.error.code;
      if (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token') dead.push(entries[i][0]);
    });
    await Promise.all(dead.map((pid) => db.ref(`pushtok/${code}/${pid}`).remove()));
    return done();
  },
);

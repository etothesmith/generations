// ============================================================
// GROWN FOLKS SIP MODE + BATTLE OF THE SEXES: engine side (mixin)
// Sip Mode is OFF unless the host turns it on and confirms everybody
// drinking is 21+. Every drink call goes on the TV and on the phones of
// the people it's for. Each player has a limit; after that, the game
// cuts them over to water. Anyone can mark "I'm not drinking" on their
// phone and every call becomes a sip of their water or soda.
// ============================================================
import { SIP_IF, SIP_ACTIONS, SIP_LINES, sipText } from './sipdata.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const SipMixin = {
  sipOn() { const c = this.s.settings.sip; return !!(c && c.on); },
  sipCfg() { return Object.assign({ on: false, kind: 'sip', level: 'chill', cap: 6 }, this.s.settings.sip || {}); },
  setSip(cfg) {
    this.s.settings.sip = Object.assign(this.sipCfg(), cfg || {});
    const HH = 'Happy Hour 🥃', cats = this.s.categories || [];
    if (!this.s.settings.sip.on) { this.s.sip = null; this.s.categories = cats.filter((c) => c !== HH); }
    else if (this.s.phase === 'lobby' && !cats.includes(HH)) { if (cats.length >= 6) cats.pop(); cats.push(HH); this.s.categories = cats; }
    this.publish();
  },
  /** who: 'all' | [pids] | { teams: [teamIds] }  · key: line key · n: sips (ignored for shots) */
  sipCall(who, key, title, extra = {}) {
    if (!this.sipOn()) return;
    const cfg = this.sipCfg();
    let pids;
    if (who === 'all') pids = Object.values(this.s.players).filter((p) => !p.audience).map((p) => p.pid);
    else if (who && who.teams) pids = this.s.teams.filter((t) => who.teams.includes(t.id)).flatMap((t) => t.members);
    else pids = (who || []).filter(Boolean);
    pids = [...new Set(pids)].filter((pid) => this.s.players[pid]);
    if (!pids.length) return;
    this.s.sipCount = this.s.sipCount || {};
    const drink = [], water = [], hydrate = [];
    for (const pid of pids) {
      const p = this.s.players[pid];
      if (p.nodrink) { water.push(pid); continue; }
      const c = this.s.sipCount[pid] || 0;
      if (c >= cfg.cap) { water.push(pid); continue; }
      this.s.sipCount[pid] = c + 1;
      drink.push(pid);
      if ((c + 1) % 3 === 0) hydrate.push(pid);
    }
    const id = Date.now() + Math.random();
    const n = extra.n || 1;
    this.s.sip = {
      id, key, title: title || '🥃 Sip time!', line: extra.line || (SIP_LINES[key] ? pick(SIP_LINES[key]) : ''),
      drink, water, hydrate, all: who === 'all', kind: cfg.kind, verb: sipText(cfg.kind, n), text: extra.text || '', at: this.now(),
    };
    this.fx('sip', { id });
    const ttl = extra.ttl || 9000;
    setTimeout(() => { if (this.s.sip && this.s.sip.id === id) { this.s.sip = null; this.publish(); } }, ttl);
  },
  sipDone(pid) { if (this.s.sip) { this.s.sip.done = Object.assign({}, this.s.sip.done, { [pid]: 1 }); this.publish(); } },
  sipClear() { this.s.sip = null; this.publish(); },
  /** Between questions: sometimes a "Sip If…" card or a group action. */
  sipMaybeCard() {
    if (!this.sipOn()) return;
    const cfg = this.sipCfg();
    this.s.sipQs = (this.s.sipQs || 0) + 1;
    const every = cfg.level === 'party' ? 3 : 5;
    if (this.s.sipQs % every !== 0) return;
    if (Math.random() < 0.6) {
      const used = (this.s.sipUsed = this.s.sipUsed || []);
      const fresh = SIP_IF.filter((x) => !used.includes(x));
      const t = pick(fresh.length ? fresh : SIP_IF); used.push(t);
      this.sipCall('all', 'card', '🃏 SIP IF…', { text: `…${t}.`, honor: true, ttl: 11000 });
      this.s.sip.honor = true;
    } else {
      const a = pick(SIP_ACTIONS);
      this.sipCall('all', 'action', `🎉 ${a.t}`, { text: a.d, ttl: 12000 });
      this.s.sip.honor = true;
    }
  },
};

/** Battle of the Sexes: Fellas vs. Ladies (anyone who skipped goes to the smaller side). */
export const SexesMixin = {
  sidesCount() {
    const ps = Object.values(this.s.players).filter((p) => !p.audience);
    return { f: ps.filter((p) => p.side === 'fella').length, l: ps.filter((p) => p.side === 'lady').length, n: ps.length };
  },
  formSexes() {
    const ps = Object.values(this.s.players).filter((p) => !p.audience);
    const fellas = ps.filter((p) => p.side === 'fella').map((p) => p.pid), ladies = ps.filter((p) => p.side === 'lady').map((p) => p.pid);
    for (const p of ps.filter((x) => x.side !== 'fella' && x.side !== 'lady')) (fellas.length <= ladies.length ? fellas : ladies).push(p.pid);
    return [this.newTeam(0, 'The Fellas', '#2FA8FF', fellas, null), this.newTeam(1, 'The Ladies', '#FF3D8B', ladies, null)];
  },
};

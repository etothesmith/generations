// THE FUNCTION: 💸 The Kitty. "Who owes who" for The Weekend, on the Plan tab.
// Anybody adds what they paid for (or the family bookkeeper adds it for them), split between
// everybody or just some people. People without a phone can be added by name. The Kitty works out
// the fewest payments to settle up and links each one to Cash App / Venmo. No sign-ups.
import { esc } from './ui.js';

const rid = () => Math.random().toString(36).slice(2, 8);
const toA = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : v && typeof v === 'object' ? Object.values(v) : []);
const money = (n) => `$${(Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '')}`;

export function normalizeKitty(s) {
  const k = s.kitty = s.kitty || {};
  k.x = toA(k.x).map((e) => ({ ...e, split: toA(e.split) }));
  k.paid = toA(k.paid); k.extra = k.extra || {}; k.pay = k.pay || {};
  return k;
}
// everybody the kitty knows: players + people added by name
export const kPeople = (s) => ({ ...Object.fromEntries(Object.entries(s.players || {}).map(([p, x]) => [p, x.name])), ...Object.fromEntries(Object.entries((s.kitty || {}).extra || {}).map(([p, x]) => [p, x.name + ' 📵'])) });

export function balances(s) {
  const k = s.kitty || {}, bal = {};
  for (const e of toA(k.x)) {
    const split = toA(e.split).length ? toA(e.split) : Object.keys(kPeople(s));
    if (!split.length) continue;
    bal[e.by] = (bal[e.by] || 0) + e.amt;
    const each = e.amt / split.length;
    for (const p of split) bal[p] = (bal[p] || 0) - each;
  }
  for (const t of toA(k.paid)) { bal[t.from] = (bal[t.from] || 0) + t.amt; bal[t.to] = (bal[t.to] || 0) - t.amt; }
  return bal;
}
/** fewest payments: biggest debtor pays biggest creditor, repeat */
export function settleUp(s) {
  const b = balances(s);
  const debt = Object.entries(b).filter(([, v]) => v < -0.005).map(([p, v]) => [p, -v]).sort((a, c) => c[1] - a[1]);
  const cred = Object.entries(b).filter(([, v]) => v > 0.005).sort((a, c) => c[1] - a[1]);
  const out = [];
  let i = 0, j = 0;
  while (i < debt.length && j < cred.length) {
    const amt = Math.min(debt[i][1], cred[j][1]);
    if (amt >= 0.01) out.push({ from: debt[i][0], to: cred[j][0], amt: Math.round(amt * 100) / 100 });
    debt[i][1] -= amt; cred[j][1] -= amt;
    if (debt[i][1] < 0.005) i++;
    if (cred[j][1] < 0.005) j++;
  }
  return out;
}

export function kittyInput(B, pid, m) {
  const s = B.s, k = normalizeKitty(s), ppl = kPeople(s);
  if (!s.players[pid]) return;
  switch (m.op) {
    case 'add': {
      const amt = Math.round(parseFloat(String(m.amt).replace(/[^\d.-]/g, '')) * 100) / 100;
      const by = ppl[m.by] ? m.by : pid;
      if (!(amt > 0 && amt < 100000)) return;
      // "everybody" means everybody here right now, so people who show up later don't owe for it
      let split = toA(m.split).filter((p) => ppl[p]);
      if (!split.length) split = Object.keys(ppl);
      k.x = [...k.x, { id: rid(), by, amt, what: String(m.what || 'Something').trim().slice(0, 40) || 'Something', split, at: Date.now(), add: pid }];
      B.feed(`💸 ${ppl[by].replace(' 📵', '')} paid ${money(amt)} for ${String(m.what || 'something').slice(0, 40)}`);
      break;
    }
    case 'del': k.x = k.x.filter((e) => !(e.id === m.id && (e.add === pid || e.by === pid || (s.players[pid] || {}).host))); break;
    case 'person': { const n = String(m.name || '').trim().slice(0, 18); if (n) k.extra['x_' + rid()] = { name: n }; break; }
    case 'handles': k.pay[pid] = { cash: String(m.cash || '').replace(/[^\w-]/g, '').slice(0, 30), venmo: String(m.venmo || '').replace(/[^\w-]/g, '').slice(0, 30) }; break;
    case 'paid': {
      // either side of a payment can mark it done
      const amt = Math.round(+m.amt * 100) / 100;
      if (!(amt > 0) || !ppl[m.from] || !ppl[m.to] || ![m.from, m.to].includes(pid) && !(s.players[pid] || {}).host && !k.extra[m.from]) return;
      k.paid = [...k.paid, { from: m.from, to: m.to, amt, at: Date.now() }];
      B.feed(`✅ ${ppl[m.from].replace(' 📵', '')} paid ${ppl[m.to].replace(' 📵', '')} back`);
      break;
    }
  }
}

// ---------------- phone UI (Plan tab) ----------------
let open = false, split = 'all', pick = new Set(), payer = '', handles = false;
export function kittyHtml(s, pid) {
  const k = s.kitty || {}, ppl = kPeople(s), x = toA(k.x);
  const total = x.reduce((a, e) => a + e.amt, 0);
  const mine = balances(s)[pid] || 0;
  const plan = settleUp(s);
  const myPlan = plan.filter((t) => t.from === pid || t.to === pid), rest = plan.filter((t) => !myPlan.includes(t));
  const pay = (t) => {
    const h = (k.pay || {})[t.to] || {};
    const links = t.from === pid ? `${h.cash ? `<a class="chip" target="_blank" rel="noopener" href="https://cash.app/$${encodeURIComponent(h.cash)}/${t.amt}">💚 Cash App</a>` : ''}${h.venmo ? `<a class="chip" target="_blank" rel="noopener" href="https://venmo.com/u/${encodeURIComponent(h.venmo)}">💙 Venmo</a>` : ''}` : '';
    return `<div class="kt-pay"><span><b>${esc(ppl[t.from] || '?')}</b> → <b>${esc(ppl[t.to] || '?')}</b></span><b class="amt">${money(t.amt)}</b><div>${links}<button class="chip" data-act="kt-paid" data-from="${t.from}" data-to="${t.to}" data-amt="${t.amt}">✅ Paid</button></div></div>`;
  };
  return `<div class="fn-l">💸 The Kitty</div>
  <div class="fn-big kt">
    <div class="kt-top"><div><small>WEEKEND TOTAL</small><b>${money(total)}</b></div><div class="${mine > 0.005 ? 'up' : mine < -0.005 ? 'down' : ''}"><small>YOU</small><b>${Math.abs(mine) < 0.005 ? 'All square ✓' : mine > 0 ? `Get back ${money(mine)}` : `Owe ${money(-mine)}`}</b></div></div>
    ${open ? addForm(s, pid, ppl) : '<button class="btn big" data-act="kt-open">➕ I paid for something</button>'}
    ${myPlan.length ? `<div class="kt-h">YOUR SETTLE-UP</div>${myPlan.map(pay).join('')}` : ''}
    ${rest.length ? `<details class="kt-more"><summary>Everybody else's settle-up (${rest.length})</summary>${rest.map(pay).join('')}</details>` : ''}
    ${x.length ? `<details class="kt-more"><summary>What's been paid for (${x.length})</summary>${x.slice().reverse().map((e) => `<div class="kt-x"><span><b>${esc(e.what)}</b><small>${esc(ppl[e.by] || '?')} paid · split ${e.split.length ? `${e.split.length} ways` : 'with everybody'}</small></span><b>${money(e.amt)}</b>${e.add === pid || e.by === pid ? `<button class="chip" data-act="kt-del" data-id="${e.id}">✖</button>` : ''}</div>`).join('')}</details>` : '<p class="fn-tiny">Nothing in the kitty yet. Paid for groceries, gas or the house? Add it and the Kitty works out who owes who.</p>'}
    ${handles ? `<div class="kt-h">HOW PEOPLE PAY YOU BACK</div><div class="fn-2"><input id="kt-cash" placeholder="Cash App $tag" value="${esc(((k.pay || {})[pid] || {}).cash || '')}"><input id="kt-venmo" placeholder="Venmo @name" value="${esc(((k.pay || {})[pid] || {}).venmo || '')}"></div><button class="btn sm" data-act="kt-handles">Save</button>`
      : `<button class="chip" data-act="kt-hopen">💚 ${((k.pay || {})[pid] || {}).cash || ((k.pay || {})[pid] || {}).venmo ? 'Change' : 'Add'} my Cash App / Venmo</button>`}
  </div>`;
}
function addForm(s, pid, ppl) {
  const ids = Object.keys(ppl);
  if (!payer) payer = pid;
  return `<div class="kt-add">
    <div class="fn-2"><input id="kt-amt" inputmode="decimal" placeholder="$ amount"><input id="kt-what" maxlength="40" placeholder="What for? (groceries, gas…)"></div>
    <div class="kt-h">WHO PAID?</div><div class="kt-chips">${ids.map((p) => `<button class="chip ${payer === p ? 'on' : ''}" data-act="kt-payer" data-p="${p}">${esc(ppl[p])}${p === pid ? ' (me)' : ''}</button>`).join('')}</div>
    <div class="kt-h">SPLIT IT WITH</div><div class="kt-chips"><button class="chip ${split === 'all' ? 'on' : ''}" data-act="kt-split" data-v="all">Everybody (${ids.length})</button><button class="chip ${split === 'some' ? 'on' : ''}" data-act="kt-split" data-v="some">Just some people</button></div>
    ${split === 'some' ? `<div class="kt-chips">${ids.map((p) => `<button class="chip ${pick.has(p) ? 'on' : ''}" data-act="kt-pick" data-p="${p}">${esc(ppl[p])}</button>`).join('')}</div>` : ''}
    <div class="fn-2"><button class="btn" data-act="kt-add">💸 Add it</button><button class="btn navy" data-act="kt-close">Cancel</button></div>
    <div class="fn-row"><input id="kt-person" maxlength="18" placeholder="Somebody with no phone? Their name"><button class="chip" data-act="kt-person">➕ Add</button></div>
  </div>`;
}
export function kittyClick(act, d, send, toast, rerender) {
  const v = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
  switch (act) {
    case 'kt-open': open = true; payer = ''; split = 'all'; pick = new Set(); break;
    case 'kt-close': open = false; break;
    case 'kt-payer': payer = d.p; break;
    case 'kt-split': split = d.v; break;
    case 'kt-pick': pick.has(d.p) ? pick.delete(d.p) : pick.add(d.p); break;
    case 'kt-add': {
      const amt = parseFloat(v('kt-amt').replace(/[^\d.]/g, ''));
      if (!(amt > 0)) { toast('Put in how much it was'); return true; }
      if (split === 'some' && !pick.size) { toast('Pick who to split it with'); return true; }
      send({ type: 'kitty', op: 'add', amt, what: v('kt-what'), by: payer, split: split === 'some' ? [...pick] : [] });
      open = false; toast('💸 Added to the kitty'); break;
    }
    case 'kt-del': send({ type: 'kitty', op: 'del', id: d.id }); break;
    case 'kt-person': { const n = v('kt-person'); if (!n) return true; send({ type: 'kitty', op: 'person', name: n }); toast(`➕ ${n} added`); break; }
    case 'kt-hopen': handles = true; break;
    case 'kt-handles': send({ type: 'kitty', op: 'handles', cash: v('kt-cash').replace(/^\$/, ''), venmo: v('kt-venmo').replace(/^@/, '') }); handles = false; toast('💚 Saved'); break;
    case 'kt-paid': if (!confirm(`Mark ${'$' + d.amt} as paid back?`)) return true; send({ type: 'kitty', op: 'paid', from: d.from, to: d.to, amt: +d.amt }); toast('✅ Marked paid'); break;
    default: return false;
  }
  rerender();
  return true;
}

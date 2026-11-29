// ============================================================
// COOKOUT: the cookout card game (Uno-style), with every house rule
// people argue about as a switch. No DOM; runs in browser or node.
//  • Match the top card by color or by number/symbol. Wilds go anywhere.
//  • Down to ONE card? Hit "COOK!" before somebody catches you.
//  • Playing your LAST card? Holler "COOK-OUT!" to win the round.
//  • Colors: 🌶️ Hot Sauce (red) · 🌭 Mustard (yellow) · 🥬 Collards (green) · 🧃 Kool-Aid (blue)
//  • Actions: 🚫 Not Today (skip) · 🔁 Run It Back (reverse) · 🍽️ Fix a Plate (+2)
//             🌈 Big Mama's Choice (wild) · 🥔 Potato Salad (+4 wild)
// ============================================================
export const COLORS = ['R', 'Y', 'G', 'B'];
export const COLOR_NAME = { R: 'Hot Sauce', Y: 'Mustard', G: 'Collards', B: 'Kool-Aid' };
export const COLOR_EMO = { R: '🌶️', Y: '🌭', G: '🥬', B: '🧃' };
export const ACTION_NAME = { S: 'Not Today', R: 'Run It Back', D: 'Fix a Plate +2', W: "Big Mama's Choice", W4: 'Potato Salad +4' };

/** Every house rule, with the official setting first. */
export const RULES = [
  { key: 'stack', label: 'Stack draw cards', official: 'off', choices: [['off', 'No stacking (official)'], ['d2', '+2 on +2'], ['any', '+2s and +4s stack']], why: "Officially you can't stack. Most families do anyway." },
  { key: 'drawUntil', label: "Can't play?", official: false, choices: [[false, 'Draw 1 (official)'], [true, 'Draw till you can play']] },
  { key: 'playDrawn', label: 'Play the card you drew', official: true, choices: [[true, 'Yes (official)'], [false, 'No, turn over']] },
  { key: 'forcePlay', label: 'Must play if you can', official: false, choices: [[false, 'No, you can draw instead (official)'], [true, 'Yes, no holding cards']] },
  { key: 'challenge', label: '+4 rules', official: 'challenge', choices: [['challenge', 'Only with no matching color, can be challenged (official)'], ['free', 'Play it any time, no challenges']] },
  { key: 'endOnAction', label: 'Go out on an action card', official: true, choices: [[true, 'Allowed (official)'], [false, 'Not allowed']] },
  { key: 'sevenO', label: '7-0', official: false, choices: [[false, 'Off (official)'], [true, '7 = swap hands · 0 = everybody passes hands']] },
  { key: 'jumpIn', label: 'Jump-in', official: false, choices: [[false, 'Off (official)'], [true, 'Play an exact match out of turn']] },
  { key: 'cookPenalty', label: 'Forgot to say COOK', official: 2, choices: [[2, 'Draw 2 (official)'], [4, 'Draw 4']] },
  { key: 'cookOut', label: 'Must holler COOK-OUT to win', official: true, choices: [[true, 'Yes, or draw 2'], [false, 'No']] },
  { key: 'target', label: 'Win by', official: 0, choices: [[0, 'First one out'], [250, 'First to 250 pts'], [500, 'First to 500 (official)']] },
];
export const PRESETS = {
  official: { label: '📜 Official', rules: Object.fromEntries(RULES.map((r) => [r.key, r.official])) },
  house: { label: '🏠 House Party', rules: { stack: 'any', drawUntil: true, playDrawn: true, forcePlay: false, challenge: 'free', endOnAction: true, sevenO: true, jumpIn: true, cookPenalty: 2, cookOut: true, target: 0 } },
  petty: { label: '😈 Grown & Petty', rules: { stack: 'any', drawUntil: true, playDrawn: false, forcePlay: true, challenge: 'challenge', endOnAction: false, sevenO: true, jumpIn: true, cookPenalty: 4, cookOut: true, target: 250 } },
};
export function randomRules() { const r = {}; for (const x of RULES) { if (x.key === 'target') { r.target = 0; continue; } r[x.key] = x.choices[Math.floor(Math.random() * x.choices.length)][0]; } return r; }

const isWild = (c) => c === 'W' || c === 'W4';
export const colorOf = (c) => (isWild(c) ? null : c[0]);
export const valOf = (c) => (isWild(c) ? c : c.slice(1));
export function cardName(c) {
  if (c === 'W') return "Big Mama's Choice (wild)";
  if (c === 'W4') return 'Potato Salad +4';
  const v = valOf(c), col = COLOR_NAME[colorOf(c)];
  return `${col} ${({ S: 'Not Today (skip)', R: 'Run It Back (reverse)', D: 'Fix a Plate +2' })[v] || v}`;
}
export function points(c) { if (isWild(c)) return 50; const v = valOf(c); return /\d/.test(v) ? +v : 20; }
export function makeDeck() {
  const d = [];
  for (const c of COLORS) {
    d.push(c + '0');
    for (let n = 1; n <= 9; n++) d.push(c + n, c + n);
    for (const a of ['S', 'R', 'D']) d.push(c + a, c + a);
  }
  for (let i = 0; i < 4; i++) d.push('W', 'W4');
  return d.map((c, i) => c + '#' + i); // unique ids: "R5#12"
}
export const face = (id) => id.split('#')[0];
function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sortHand = (h) => h.slice().sort((a, b) => { const fa = face(a), fb = face(b); const ca = colorOf(fa) || 'Z', cb = colorOf(fb) || 'Z'; return ca.localeCompare(cb) || valOf(fa).localeCompare(valOf(fb), undefined, { numeric: true }); });

export function newGame(opts = {}) {
  const flat = Object.fromEntries(RULES.filter((r) => opts[r.key] !== undefined).map((r) => [r.key, opts[r.key]]));
  const rules = Object.assign(Object.fromEntries(RULES.map((r) => [r.key, r.official])), flat, opts.rules || {});
  const s = { game: 'cookout', o: { target: rules.target }, rules, scores: [0, 0, 0, 0], handNo: 0, dealer: Math.floor(Math.random() * 4), winner: null, history: [] };
  deal(s);
  return s;
}
export function deal(s, rnd) {
  s.deck = shuffle(makeDeck(), rnd);
  s.hands = [0, 1, 2, 3].map(() => sortHand(s.deck.splice(0, 7)));
  let first;
  do { first = s.deck.shift(); if (face(first) === 'W4') { s.deck.push(first); first = null; } } while (!first);
  s.discard = [first];
  s.color = colorOf(face(first)) || COLORS[Math.floor(Math.random() * 4)];
  s.dir = 1;
  s.handNo += 1;
  s.dealer = (s.dealer + 1) % 4;
  s.turn = (s.dealer + 1) % 4;
  s.phase = 'play';
  s.pending = 0;          // stacked draw penalty waiting on s.turn
  s.pendingKind = null;   // 'D' or 'W4'
  s.drawn = null;         // the card you just drew (if you may play it)
  s.cook = null;          // { seat, kind: 'cook'|'out', called, until }
  s.preCook = {};         // called COOK early (before playing)
  s.challenge = null;     // { from, victim, hadColor }
  s.swap7 = null;
  s.lastPlay = null;
  s.handResult = null;
  const f = face(first);
  // a starting action card works on the first player like it was just played
  if (valOf(f) === 'S') s.turn = next(s, s.turn);
  else if (valOf(f) === 'R') { s.dir = -1; s.turn = s.dealer; }
  else if (valOf(f) === 'D') { drawCards(s, s.turn, 2); s.turn = next(s, s.turn); }
}
export const top = (s) => face(s.discard[s.discard.length - 1]);
export const next = (s, seat, k = 1) => (((seat + s.dir * k) % 4) + 4) % 4;
function drawCards(s, seat, n) {
  const got = [];
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { const t = s.discard.pop(); s.deck = shuffle(s.discard); s.discard = [t]; }
    if (!s.deck.length) break;
    got.push(s.deck.shift());
  }
  s.hands[seat] = sortHand(s.hands[seat].concat(got));
  return got;
}
export function matches(s, id) {
  const c = face(id), t = top(s);
  if (isWild(c)) return true;
  return colorOf(c) === s.color || (!isWild(t) && valOf(c) === valOf(t));
}
/** Cards this seat may play right now (ids). */
export function playable(s, seat) {
  const h = s.hands[seat], R = s.rules;
  if (s.phase === 'drawn') return s.drawn && matches(s, s.drawn) ? [s.drawn] : [];
  if (s.phase !== 'play') return [];
  if (s.pending) {
    // facing a stack: only answer with a draw card (per the stack rule)
    if (R.stack === 'off') return [];
    return h.filter((id) => { const v = valOf(face(id)); return R.stack === 'any' ? (v === 'D' || v === 'W4') && (v === 'W4' || matches(s, id)) : v === 'D' && s.pendingKind === 'D'; });
  }
  let L = h.filter((id) => matches(s, id));
  if (R.challenge === 'challenge') {
    // official: Potato Salad +4 only when you have nothing in the current color
    // (bots respect it; humans may bluff and risk the challenge)
  }
  if (!R.endOnAction && h.length === 1) L = L.filter((id) => /\d/.test(valOf(face(id))));
  return L;
}
export function legal(s, seat) {
  const out = [];
  if (s.phase === 'challenge') return s.turn === seat ? [{ accept: true }, { challenge: true }] : [];
  if (s.phase === 'swap') return s.turn === seat ? [0, 1, 2, 3].filter((x) => x !== seat).map((x) => ({ swap: x })) : [];
  if (s.turn !== seat) return [];
  if (s.phase === 'drawn') { const P = playable(s, seat); return [...P.map((id) => ({ card: id })), { pass: true }]; }
  if (s.phase !== 'play') return [];
  const P = playable(s, seat);
  for (const id of P) out.push({ card: id });
  if (s.pending) out.push({ take: true });
  else if (!(s.rules.forcePlay && P.length)) out.push({ draw: true });
  return out;
}
export function whyIllegal(s, seat, id) {
  if (s.turn !== seat) return 'Wait for your turn (unless you can jump in with an exact match).';
  if (s.pending) return s.rules.stack === 'off' ? `You got hit with +${s.pending}. Tap "Take ${s.pending}".` : `You can only answer with a ${s.rules.stack === 'any' ? '+2 or +4' : '+2'}, or take the ${s.pending}.`;
  if (s.phase === 'drawn') return 'You can only play the card you just drew, or pass.';
  if (!s.rules.endOnAction && s.hands[seat].length === 1) return "House rule: you can't go out on an action card. Draw instead.";
  return `It has to match ${COLOR_EMO[s.color]} ${COLOR_NAME[s.color]} or the ${valOf(top(s))}. Wilds go on anything.`;
}

/** Moves that can happen out of turn. */
export function anytime(s, seat, m) {
  if (m.cook) return !!s.cook && s.cook.seat === seat && !s.cook.called;
  if (m.precook) return s.phase === 'play' && s.hands[seat].length <= 2 && !s.cook;
  if (m.catch !== undefined) return !!s.cook && s.cook.seat !== seat && s.cook.kind === 'cook' && !s.cook.called;
  if (m.jump) return canJump(s, seat, m.jump);
  return false;
}
export function canJump(s, seat, id) {
  if (!s.rules.jumpIn || s.phase !== 'play' || s.pending || s.cook || s.turn === seat) return false;
  if (!s.hands[seat].includes(id)) return false;
  const c = face(id), t = top(s);
  return !isWild(c) && c === t && s.lastPlay && s.lastPlay.seat !== seat;
}

export function apply(s, seat, m) {
  const ev = [];
  const R = s.rules;
  // ---- out-of-turn calls ----
  if (m.precook) { if (!anytime(s, seat, m)) throw new Error('no'); s.preCook[seat] = true; ev.push({ type: 'precook', seat }); return ev; }
  if (m.cook) {
    if (!anytime(s, seat, m)) throw new Error('no');
    s.cook.called = true;
    ev.push({ type: s.cook.kind === 'out' ? 'cookout' : 'cook', seat });
    return ev.concat(resolveCook(s));
  }
  if (m.catch !== undefined) {
    if (!anytime(s, seat, m)) throw new Error('no');
    const v = s.cook.seat;
    drawCards(s, v, R.cookPenalty);
    ev.push({ type: 'caught', seat, victim: v, n: R.cookPenalty });
    s.cook.called = true; s.cook.caught = true;
    return ev.concat(resolveCook(s, true));
  }
  if (m.jump) {
    if (!canJump(s, seat, m.jump)) throw new Error('no jump');
    ev.push({ type: 'jump', seat, card: face(m.jump) });
    s.turn = seat;
    return ev.concat(play(s, seat, m.jump, m.color));
  }
  // ---- +4 challenge ----
  if (s.phase === 'challenge') {
    if (s.turn !== seat) throw new Error('turn');
    const ch = s.challenge;
    s.phase = 'play'; s.challenge = null;
    if (m.challenge) {
      if (ch.hadColor) { drawCards(s, ch.from, 4); ev.push({ type: 'challenge', seat, won: true, from: ch.from }); s.turn = seat; }
      else { drawCards(s, seat, 6); ev.push({ type: 'challenge', seat, won: false, from: ch.from }); s.turn = next(s, seat); }
    } else { drawCards(s, seat, 4); ev.push({ type: 'take', seat, n: 4 }); s.turn = next(s, seat); }
    return ev;
  }
  if (s.phase === 'swap') {
    if (s.turn !== seat || m.swap === undefined || m.swap === seat) throw new Error('swap');
    const o = m.swap;
    [s.hands[seat], s.hands[o]] = [s.hands[o], s.hands[seat]];
    ev.push({ type: 'swap', seat, with: o });
    s.phase = 'play'; s.turn = s.swap7.after;
    s.swap7 = null;
    return ev.concat(checkCookAfterSwap(s, [seat, o]));
  }
  if (s.turn !== seat) throw new Error('turn');
  if (m.take) {
    if (!s.pending) throw new Error('nothing');
    drawCards(s, seat, s.pending);
    ev.push({ type: 'take', seat, n: s.pending });
    s.pending = 0; s.pendingKind = null; s.turn = next(s, seat);
    return ev;
  }
  if (m.draw) {
    if (s.phase !== 'play' || s.pending) throw new Error('no');
    if (R.forcePlay && playable(s, seat).length) throw new Error('must play');
    let got = [];
    if (R.drawUntil) { for (let i = 0; i < 40; i++) { const g = drawCards(s, seat, 1); got = got.concat(g); if (!g.length || matches(s, g[0])) break; } }
    else got = drawCards(s, seat, 1);
    const last = got[got.length - 1];
    ev.push({ type: 'draw', seat, n: got.length });
    s.preCook[seat] = false;
    if (last && matches(s, last) && (R.playDrawn || R.drawUntil)) { s.phase = 'drawn'; s.drawn = last; return ev; }
    s.turn = next(s, seat);
    return ev;
  }
  if (m.pass) {
    if (s.phase !== 'drawn') throw new Error('no');
    s.phase = 'play'; s.drawn = null; s.turn = next(s, seat);
    ev.push({ type: 'pass', seat });
    return ev;
  }
  if (m.card) {
    if (!playable(s, seat).includes(m.card)) throw new Error('illegal');
    s.phase = 'play'; s.drawn = null;
    return play(s, seat, m.card, m.color);
  }
  throw new Error('bad move');
}

function play(s, seat, id, color) {
  const ev = [], R = s.rules, c = face(id), v = valOf(c);
  const hadColor = s.hands[seat].some((x) => x !== id && colorOf(face(x)) === s.color);
  s.hands[seat] = s.hands[seat].filter((x) => x !== id);
  s.discard.push(id);
  s.color = isWild(c) ? (COLORS.includes(color) ? color : COLORS[0]) : colorOf(c);
  s.lastPlay = { seat, card: c, color: s.color };
  ev.push({ type: 'play', seat, card: c, color: s.color });
  let nxt = next(s, seat);
  if (v === 'S') { ev.push({ type: 'skip', seat: nxt }); nxt = next(s, seat, 2); }
  else if (v === 'R') { s.dir *= -1; nxt = next(s, seat); ev.push({ type: 'reverse', seat }); }
  else if (v === 'D' || v === 'W4') {
    const n = v === 'D' ? 2 : 4;
    if (R.stack !== 'off' && (R.stack === 'any' || v === 'D')) { s.pending += n; s.pendingKind = v; ev.push({ type: 'stack', seat, total: s.pending }); }
    else if (v === 'W4' && R.challenge === 'challenge') { s.challenge = { from: seat, victim: nxt, hadColor }; }
    else { drawCards(s, nxt, n); ev.push({ type: 'take', seat: nxt, n }); nxt = next(s, seat, 2); }
  } else if (R.sevenO && v === '0') {
    const hs = s.hands.slice();
    for (let p = 0; p < 4; p++) s.hands[next(s, p)] = hs[p];
    ev.push({ type: 'rotate', seat });
  }
  // going out / down to one
  const left = s.hands[seat].length;
  const after = () => {
    if (s.challenge) { s.phase = 'challenge'; s.turn = s.challenge.victim; return; }
    if (R.sevenO && v === '7' && left > 0) { s.phase = 'swap'; s.swap7 = { after: nxt }; s.turn = seat; return; }
    s.turn = nxt;
  };
  if (left === 0) {
    // going out still lands the hit: a pending stack or a +4 gets paid by the next player
    s.outNext = next(s, seat);
    if (s.challenge) { drawCards(s, s.challenge.victim, 4); s.challenge = null; }
    if (R.cookOut && !s.preCook[seat]) { s.cook = { seat, kind: 'out', called: false, until: Date.now() + 3500, after: nxt }; s.phase = 'cook'; s.turn = -1; s._after = { nxt, v, chall: s.challenge }; return ev; }
    ev.push({ type: 'cookout', seat, auto: !R.cookOut });
    return ev.concat(roundOver(s, seat));
  }
  if (left === 1) {
    if (s.preCook[seat]) { ev.push({ type: 'cook', seat, early: true }); s.preCook[seat] = false; after(); return ev; }
    s.cook = { seat, kind: 'cook', called: false, until: Date.now() + 3000 };
    s.phase = 'cook'; s.turn = -1; s._after = { nxt, v, chall: s.challenge };
    return ev;
  }
  s.preCook[seat] = false;
  after();
  return ev;
}
function checkCookAfterSwap() { return []; }

function resolveCook(s, caught) {
  const ev = [], c = s.cook, a = s._after || {};
  s.cook = null; s._after = null; s.phase = 'play';
  if (c.kind === 'out') {
    if (c.called) return roundOver(s, c.seat);
    // forgot to holler COOK-OUT: draw 2 and the round keeps going
    drawCards(s, c.seat, 2);
    ev.push({ type: 'forgot', seat: c.seat, n: 2 });
  }
  if (a.chall) { s.phase = 'challenge'; s.turn = a.chall.victim; return ev; }
  if (s.rules.sevenO && a.v === '7' && s.hands[c.seat].length > 0) { s.phase = 'swap'; s.swap7 = { after: a.nxt }; s.turn = c.seat; return ev; }
  s.turn = a.nxt;
  return ev;
}
/** Host calls this when the COOK window runs out. */
export function expire(s) {
  if (!s.cook || Date.now() < s.cook.until - 50) return [];
  const c = s.cook;
  if (c.kind === 'cook') { c.called = true; return [{ type: 'safe', seat: c.seat }].concat(resolveCook(s)); }
  return resolveCook(s);
}
export const deadline = (s) => (s.cook ? s.cook.until : 0);

function roundOver(s, seat) {
  // anyone left owing a stack? they pay it (and it counts in the points)
  if (s.pending) { drawCards(s, s.outNext ?? next(s, seat), s.pending); s.pending = 0; s.pendingKind = null; }
  const pts = s.hands.reduce((n, h, i) => (i === seat ? n : n + h.reduce((m, id) => m + points(face(id)), 0)), 0);
  s.scores[seat] += pts;
  s.handResult = { seat, pts, totals: s.scores.slice(), left: s.hands.map((h) => h.length) };
  s.history.push(s.handResult);
  s.phase = 'hand'; s.turn = -1; s.cook = null;
  if (!s.o.target || s.scores[seat] >= s.o.target) s.winner = seat;
  return [{ type: 'roundover', seat, pts }];
}
export function advance(s) {
  if (s.phase !== 'hand') return [];
  if (s.winner !== null) { s.phase = 'over'; return [{ type: 'over', winner: s.winner }]; }
  deal(s);
  return [{ type: 'deal' }];
}

// ---------------- the brain ----------------
function bestColor(h) {
  const n = { R: 0, Y: 0, G: 0, B: 0 };
  for (const id of h) { const c = colorOf(face(id)); if (c) n[c]++; }
  return COLORS.slice().sort((a, b) => n[b] - n[a])[0];
}
export function think(s, seat, level = 'medium', style = {}) {
  const L = legal(s, seat);
  if (!L.length) return null;
  const h = s.hands[seat];
  if (s.phase === 'challenge') {
    const from = s.challenge.from;
    const sus = level === 'hard' ? 0.35 : 0.2;
    if (Math.random() < sus * (s.hands[from].length > 4 ? 1.4 : 0.8)) return { move: { challenge: true }, why: "If they had a card in the current color, they weren't allowed to play that +4. Challenge it! (If you're wrong, you draw 6.)" };
    return { move: { accept: true }, why: 'Challenging is a gamble: if they played it fair, you draw 6 instead of 4. Take the 4.' };
  }
  if (s.phase === 'swap') {
    const o = [0, 1, 2, 3].filter((x) => x !== seat).sort((a, b) => s.hands[a].length - s.hands[b].length)[0];
    return { move: { swap: o }, why: 'Swap with whoever has the fewest cards. Take their almost-empty hand!' };
  }
  const cards = L.filter((m) => m.card).map((m) => m.card);
  const nxt = next(s, seat), nxtN = s.hands[nxt].length;
  if (s.pending) {
    if (cards.length) { const id = cards.sort((a, b) => (face(a) === 'W4') - (face(b) === 'W4'))[0]; return { move: { card: id, color: bestColor(h) }, why: `Stack it! Throw ${cardName(face(id))} and pass the +${s.pending + (face(id) === 'W4' ? 4 : 2)} down the line.` }; }
    return { move: { take: true }, why: `No draw card to stack. Take the ${s.pending}.` };
  }
  if (s.phase === 'drawn') {
    if (cards.length) return { move: { card: cards[0], color: bestColor(h) }, why: 'The card you drew plays. Throw it down!' };
    return { move: { pass: true }, why: "The card you drew doesn't match. Pass." };
  }
  if (level === 'easy' && cards.length && Math.random() < 0.4) { const id = cards[Math.floor(Math.random() * cards.length)]; return { move: { card: id, color: bestColor(h) }, why: 'Any card that matches.' }; }
  if (!cards.length) return { move: { draw: true }, why: `Nothing matches ${COLOR_EMO[s.color]} ${COLOR_NAME[s.color]} or the ${valOf(top(s))}, so draw.` };
  const hasColor = h.some((id) => colorOf(face(id)) === s.color);
  const score = (id) => {
    const c = face(id), v = valOf(c);
    let n = 0;
    if (nxtN <= 2) n += { D: 30, S: 25, W4: 28, R: 15 }[v] || 0; // the next person is about to go out: hit 'em
    if (isWild(c)) n -= 25;                       // save wilds for when you need them
    if (c === 'W4' && s.rules.challenge === 'challenge' && hasColor) n -= 100; // that'd be illegal: don't bluff
    if (/\d/.test(v)) n += +v * 0.6;              // dump high numbers (they cost points)
    else n += 6;
    const col = colorOf(c); if (col) n += h.filter((x) => colorOf(face(x)) === col).length * 2; // stay in your strong color
    n += (style.bold || 0) * (/\d/.test(v) ? 0 : 6);
    return n;
  };
  const id = cards.slice().sort((a, b) => score(b) - score(a))[0];
  const c = face(id), v = valOf(c);
  let why = `Play ${cardName(c)}`;
  if (nxtN <= 2 && ['D', 'S', 'W4'].includes(v)) why += `: the next player only has ${nxtN} card${nxtN === 1 ? '' : 's'}, so slow them down!`;
  else if (isWild(c)) why += `: nothing else matches, so use the wild and call ${COLOR_NAME[bestColor(h)]}, your strongest color.`;
  else if (/\d/.test(v) && +v >= 6) why += ': get rid of high numbers first. They count against you if somebody goes out.';
  else why += `: it keeps you in ${COLOR_NAME[colorOf(c) || bestColor(h)]}, the color you have the most of.`;
  return { move: { card: id, color: bestColor(h.filter((x) => x !== id)) }, why };
}

/** Bots' out-of-turn reactions: say COOK, catch somebody, jump in. Returns [{key, delay, seat, move}] */
export function botReactions(s, isBot, level, styleOf) {
  const out = [];
  if (s.cook && !s.cook.called) {
    const c = s.cook;
    if (isBot(c.seat)) {
      const st = styleOf(c.seat) || {};
      const p = ({ easy: 0.72, medium: 0.86, hard: 0.96 }[level] || 0.86) + (st.chat || 0) * 0.04;
      if (Math.random() < p) out.push({ key: 'call' + c.until, delay: 300 + Math.random() * 1100, seat: c.seat, move: { cook: true } });
    }
    if (c.kind === 'cook') for (let p = 0; p < 4; p++) if (p !== c.seat && isBot(p) && Math.random() < 0.55) out.push({ key: 'catch' + c.until + p, delay: 1500 + Math.random() * 1700, seat: p, move: { catch: c.seat } });
  }
  if (s.rules.jumpIn && s.phase === 'play' && s.lastPlay && !s.pending) {
    const t = top(s);
    for (let p = 0; p < 4; p++) {
      if (!isBot(p) || p === s.turn || p === s.lastPlay.seat) continue;
      const id = s.hands[p].find((x) => face(x) === t);
      if (id && canJump(s, p, id) && Math.random() < 0.6) out.push({ key: 'jump' + s.discard.length + p, delay: 350 + Math.random() * 600, seat: p, move: { jump: id, color: bestColor(s.hands[p]) } });
    }
  }
  return out;
}

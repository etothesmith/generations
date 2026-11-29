// COOKOUT (the card game): screens, lessons and table talk for the shared table shell.
import * as R from './cookout.js';
import { esc } from '../util.js';

const { COLOR_NAME, COLOR_EMO, face, colorOf, valOf, cardName } = R;
const SYM = { S: '🚫', R: '🔁', D: '+2', W: '🌈', W4: '+4' };
const SUB = { S: 'NOT TODAY', R: 'RUN IT BACK', D: 'FIX A PLATE', W: "BIG MAMA'S", W4: 'POTATO SALAD' };

export function ckCard(id, cls = '', small) {
  const c = face(id), col = colorOf(c) || 'K', v = valOf(c);
  const big = SYM[v] || v;
  const emo = col === 'K' ? (v === 'W4' ? '🥔' : '🌈') : COLOR_EMO[col];
  return `<div class="ck c${col} ${/\d/.test(v) ? 'num' : 'act'} ${small ? 'sm' : ''} ${cls}" data-c="${esc(id)}"><span class="ck-tl">${big}</span><span class="ck-oval"><b>${big}</b></span><span class="ck-emo">${emo}</span>${SUB[v] ? `<span class="ck-sub">${SUB[v]}</span>` : ''}</div>`;
}
const row = (cs) => `<div class="ck-row">${cs.map((c, i) => ckCard(c + '#d' + i, '', true)).join('')}</div>`;
const seen = new Set();

const LESSONS = [
  {
    title: 'Welcome to the Cookout',
    say: "Fix a plate and pull up! Cookout is the card game where <b>everybody plays for themselves</b>. First one to empty their hand wins.",
    body: `<ul class="tl-list"><li>Everybody gets <b>7 cards</b>.</li><li>On your turn, play <b>one card</b> on the pile that <b>matches the color or the number/symbol</b>.</li><li>Can't match? <b>Draw</b> from the deck.</li><li>First one with <b>no cards</b> wins the round.</li></ul>`,
    demo: `<p class="tl-small">The four colors (think of the plate):</p>${row(['R7', 'Y7', 'G7', 'B7'])}<p class="tl-small">🌶️ Hot Sauce · 🌭 Mustard · 🥬 Collards · 🧃 Kool-Aid</p>`,
  },
  {
    title: 'Matching',
    say: 'Match the <b>color</b> OR the <b>number</b>. Either one works.',
    body: `<p>The pile shows a <b>🥬 Collards 5</b>. You can play any green card, or any 5.</p>${row(['G5'])}`,
    quiz: { q: 'The pile has a 🥬 green 5. Which card can you play?', opts: [{ html: row(['R8']), why: "Red 8: wrong color AND wrong number. That one can't go." }, { html: row(['Y5']), right: true, why: "Yes! It's a 5, and numbers match across colors." }, { html: row(['B2']), why: 'Blue 2 matches neither the green nor the 5.' }] },
  },
  {
    title: 'The action cards',
    say: "Now the fun part. These are how you <b>mess with people</b>.",
    body: `<div class="ck-legend">${[['RS', '🚫 <b>Not Today</b>: the next player gets skipped'], ['YR', '🔁 <b>Run It Back</b>: reverse the direction'], ['GD', '🍽️ <b>Fix a Plate +2</b>: next player draws 2 and loses their turn'], ['W', "🌈 <b>Big Mama's Choice</b>: wild! Goes on anything. You pick the color"], ['W4', '🥔 <b>Potato Salad +4</b>: wild AND the next player draws 4']].map(([c, t]) => `<div class="ckl">${ckCard(c + '#l', '', true)}<span>${t}</span></div>`).join('')}</div>`,
    quiz: { q: 'Somebody plays 🍽️ Fix a Plate +2 on you. What happens?', opts: [{ html: '<b>I draw 2, then play</b>', why: 'Close, but you lose your turn too.' }, { html: '<b>I draw 2 and my turn is over</b>', right: true, why: "Right: draw 2 and you're skipped. (Unless your family plays the stacking rule…)" }, { html: '<b>Nothing, I ignore it</b>', why: "Ha! Not at this cookout." }] },
  },
  {
    title: 'Say COOK!',
    say: "This is the big one. When you're down to <b>ONE card</b>, hit <b>COOK!</b> before somebody catches you.",
    body: `<ul class="tl-list"><li>Play your next-to-last card, then hit the big <b>🔥 COOK!</b> button. Fast!</li><li>If somebody hits <b>CATCH 'EM</b> before you say it, you draw <b>2</b> as a penalty.</li><li>You can even hit COOK early, while you still have 2 cards on your turn.</li><li>Catch other folks too! When somebody else gets down to one card, smash <b>CATCH 'EM</b>.</li></ul>`,
    demo: `<div class="ck-demo-btns"><span class="ckbtn cook">🔥 COOK!</span><span class="ckbtn catch">👀 CATCH 'EM!</span></div>`,
    quiz: { q: "You just played and you have 1 card left. What do you do?", opts: [{ html: '<b>Wait for my next turn</b>', why: "Too slow! Somebody's catching you and you're drawing 2." }, { html: '<b>Hit 🔥 COOK! right now</b>', right: true, why: 'Yes! Say it loud and proud, before anybody catches you.' }] },
  },
  {
    title: 'COOK-OUT!',
    say: 'When you play your <b>last card</b>, holler <b>COOK-OUT!</b> to win. Forget, and you draw 2 and the party keeps going.',
    body: `<ul class="tl-list"><li>Play your final card, then hit <b>🍔 COOK-OUT!</b></li><li>Everybody else\'s leftover cards count as points for you: numbers are face value, action cards 20, wilds 50.</li><li>Some families turn the COOK-OUT call off. You pick in House Rules.</li></ul>`,
  },
  {
    title: 'House rules (the arguments)',
    say: "Every family plays it different, and every family thinks they're right 😂. So we made every rule a <b>switch</b>.",
    body: `<ul class="tl-list"><li><b>Stacking:</b> hit with a +2, throw your own +2 and pass the pain on. Officially not allowed. Most families do it anyway.</li><li><b>Draw till you can play</b> vs. draw just 1 (official).</li><li><b>7-0:</b> a 7 lets you swap hands with anybody. A 0 makes everybody pass their hand.</li><li><b>Jump-in:</b> have the exact same card that just got played? Slam it down out of turn!</li><li><b>Potato Salad +4:</b> officially only when you have no card in the current color, and the next player can <b>challenge</b> you.</li><li>Can't decide? Hit <b>🎲 Shake It Up</b> and let the cards pick.</li></ul>`,
    quiz: { q: 'Officially, can you stack a +2 on a +2?', opts: [{ html: '<b>Yes, always</b>', why: "That's a house rule, not the official one. But we won't tell." }, { html: '<b>No, officially you draw</b>', right: true, why: "Right. The official rules say no stacking. Lots of families play it anyway, so it's a switch here." }] },
  },
];

const RULES_HTML = `
<h3>The goal</h3><p>Be the first to play every card in your hand. Everybody plays for themselves.</p>
<h3>Your turn</h3><ul><li>Play one card that matches the top card's <b>color</b> or <b>number/symbol</b>, or a wild.</li><li>Can't (or don't want to)? Draw 1. If it plays, you can throw it down right away.</li></ul>
<h3>The cards (108)</h3><ul><li>Four colors: 🌶️ Hot Sauce (red), 🌭 Mustard (yellow), 🥬 Collards (green), 🧃 Kool-Aid (blue). One 0 and two each of 1–9 per color.</li><li>🚫 <b>Not Today</b> (skip), 🔁 <b>Run It Back</b> (reverse), 🍽️ <b>Fix a Plate +2</b>: two of each per color.</li><li>🌈 <b>Big Mama's Choice</b> (wild) and 🥔 <b>Potato Salad +4</b> (wild draw four): four of each.</li></ul>
<h3>COOK! and COOK-OUT!</h3><ul><li>Down to one card? Hit <b>COOK!</b> If someone hits <b>CATCH 'EM</b> first, you draw 2 (or 4 with the petty rule).</li><li>Playing your last card? Holler <b>COOK-OUT!</b> or draw 2 and keep playing (this one can be turned off).</li></ul>
<h3>Scoring</h3><p>The winner of a round gets points for everybody else's cards: numbers at face value, action cards 20, wilds 50. Play "first one out" or race to 250 or 500 (official).</p>
<h3>House rules you can switch</h3><ul>${R.RULES.map((r) => `<li><b>${r.label}:</b> ${r.choices.map((c) => c[1]).join(' / ')}</li>`).join('')}</ul>
<p class="tl-small">Cookout is our own family take on the classic "match the color, shout at one card" game. The official-rule notes follow the commonly published rules of that classic.</p>`;

const LINES = {
  start: ['Who brought the potato salad? Because I came to PLAY', 'Fix your plate, then fix your face 😂', "Somebody turn the music up, I'm 'bout to cook y'all", 'House rules are house rules. No crying.', 'I been practicing at every family reunion', 'Pass the hot sauce, and pass me the W'],
  cook: ['COOK! 🔥', 'COOOOK! Y\'all heard me 🔥', 'Cook, cook, COOK! 🗣️', 'One card, baby. COOK!', "COOK! Don't even look at me", 'COOK! The grill is HOT'],
  caught: ['CAUGHT YOU! Draw 2 😂', "Nah nah nah, you ain't say it! 👀", "Too slow! Pick 'em up 😂", 'I was WATCHING you 👀', 'Somebody fell asleep at the grill 😴'],
  gotcaught: ['Man, I was ABOUT to say it!', "Y'all are so petty 😩", 'I said it in my head!', 'That was a setup'],
  stack: ['Nope. Pass it on 😈', 'Stack it UP! 📈', "Ain't eating that. YOU eat it", 'Here, have a bigger plate 🍽️'],
  hit: ['Fix a plate, fam 🍽️', 'Grab some extra cards, on me', "Here's your seconds 😂", 'Eat up!'],
  plus4: ['POTATO SALAD! +4 🥔', 'Who made this potato salad? I did. Eat 4 😂', "Big Mama's special: draw 4", 'This potato salad got RAISINS in it. Draw 4 😈'],
  skip: ['Not today! 🚫', 'Sit this one out, baby', 'Skip! Go get some more ice', 'Not you. Not today.'],
  reverse: ['Run it back! 🔁', 'Other way now 🔄', 'Reverse! Didn\'t see that coming'],
  swap: ["Gimme them cards 😂", 'Trade ya! No take-backs', 'Your hand looked better anyway'],
  rotate: ['Pass it on! Everybody! 🔄', 'Zero! Hands go round the table'],
  jump: ['JUMP IN! 🦘', 'Same card, my turn now!', 'Out of NOWHERE 😂'],
  forgot: ["Forgot to say COOK-OUT? That's 2 cards, cuz 😂", 'You gotta HOLLER it!'],
  chall_win: ['I KNEW you had that color 😤', 'Caught you bluffing! Draw 4 yourself'],
  chall_lose: ['Ugh, you were legit 😩', 'I shoulda just took the 4'],
  draw: ['Gimme one…', "Nothing. Ain't got nothing", 'Hold on, let me draw', "Deck, don't fail me"],
  big: ["Oh I'm FEASTING on cards now 😩", 'My hand looking like a buffet', "I can't even hold all these"],
  win: ['COOK-OUT! 🍔🔥 Plates are on me', "Y'all thought! I'm the grill master 😎", 'Somebody wrap me a plate, I WON', 'Cookout CHAMPION. Take a picture 📸'],
  lose: ["Next round I'm on the grill", 'I want a rematch AND some cobbler', "That's fine. I'll get y'all at the next reunion", 'The dealer cheated 😂'],
  nudge: ['The burgers getting cold 🍔', 'Any day now, cuz', "Take your time… but not THAT much time 😂", 'We waiting on you, superstar'],
};

function rulesSummary(o) {
  const out = [];
  for (const r of R.RULES) {
    const v = o[r.key];
    if (v === undefined || v === r.official || r.key === 'target') continue;
    const ch = r.choices.find((c) => c[0] === v);
    if (ch) out.push(`<span class="hr-chip">${esc(r.label)}: ${esc(ch[1])}</span>`);
  }
  const t = o.target ?? 0;
  out.unshift(`<span class="hr-chip win">${t ? 'First to ' + t : 'First one out wins'}</span>`);
  return `<b>House rules:</b> ${out.join(' ')}${out.length === 1 ? ' <span class="hr-chip">all official</span>' : ''}`;
}

export const COOKOUT = {
  id: 'cookoutcards',
  title: 'COOKOUT',
  tagline: 'Match it. Stack it. Holler COOK!',
  titleArt: 'assets/table/cookout_title.svg',
  coach: { name: 'Aunt Dot', img: 'assets/cookout/guest_auntie.webp' },
  solo: true,
  botsBlurb: 'You vs. three family bots. Everybody for themselves',
  rulesGo: "Fire up the grill 🔥",
  R,
  lessons: LESSONS,
  rulesHtml: RULES_HTML,
  options: R.RULES.map((r) => ({ key: r.key, label: r.label, def: r.official, choices: r.choices, why: r.why })),
  presets: R.PRESETS,
  randomRules: R.randomRules,
  rulesSummary,
  practiceOpts: { stack: 'off', drawUntil: false, sevenO: false, jumpIn: false, challenge: 'free', target: 0, cookOut: true, cookPenalty: 2, forcePlay: false, endOnAction: true, playDrawn: true },
  turnKey: (g) => `${g.handNo}:${g.phase}:${g.turn}:${g.discard.length}:${g.hands.map((h) => h.length).join('')}:${g.pending}`,
  startLine: (g, seats) => `${seats[g.dealer].name} dealt. First card: ${cardName(R.top(g))}. ${seats[g.turn].name} goes first.`,
  turnHint: (g) => (g.pending ? `You're getting hit with +${g.pending}.` : `Match ${COLOR_EMO[g.color]} ${COLOR_NAME[g.color]} or the ${valOf(R.top(g))}.`),
  coachLine(g, me, seats) {
    if (g.phase === 'cook' && g.cook) {
      const c = g.cook, nm = esc(seats[c.seat].name);
      if (c.seat === me && !c.called) return c.kind === 'out' ? '🍔 <b>That was your last card! Hit COOK-OUT!</b>' : '🔥 <b>One card left! Hit COOK! before somebody catches you!</b>';
      if (c.kind === 'cook') return `👀 <b>${nm}</b> is down to one card… <b>CATCH 'EM</b> before they say COOK!`;
      return `🍔 ${nm} played their last card…`;
    }
    if (g.phase === 'challenge' && g.turn !== me) return `🥔 ${esc(seats[g.turn].name)} is deciding: take 4 or challenge?`;
    if (g.phase === 'swap' && g.turn !== me) return `🔄 ${esc(seats[g.turn].name)} played a 7 and is picking somebody to swap hands with…`;
    return '';
  },
  forced(g, me) {
    if (g.turn !== me || !['play'].includes(g.phase)) return null;
    const L = R.legal(g, me);
    return L.length === 1 && !L[0].card ? L[0] : null;
  },
  forcedMsg: (m, g) => (m.take ? `😩 No way to stack it. You take ${g.pending}.` : m.draw ? 'Nothing matches. Drawing for you…' : 'Passing…'),

  narrate(e, g, seats) {
    const N = (s) => seats[s].name;
    switch (e.type) {
      case 'play': return `${N(e.seat)} played ${cardName(e.card)}${R.colorOf(e.card) ? '' : ` → ${COLOR_EMO[e.color]} ${COLOR_NAME[e.color]}`}`;
      case 'skip': return `🚫 Not today, ${N(e.seat)}! Skipped.`;
      case 'reverse': return '🔁 Run it back! Direction flipped.';
      case 'stack': return `📈 Stacked! The next player owes +${e.total}`;
      case 'take': return `${N(e.seat)} takes ${e.n} 😩`;
      case 'draw': return e.n > 1 ? `${N(e.seat)} drew ${e.n} cards looking for a match` : `${N(e.seat)} drew a card`;
      case 'pass': return `${N(e.seat)} passes`;
      case 'cook': return `🔥 ${N(e.seat)}: "COOK!"${e.early ? ' (called it early)' : ''}`;
      case 'precook': return null;
      case 'safe': return `${N(e.seat)} got away with one card. Nobody caught it!`;
      case 'caught': return `👀 CAUGHT! ${N(e.seat)} caught ${N(e.victim)} without saying COOK. +${e.n} cards!`;
      case 'cookout': return `🍔 ${N(e.seat)}: "COOK-OUT!!"`;
      case 'forgot': return `😂 ${N(e.seat)} forgot to holler COOK-OUT! Draw ${e.n}, party keeps going.`;
      case 'jump': return `🦘 ${N(e.seat)} JUMPED IN with an exact match!`;
      case 'swap': return `🔄 ${N(e.seat)} swapped hands with ${N(e.with)}!`;
      case 'rotate': return '🔄 Zero! Everybody passes their hand to the next player.';
      case 'challenge': return e.won ? `🥔 ${N(e.seat)} challenged and WON: ${N(e.from)} had the color and draws 4!` : `🥔 ${N(e.seat)} challenged and lost: draw 6!`;
      case 'roundover': return `🏁 ${N(e.seat)} wins the round (+${e.pts} pts)`;
      case 'deal': return `New round! ${N(g.dealer)} dealt. ${N(g.turn)} goes first.`;
      case 'over': return `🏆 ${N(e.winner)} is the COOKOUT CHAMPION!`;
    }
    return null;
  },
  sound(e) { return { play: 'flip', cook: 'buzz', cookout: 'airhorn', caught: 'laugh', stack: 'whoosh', jump: 'whoosh', swap: 'reveal', rotate: 'reveal', roundover: 'reveal', challenge: 'stamp' }[e.type] || null; },
  lines: LINES,
  talkKey(e, g) {
    switch (e.type) {
      case 'cook': return e.early ? null : { seat: e.seat, key: 'cook', p: 1 };
      case 'caught': return { seat: e.seat, key: 'caught', p: 1 };
      case 'stack': return { seat: e.seat, key: 'stack', p: 0.6 };
      case 'play': {
        const v = valOf(e.card);
        if (v === 'W4') return { seat: e.seat, key: 'plus4', p: 0.7 };
        if (v === 'D') return { seat: e.seat, key: 'hit', p: 0.35 };
        if (v === 'S') return { seat: e.seat, key: 'skip', p: 0.3 };
        if (v === 'R') return { seat: e.seat, key: 'reverse', p: 0.25 };
        return null;
      }
      case 'take': return e.n >= 4 ? { seat: e.seat, key: 'big', p: 0.6 } : null;
      case 'swap': return { seat: e.seat, key: 'swap', p: 0.8 };
      case 'rotate': return { seat: e.seat, key: 'rotate', p: 0.6 };
      case 'jump': return { seat: e.seat, key: 'jump', p: 0.9 };
      case 'forgot': { const o = [0, 1, 2, 3].find((x) => x !== e.seat); return { seat: o, key: 'forgot', p: 0.8 }; }
      case 'challenge': return { seat: e.seat, key: e.won ? 'chall_win' : 'chall_lose', p: 0.8 };
      case 'draw': return Math.random() < 0.15 ? { seat: e.seat, key: 'draw', p: 0.5 } : null;
    }
    return null;
  },
  sipKey(e) {
    if (e.type === 'caught') return { seats: [e.victim], key: 'caught', title: '🥃 Caught slippin\'! Sip' };
    if (e.type === 'forgot') return { seats: [e.seat], key: 'forgot', title: '🥃 Forgot to holler COOK-OUT' };
    if (e.type === 'take' && e.n >= 6) return { seats: [e.seat], key: 'stack', title: `🥃 Ate a +${e.n} plate` };
    if (e.type === 'challenge') return { seats: [e.won ? e.from : e.seat], key: 'challenge', title: e.won ? '🥃 Busted bluffing' : '🥃 Bad challenge' };
    return null;
  },
  seatInfo(g, seat) {
    const n = g.hands[seat].length;
    const ck = g.cook && g.cook.seat === seat;
    return `<span class="ck-count ${n === 1 ? 'one' : ''}">🂠 <b>${n}</b></span>${n === 1 ? ' <span class="ck-badge">🔥 1 LEFT</span>' : ''}${ck && !g.cook.called ? ' <span class="ck-badge hot">…</span>' : ''}`;
  },
  scoreboard(g, me) {
    if (!g.o.target) return `<div class="sc-ck"><b>🍔 COOKOUT</b><small>first one out wins${g.handNo > 1 ? ` · round ${g.handNo}` : ''}</small></div>`;
    const lead = Math.max(...g.scores);
    return `<div class="sc-ck pts">${g.scores.map((p, i) => `<span class="${i === me ? 'me' : ''} ${p === lead && p ? 'lead' : ''}">${i === me ? 'You' : 'P' + (i + 1)} <b>${p}</b></span>`).join('')}<small>to ${g.o.target}</small></div>`;
  },
  center(g, me, seats) {
    const topId = g.discard[g.discard.length - 1];
    const k = g.handNo + ':' + topId, fresh = !seen.has(k); seen.add(k);
    const under = g.discard.slice(-3, -1).map((id, i) => ckCard(id, 'under u' + i)).join('');
    const lp = g.lastPlay && g.lastPlay.seat !== undefined ? ` <small>by ${g.lastPlay.seat === me ? 'you' : esc(seats[g.lastPlay.seat].name)}</small>` : '';
    let banner = '';
    if (g.cook) {
      const left = Math.max(0, g.cook.until - Date.now()), total = g.cook.kind === 'out' ? 3500 : 3000;
      banner = `<div class="ck-window ${g.cook.kind}"><b>${g.cook.kind === 'out' ? '🍔 COOK-OUT?' : '🔥 ONE CARD!'}</b><span>${esc(g.cook.seat === me ? 'You' : seats[g.cook.seat].name)}</span><i style="animation-duration:${total}ms;animation-delay:-${total - left}ms"></i></div>`;
    }
    return `<div class="ck-center">
      <div class="ck-dir ${g.dir > 0 ? 'cw' : 'ccw'}" title="direction">${g.dir > 0 ? '↻' : '↺'}</div>
      <div class="ck-deck"><div class="ck back"><span>🍔</span></div><small>${g.deck.length}</small></div>
      <div class="ck-pile c${g.color}">${under}${ckCard(topId, fresh ? 'top new' : 'top')}<div class="ck-col">${COLOR_EMO[g.color]} ${COLOR_NAME[g.color]}${lp}</div></div>
      ${g.pending ? `<div class="ck-stack">+${g.pending} coming!</div>` : ''}
      ${banner}
    </div>`;
  },
  hand(g, me, ctx) {
    const h = g.hands[me];
    const P = ctx.myTurn ? R.playable(g, me) : [];
    const jump = (id) => R.canJump(g, me, id);
    const sel = ctx.selected;
    let pad = '';
    // color picker for wilds
    if (sel && sel.wild) pad = `<div class="ck-pick"><div class="bp-h">Big Mama says pick a color:</div>${R.COLORS.map((c) => `<button class="ckc c${c}" data-color="${c}">${COLOR_EMO[c]}<small>${COLOR_NAME[c]}</small></button>`).join('')}<button class="btn navy sm" data-unsel="1">✕</button></div>`;
    else if (ctx.myTurn && g.phase === 'challenge') pad = `<div class="ck-pick"><div class="bp-h">🥔 Potato Salad +4 on you!</div><button class="btn big" data-ch="0">Take 4</button><button class="btn red big" data-ch="1">🧐 Challenge!</button><div class="tl-small">Challenge: if they had a card in the old color, THEY draw 4. If they were legit, you draw 6.</div></div>`;
    else if (ctx.myTurn && g.phase === 'swap') pad = `<div class="ck-pick"><div class="bp-h">🔄 You played a 7! Swap hands with:</div>${[0, 1, 2, 3].filter((x) => x !== me).map((x) => `<button class="btn" data-swap="${x}">${esc(ctx.names ? ctx.names[x] : 'P' + (x + 1))} <small>(${g.hands[x].length} 🂠)</small></button>`).join('')}</div>`;
    // the action row: draw/take/pass + the COOK button
    const acts = [];
    if (ctx.myTurn && g.phase === 'play') {
      if (g.pending) acts.push(`<button class="ckbtn take" data-m="take">😩 Take ${g.pending}</button>`);
      else if (!(g.rules.forcePlay && P.length)) acts.push(`<button class="ckbtn draw" data-m="draw">🂠 Draw</button>`);
    }
    if (ctx.myTurn && g.phase === 'drawn') acts.push(`<button class="ckbtn draw" data-m="pass">Keep it · pass</button>`);
    const c = g.cook;
    if (c && c.seat === me && !c.called) acts.push(`<button class="ckbtn cook hot" data-m="cook">${c.kind === 'out' ? '🍔 COOK-OUT!' : '🔥 COOK!'}</button>`);
    else if (c && c.seat !== me && c.kind === 'cook' && !c.called) acts.push(`<button class="ckbtn catch hot" data-m="catch">👀 CATCH 'EM!</button>`);
    else if (g.phase === 'play' && h.length <= 2 && !g.preCook?.[me] && ctx.myTurn) acts.push(`<button class="ckbtn cook" data-m="precook">🔥 COOK!</button>`);
    else if (g.preCook?.[me]) acts.push('<span class="ckbtn cook done">🔥 called!</span>');
    else acts.push('<span class="ckbtn cook off">🔥 COOK</span>');
    return `${pad}<div class="ck-acts">${acts.join('')}</div><div class="cards ck-hand">${h.map((id) => {
      const ok = P.includes(id), j = !ctx.myTurn && jump(id);
      const cls = [ctx.myTurn && ['play', 'drawn'].includes(g.phase) ? (ok ? 'ok' : 'no') : '', j ? 'ok jump' : '', sel && sel.id === id ? 'sel' : '', ctx.tip && ctx.tip.card === id ? 'sug' : '', g.drawn === id ? 'drew' : ''].join(' ');
      return ckCard(id, cls);
    }).join('')}</div>`;
  },
  bind(app, g, me, ctx) {
    const sel = ctx.selected;
    app.querySelectorAll('[data-color]').forEach((b) => (b.onclick = () => ctx.move(sel.jump ? { jump: sel.id, color: b.dataset.color } : { card: sel.id, color: b.dataset.color })));
    app.querySelectorAll('[data-unsel]').forEach((b) => (b.onclick = () => ctx.select(null)));
    app.querySelectorAll('[data-ch]').forEach((b) => (b.onclick = () => ctx.move(b.dataset.ch === '1' ? { challenge: true } : { accept: true })));
    app.querySelectorAll('[data-swap]').forEach((b) => (b.onclick = () => ctx.move({ swap: +b.dataset.swap })));
    app.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => {
      const m = b.dataset.m;
      if (m === 'catch') return ctx.move({ catch: g.cook.seat });
      ctx.move({ [m]: true });
    }));
    app.querySelectorAll('#hand .ck').forEach((el) => (el.onclick = () => {
      const id = el.dataset.c, wild = !colorOf(face(id));
      if (!ctx.myTurn && R.canJump(g, me, id)) return ctx.move({ jump: id });
      if (!ctx.myTurn) return ctx.illegal(g.cook ? 'Hit the COOK / CATCH button!' : "Hold up, it's not your turn yet.");
      if (!['play', 'drawn'].includes(g.phase)) return;
      if (!R.playable(g, me).includes(id)) return ctx.illegal(R.whyIllegal(g, me, id));
      if (wild) return ctx.select({ id, wild: true });
      ctx.move({ card: id });
    }));
  },
  handSummary(g, me, seats) {
    const r = g.handResult;
    if (!r) return '';
    const rows = [0, 1, 2, 3].map((i) => `<tr class="${i === me ? 'us' : ''} ${i === r.seat ? 'win' : ''}"><td><b>${i === me ? 'You' : esc(seats[i].name)}</b></td><td>${i === r.seat ? '🍔 went out' : `${r.left[i]} card${r.left[i] === 1 ? '' : 's'} left`}</td>${g.o.target ? `<td class="pts">${r.totals[i]}</td>` : ''}</tr>`).join('');
    return `<h2>${r.seat === me ? '🍔 You cooked out!' : `🍔 ${esc(seats[r.seat].name)} cooked out`}</h2><p class="sum-why">${r.seat === me ? 'You' : esc(seats[r.seat].name)} scored <b>${r.pts}</b> points from everybody's leftover cards.${g.o.target ? ` First to ${g.o.target} wins.` : ''}</p><table class="sum-tbl">${rows}</table>
      ${r.seat !== me ? '<p class="sum-why">🧑🏾‍🍳 Aunt Dot: dump your high numbers and action cards early. Wilds are worth 50 if you get stuck holding them!</p>' : ''}`;
  },
};

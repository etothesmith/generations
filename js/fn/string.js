// THE FUNCTION: 🧵 String. Keep the list going.
//
// Based on the old "singing game" / Concentration 64: a topic goes up (VEGETABLES), and players
// (or teams) take turns adding one thing to the list. Every answer shows up on the TV.
// You get a strike if:
//   - the clock runs out on your turn (the clock gets a little shorter every lap),
//   - you say something already on the list,
//   - you tap "I got nothing",
//   - somebody throws the 🟥 red towel on your answer and the room votes it out,
//   - YOU throw the red towel and the room votes to keep the answer (wrong towel).
// The red towel can only be thrown on the newest answer, before the next one goes in (like Tapple's
// challenge rule: the group decides, and whoever was wrong pays for it). Too many strikes and you're
// out of that topic, but you still vote. Last one standing wins the topic.
//
// Runs inside the event brain (host device). A host-launched moment in every version, plus its own
// tile on the front door (a Party Room that opens straight to String).
import { tidy, slowX } from './rules.js';

export const ST_TIME = [[15, '15 sec'], [10, '10 sec (fast)'], [20, '20 sec'], [30, '30 sec (easy)']];
export const ST_LIVES = [[2, '2 strikes'], [1, '1 strike (sudden death)'], [3, '3 strikes']];
export const ST_ROUNDS = [[3, '3 topics'], [1, '1 topic'], [5, '5 topics'], [8, '8 topics']];
export const ST_TEAMS = [[0, 'Everybody for themselves'], [2, '2 teams'], [3, '3 teams'], [4, '4 teams']];
export const ST_DECKS = { mix: '🔀 Mix', food: '🍗 Food', culture: '🎤 Music and culture', life: '🏠 Everyday life', sing: '🎶 Sing it (song words)', kids: '🧒🏾 Kids' };
export const ST_PTS = { say: 2, win: 25, second: 10, towel: 5, held: 3 };
export const ST_T = { ready: 6000, towel: 25000, ruled: 4500, roundEnd: 14000, minTurn: 6000, lapCut: 2000, resume: 8000 };
export const TEAMS = [
  { n: 'Red Team', e: '🟥', c: '#C8102E' }, { n: 'Gold Team', e: '🟨', c: '#A66F00' },
  { n: 'Green Team', e: '🟩', c: '#1E9E5A' }, { n: 'Blue Team', e: '🟦', c: '#2563EB' },
];

// topics: t = what shows, ex = a couple of starter answers for the TV, s = sing it (you sing a line out loud first)
export const TOPICS = [
  // food
  { d: 'food', t: 'Vegetables', ex: 'Collard greens, cabbage' }, { d: 'food', t: 'Things you eat at a cookout', ex: 'Ribs, potato salad' },
  { d: 'food', t: 'Soul food side dishes', ex: 'Mac and cheese, yams' }, { d: 'food', t: 'Fruits', ex: 'Mango, peach' },
  { d: 'food', t: 'Desserts at the family reunion', ex: 'Pound cake, peach cobbler' }, { d: 'food', t: 'Breakfast foods', ex: 'Grits, salmon croquettes' },
  { d: 'food', t: 'Fast food chains', ex: "Popeyes, Church's" }, { d: 'food', t: 'Things you put on a burger', ex: 'Pickles, cheese' },
  { d: 'food', t: 'Things grandma keeps in the kitchen', ex: 'Cast iron skillet, butter tub' }, { d: 'food', t: 'Seasonings and spices', ex: 'Lawry\'s, paprika' },
  { d: 'food', t: 'Drinks (no alcohol)', ex: 'Sweet tea, Kool-Aid' }, { d: 'food', t: 'Candy', ex: 'Now and Laters, Lemonheads' },
  { d: 'food', t: 'Things you can fry', ex: 'Fish, okra' }, { d: 'food', t: 'Cereals', ex: 'Frosted Flakes, Fruity Pebbles' },
  { d: 'food', t: 'Kinds of pie', ex: 'Sweet potato, apple' }, { d: 'food', t: 'Sandwiches', ex: 'Fried bologna, BLT' },
  { d: 'food', t: 'Pizza toppings', ex: 'Pepperoni, onions' }, { d: 'food', t: 'Thanksgiving dishes', ex: 'Dressing, cranberry sauce' },
  // music and culture
  { d: 'culture', t: 'R&B singers', ex: 'Anita Baker, Usher' }, { d: 'culture', t: 'Motown artists', ex: 'The Temptations, Stevie Wonder' },
  { d: 'culture', t: 'Rappers', ex: 'Queen Latifah, Nas' }, { d: 'culture', t: 'Gospel singers and choirs', ex: 'Kirk Franklin, CeCe Winans' },
  { d: 'culture', t: 'Groups (any music)', ex: 'New Edition, Destiny\'s Child' }, { d: 'culture', t: 'Dances', ex: 'The Wobble, the Electric Slide' },
  { d: 'culture', t: 'Black sitcoms', ex: 'Martin, A Different World' }, { d: 'culture', t: 'Black movies', ex: 'Friday, Love Jones' },
  { d: 'culture', t: 'HBCUs', ex: 'Howard, FAMU' }, { d: 'culture', t: 'Black Greek organizations and their nicknames', ex: 'AKA, the Ques' },
  { d: 'culture', t: 'Famous Black athletes', ex: 'Serena Williams, Jackie Robinson' }, { d: 'culture', t: 'NBA teams', ex: 'Magic, Lakers' },
  { d: 'culture', t: 'NFL teams', ex: 'Jaguars, Bucs' }, { d: 'culture', t: 'Black history makers', ex: 'Harriet Tubman, Thurgood Marshall' },
  { d: 'culture', t: 'Hairstyles', ex: 'Box braids, finger waves' }, { d: 'culture', t: 'Slang words', ex: 'Bet, finna' },
  { d: 'culture', t: 'Card and table games', ex: 'Spades, dominoes' }, { d: 'culture', t: 'Game shows', ex: 'Family Feud, The Price Is Right' },
  { d: 'culture', t: 'Cartoons', ex: 'Fat Albert, The Proud Family' }, { d: 'culture', t: 'Things you hear in church', ex: 'Can I get an amen, turn to your neighbor' },
  { d: 'culture', t: 'Musical instruments', ex: 'Organ, tambourine' }, { d: 'culture', t: 'Famous Michaels', ex: 'Michael Jordan, Michael Jackson' },
  // everyday life
  { d: 'life', t: "Things in grandma's purse", ex: 'Peppermints, tissues' }, { d: 'life', t: 'Things in a junk drawer', ex: 'Batteries, rubber bands' },
  { d: 'life', t: 'Things your mama used to say', ex: 'Because I said so, close that door' }, { d: 'life', t: 'Car brands', ex: 'Cadillac, Honda' },
  { d: 'life', t: 'Jobs', ex: 'Barber, nurse' }, { d: 'life', t: 'US states', ex: 'Florida, Georgia' },
  { d: 'life', t: 'Countries in Africa', ex: 'Ghana, Nigeria' }, { d: 'life', t: 'Cities with an NBA team', ex: 'Orlando, Atlanta' },
  { d: 'life', t: 'Animals', ex: 'Giraffe, possum' }, { d: 'life', t: 'Dog breeds', ex: 'Pit bull, poodle' },
  { d: 'life', t: 'Colors', ex: 'Purple, burgundy' }, { d: 'life', t: 'Body parts', ex: 'Elbow, ankle' },
  { d: 'life', t: 'Things in a bathroom', ex: 'Toothbrush, plunger' }, { d: 'life', t: 'Things you bring to the beach', ex: 'Cooler, sunscreen' },
  { d: 'life', t: 'Stores', ex: 'Target, Walmart' }, { d: 'life', t: 'Things that are red', ex: 'Fire truck, stop sign' },
  { d: 'life', t: 'Things with wheels', ex: 'Bike, shopping cart' }, { d: 'life', t: 'Sports', ex: 'Bowling, softball' },
  { d: 'life', t: 'Things at a wedding', ex: 'Bouquet, the Cupid Shuffle' }, { d: 'life', t: 'Excuses for being late', ex: 'Traffic, my alarm' },
  { d: 'life', t: 'Things you do on a Sunday', ex: 'Church, Sunday dinner' }, { d: 'life', t: 'School subjects', ex: 'Economics, math' },
  { d: 'life', t: 'Words that rhyme with CAKE', ex: 'Bake, lake' }, { d: 'life', t: 'Words that start with SH', ex: 'Shoe, shrimp' },
  // sing it: answers are songs with this word in them, and you sing a line out loud before you type it
  { d: 'sing', s: 1, t: 'Songs with LOVE in them', ex: 'Sing a line, then type the song' }, { d: 'sing', s: 1, t: 'Songs with BABY in them', ex: 'Sing a line, then type the song' },
  { d: 'sing', s: 1, t: 'Songs with GIRL in them', ex: 'Sing a line, then type the song' }, { d: 'sing', s: 1, t: 'Songs with NIGHT in them', ex: 'Sing a line, then type the song' },
  { d: 'sing', s: 1, t: 'Songs with HEART in them', ex: 'Sing a line, then type the song' }, { d: 'sing', s: 1, t: 'Songs with DANCE in them', ex: 'Sing a line, then type the song' },
  { d: 'sing', s: 1, t: 'Songs with a NAME in the title', ex: 'Sing a line, then type the song' }, { d: 'sing', s: 1, t: 'Songs with a COLOR in them', ex: 'Sing a line, then type the song' },
  { d: 'sing', s: 1, t: 'Songs with HOME in them', ex: 'Sing a line, then type the song' }, { d: 'sing', s: 1, t: 'Songs with a DAY OF THE WEEK in them', ex: 'Sing a line, then type the song' },
  { d: 'sing', s: 1, t: 'Songs with RAIN or SUN in them', ex: 'Sing a line, then type the song' }, { d: 'sing', s: 1, t: 'Church songs', ex: 'Sing a line, then type the song' },
  { d: 'sing', s: 1, t: 'Songs you hear at every cookout', ex: 'Sing a line, then type the song' }, { d: 'sing', s: 1, t: 'Songs with a NUMBER in them', ex: 'Sing a line, then type the song' },
  // kids
  { d: 'kids', t: 'Animals at the zoo', ex: 'Lion, zebra' }, { d: 'kids', t: 'Things that are yellow', ex: 'Banana, the sun' },
  { d: 'kids', t: 'Toys', ex: 'Legos, jump rope' }, { d: 'kids', t: 'Superheroes', ex: 'Black Panther, Spider-Man' },
  { d: 'kids', t: 'Things in a classroom', ex: 'Crayons, desk' }, { d: 'kids', t: 'Things that fly', ex: 'Bird, airplane' },
  { d: 'kids', t: 'Things in the ocean', ex: 'Shark, seaweed' }, { d: 'kids', t: 'Things on a playground', ex: 'Slide, swings' },
  { d: 'kids', t: 'Shapes', ex: 'Circle, triangle' }, { d: 'kids', t: 'Farm animals', ex: 'Cow, pig' },
  { d: 'kids', t: 'Ice cream flavors', ex: 'Butter pecan, cookies and cream' }, { d: 'kids', t: 'Bugs', ex: 'Ant, ladybug' },
];
export const topicsFor = (deck) => TOPICS.map((x, i) => ({ ...x, i })).filter((x) => (deck === 'mix' ? !['kids', 'sing'].includes(x.d) : x.d === deck));

const rid = () => Math.random().toString(36).slice(2, 8);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const toA = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []);

// "Collard Greens", "collard greens!", "the collard greens" and "collard green" are all the same answer
export const normST = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(oes|ses|xes|ches|shes)$/, (m) => m.slice(0, -2)).replace(/s$/, '');
const key = (t) => normST(t).split(' ').map(stem).join('');
function lev(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
/** the earlier answer this one repeats (spelled a little different is still a repeat), or null */
export function dupOf(list, t) {
  const k = key(t); if (!k) return null;
  return list.find((x) => !x.tossed && (x.k === k || (k.length >= 6 && lev(x.k, k) <= 1))) || null;
}

export function newST() { return { phase: 'off', opt: { teams: 0, time: 15, lives: 2, rounds: 3, deck: 'mix' }, used: [] }; }
export function normalizeST(s) {
  const g = s.st = s.st || newST();
  g.opt = { ...newST().opt, ...(g.opt || {}) }; g.used = toA(g.used); g.game = g.game || {}; g.order = toA(g.order); g.q = toA(g.q); g.hist = toA(g.hist);
  g.sides = g.sides || {};
  for (const x of Object.values(g.sides)) { x.m = toA(x.m); x.strikes = x.strikes || 0; x.pts = x.pts || 0; }
  g.list = toA(g.list);
  if (g.ch) g.ch.votes = g.ch.votes || {};
  if (g.res) g.res.place = toA(g.res.place);
  g.stats = g.stats || {};
  return g;
}
export const sideOf = (g, pid) => Object.keys(g.sides || {}).find((k) => toA(g.sides[k].m).includes(pid)) || '';
export const sideName = (g, sid, s) => { const x = (g.sides || {})[sid]; if (!x) return 'Somebody'; return x.team ? x.name : ((s.players || {})[x.m[0]] || {}).name || x.name || 'Somebody'; };
export const aliveSides = (g) => (g.order || []).filter((k) => g.sides[k] && !g.sides[k].out);
export const turnSide = (g) => (g.cur ? g.cur.side : '');
/** the newest answer still on the list, while nobody has played on top of it */
export const towelable = (g) => { const x = (g.list || [])[g.list.length - 1]; return x && !x.tossed && !x.ch && g.stage === 'turn' ? x : null; };

export function stHost(B, c) {
  const s = B.s, g = normalizeST(s);
  switch (c.op) {
    case 'opt': {
      const o = c.opt || {};
      if (ST_TEAMS.some((x) => x[0] === +o.teams)) g.opt.teams = +o.teams;
      if (ST_TIME.some((x) => x[0] === +o.time)) g.opt.time = +o.time;
      if (ST_LIVES.some((x) => x[0] === +o.lives)) g.opt.lives = +o.lives;
      if (ST_ROUNDS.some((x) => x[0] === +o.rounds)) g.opt.rounds = +o.rounds;
      if (ST_DECKS[o.deck]) g.opt.deck = o.deck;
      break;
    }
    case 'topic': { const t = tidy(s, String(c.t || '').trim().slice(0, 60)); if (t.length >= 3) { g.mine = [...toA(g.mine), t].slice(-10); B.feed(`🧵 New String topic added by the host`); } break; }
    case 'lobby': if (g.phase !== 'play') { g.phase = 'lobby'; g.set = rid(); s.now = { kind: 'st', at: Date.now(), id: g.set }; } break;
    case 'start': start(B); break;
    case 'skip': if (g.phase === 'play' && ['ready', 'turn', 'towel', 'ruled'].includes(g.stage)) endRound(B, true); else if (g.phase === 'play' && g.stage === 'roundEnd') nextRound(B); break;
    case 'rule': if (g.phase === 'play' && g.stage === 'towel' && g.ch) settle(B, c.v === 'toss', true); break;
    case 'end': if (g.phase === 'play') finish(B); break;
    case 'off': g.phase = 'off'; g.stage = ''; g.cur = null; g.ch = null; B.later('st', 1, () => {}); if (['st', 'stEnd'].includes(s.now.kind)) s.now = { kind: 'ambient' }; break;
  }
}

function start(B) {
  const s = B.s, g = s.st, ps = Object.keys(s.players);
  if (ps.length < 2) { B.feed('🧵 String needs at least 2 people.'); return; }
  const nT = g.opt.teams && ps.length >= g.opt.teams * 1 ? Math.min(g.opt.teams, ps.length) : 0;
  const sides = {};
  if (nT >= 2) {
    const sh = shuffle(ps);
    for (let i = 0; i < nT; i++) sides['t' + i] = { team: 1, name: TEAMS[i].n, e: TEAMS[i].e, c: TEAMS[i].c, m: [], strikes: 0, pts: 0 };
    sh.forEach((p, i) => sides['t' + (i % nT)].m.push(p));
  } else for (const p of ps) sides['p' + p] = { m: [p], name: s.players[p].name, strikes: 0, pts: 0 };
  // the deck: the host's own topics first, then the bank (no repeats until it runs out)
  let pool = topicsFor(g.opt.deck).filter((x) => !g.used.includes(x.i));
  if (pool.length < g.opt.rounds) { g.used = g.used.filter((i) => !topicsFor(g.opt.deck).some((x) => x.i === i)); pool = topicsFor(g.opt.deck); }
  const mine = toA(g.mine).map((t) => ({ t, ex: '', d: 'mine', i: -1 }));
  const q = [...mine, ...shuffle(pool)].slice(0, g.opt.rounds);
  g.mine = toA(g.mine).slice(mine.length);
  Object.assign(g, { phase: 'play', set: g.phase === 'lobby' && g.set ? g.set : rid(), sides, q, n: 0, total: q.length, game: {}, stats: {}, hist: [], cur: null, ch: null, res: null, last: null });
  s.now = { kind: 'st', at: Date.now(), id: g.set };
  B.feed(nT >= 2 ? `🧵 String is on: ${nT} teams` : '🧵 String is on: everybody for themselves');
  nextRound(B);
}

function nextRound(B) {
  const s = B.s, g = s.st;
  const tp = g.q.shift();
  if (!tp) return finish(B);
  if (tp.i >= 0) g.used = [...g.used, tp.i].slice(-200);
  g.n += 1;
  // anybody who showed up since the last topic gets a spot (solo: their own; teams: the smallest team)
  for (const p of Object.keys(s.players)) {
    if (sideOf(g, p)) continue;
    const T = Object.entries(g.sides).filter(([, x]) => x.team).sort((x, y) => x[1].m.filter((q) => s.players[q]).length - y[1].m.filter((q) => s.players[q]).length)[0];
    if (T) T[1].m.push(p); else g.sides['p' + p] = { m: [p], name: s.players[p].name, strikes: 0, pts: 0 };
  }
  // everybody back in; the first turn rotates each topic so the same person isn't always first
  const ids = Object.keys(g.sides).filter((k) => g.sides[k].m.some((p) => s.players[p]));
  for (const k of Object.keys(g.sides)) Object.assign(g.sides[k], { strikes: 0, out: ids.includes(k) ? 0 : 1, outAt: 0 });
  const base = shuffle(ids), rot = (g.n - 1) % Math.max(1, base.length);
  g.order = [...base.slice(rot), ...base.slice(0, rot)];
  g.topic = { t: tp.t, ex: tp.ex || '', s: tp.s ? 1 : 0, d: tp.d };
  g.list = []; g.ch = null; g.res = null; g.last = null; g.lap = 0; g.ti = -1; g.outN = 0;
  g.stage = 'ready'; g.rid = rid(); g.end = Date.now() + ST_T.ready; g.dur = ST_T.ready;
  B.later('st', ST_T.ready, () => { nextTurn(B); B.publish(); });
}

function turnMs(B) {
  const g = B.s.st;
  return Math.max(ST_T.minTurn, g.opt.time * 1000 - g.lap * ST_T.lapCut) * slowX(B.s);
}
function nextTurn(B) {
  const s = B.s, g = s.st;
  if (g.phase !== 'play') return;
  // anybody who left the party is out of this topic
  for (const k of g.order) { const x = g.sides[k]; if (x && !x.out && !x.m.some((p) => s.players[p])) { x.out = 1; g.outN = (g.outN || 0) + 1; x.outAt = g.outN; } }
  if (aliveSides(g).length <= 1) return endRound(B);
  const n = g.order.length;
  let i = g.ti;
  for (let k = 0; k < n; k++) {
    i += 1;
    if (i >= n) { i = 0; if (g.ti >= 0) g.lap += 1; }
    const x = g.sides[g.order[i]];
    if (x && !x.out && x.m.some((p) => s.players[p])) break;
  }
  g.ti = i;
  const T = turnMs(B);
  g.stage = 'turn';
  g.cur = { id: rid(), side: g.order[i], end: Date.now() + T, dur: T };
  B.later('st', T + 250, () => { strike(B, g.cur.side, 'time'); nextTurn(B); B.publish(); });
}

/** a strike on a side; true if that put them out */
function strike(B, sid, why, t) {
  const s = B.s, g = s.st, x = g.sides[sid];
  if (!x || x.out) return false;
  x.strikes += 1;
  g.last = { id: rid(), side: sid, why, t: t || '', at: Date.now(), out: 0 };
  g.stats[sid] = g.stats[sid] || {};
  if (x.strikes >= g.opt.lives) {
    x.out = 1; g.outN = (g.outN || 0) + 1; x.outAt = g.outN; g.last.out = 1;
    B.feed(`🧵 ${sideName(g, sid, s)} is out of "${g.topic.t}"`);
  }
  return !!x.out;
}

export function stInput(B, pid, m) {
  const s = B.s, g = normalizeST(s);
  if (g.phase !== 'play' || !s.players[pid]) return;
  const mine = sideOf(g, pid), me = g.sides[mine];
  if (m.type === 'stSay' || m.type === 'stNone') {
    if (g.stage !== 'turn' || !g.cur || g.cur.side !== mine || !me || me.out) return;
    if (m.type === 'stNone') { strike(B, mine, 'none'); B.later('st', 1, () => {}); return nextTurn(B); }
    const t = tidy(s, String(m.t || '').replace(/\s+/g, ' ').trim().slice(0, 48));
    if (!normST(t)) return;
    const d = dupOf(g.list, t);
    if (d) { strike(B, mine, 'dup', `${t}|${d.t}`); B.later('st', 1, () => {}); return nextTurn(B); }
    g.list = [...g.list, { id: rid(), t, k: key(t), by: pid, side: mine, at: Date.now() }];
    gain(B, pid, ST_PTS.say, mine);
    g.stats[mine] = g.stats[mine] || {}; g.stats[mine].say = (g.stats[mine].say || 0) + 1;
    B.later('st', 1, () => {});
    return nextTurn(B);
  }
  if (m.type === 'stTowel') {
    const it = towelable(g);
    if (!it || it.id !== m.id || !me || me.out || it.side === mine) return;
    // the clock stops while the room decides
    it.ch = 1;
    const T = ST_T.towel * slowX(s);
    g.ch = { id: rid(), item: it.id, t: it.t, by: pid, side: mine, vs: it.side, who: it.by, votes: {}, end: Date.now() + T, dur: T, left: g.cur ? Math.max(0, g.cur.end - Date.now()) : 0 };
    g.stage = 'towel';
    B.later('st', T + 250, () => { settle(B); B.publish(); });
    B.notify('🟥 Red towel!', `${B.name(pid)} says "${it.t}" doesn't count. Vote now.`);
    return;
  }
  if (m.type === 'stVote') {
    if (g.stage !== 'towel' || !g.ch || !voters(g, s).includes(pid)) return;
    g.ch.votes[pid] = m.v ? 1 : 0; // 1 = keep it, 0 = toss it
    if (voters(g, s).every((p) => g.ch.votes[p] !== undefined)) settle(B);
  }
}
/** everybody votes except the two people in the fight. With only two people playing, both vote
 *  (so it takes the person who said it agreeing to toss it out). */
export const voters = (g, s) => {
  const all = Object.keys(s.players || {}), c = g.ch;
  if (!c) return all;
  const v = all.filter((p) => p !== c.by && p !== c.who);
  return v.length ? v : all.filter((p) => p === c.by || p === c.who);
};
export function tallyTowel(g, s) {
  const v = Object.entries((g.ch || {}).votes || {}).filter(([p]) => voters(g, s).includes(p)).map(([, x]) => x);
  const keep = v.filter((x) => x === 1).length, toss = v.length - keep;
  return { keep, toss, n: voters(g, s).length };
}

/** the room (or the host) decides on the red towel. A tie keeps the answer. */
function settle(B, hostToss, byHost) {
  const s = B.s, g = s.st, c = g.ch;
  if (!c || g.stage !== 'towel') return;
  const r = tallyTowel(g, s);
  const toss = byHost ? !!hostToss : r.toss > r.keep;
  const it = g.list.find((x) => x.id === c.item);
  c.res = { toss: toss ? 1 : 0, keep: r.keep, tossN: r.toss, host: byHost ? 1 : 0 };
  if (toss) {
    if (it) it.tossed = 1;
    if (it) { const p = B.P(it.by); if (p) { p.pts = Math.max(0, (p.pts || 0) - ST_PTS.say); g.game[it.by] = Math.max(0, (g.game[it.by] || 0) - ST_PTS.say); } }
    gain(B, c.by, ST_PTS.towel, c.side, 'towel');
    c.out = strike(B, c.vs, 'toss', c.t) ? 1 : 0;
    B.feed(`🟥 "${c.t}" got tossed. Good towel, ${B.name(c.by)} (+${ST_PTS.towel})`);
  } else {
    if (it) { it.held = 1; gain(B, it.by, ST_PTS.held, it.side); }
    // a wrong towel costs a strike, unless nobody voted at all
    c.out = r.keep + r.toss || byHost ? (strike(B, c.side, 'wrong', c.t) ? 1 : 0) : 0;
    B.feed(`🧵 "${c.t}" stays on the list. Wrong towel, ${B.name(c.by)}`);
  }
  g.stage = 'ruled'; g.end = Date.now() + ST_T.ruled; g.dur = ST_T.ruled;
  B.later('st', ST_T.ruled, () => { resume(B); B.publish(); });
}
function resume(B) {
  const s = B.s, g = s.st, c = g.ch;
  g.ch = null;
  if (g.phase !== 'play') return;
  if (aliveSides(g).length <= 1) return endRound(B);
  const cur = g.cur;
  // whoever was up gets their clock back (with at least a few seconds), unless the towel knocked them out
  if (cur && g.sides[cur.side] && !g.sides[cur.side].out) {
    const T = Math.max(ST_T.resume * slowX(s), c ? c.left : 0);
    g.stage = 'turn'; cur.id = rid(); cur.end = Date.now() + T; cur.dur = Math.max(cur.dur || T, T);
    B.later('st', T + 250, () => { strike(B, cur.side, 'time'); nextTurn(B); B.publish(); });
  } else nextTurn(B);
}

function endRound(B, skipped) {
  const s = B.s, g = s.st;
  B.later('st', 1, () => {});
  const alive = aliveSides(g);
  // places: still standing first (most answers wins a skipped topic), then whoever went out last
  const said = (k) => g.list.filter((x) => x.side === k && !x.tossed).length;
  const place = Object.keys(g.sides).filter((k) => g.order.includes(k)).sort((a, b) => {
    const A = g.sides[a], Bs = g.sides[b];
    if (!!A.out !== !!Bs.out) return A.out ? 1 : -1;
    if (A.out && Bs.out) return (Bs.outAt || 0) - (A.outAt || 0);
    return said(b) - said(a) || A.strikes - Bs.strikes;
  });
  const win = place[0], second = place[1];
  const winners = skipped && alive.length > 1 ? [] : [win];
  for (const k of winners) if (k) bonus(B, k, ST_PTS.win, 'string');
  if (second && !skipped && Object.keys(g.sides).length > 2) bonus(B, second, ST_PTS.second);
  g.res = { place, win: winners[0] || '', skipped: skipped ? 1 : 0, n: g.list.filter((x) => !x.tossed).length };
  g.hist = [...g.hist, { t: g.topic.t, n: g.res.n, win: g.res.win }].slice(-12);
  if (g.res.win) B.feed(`🧵 ${sideName(g, g.res.win, s)} won "${g.topic.t}" (${g.res.n} answers)`);
  g.stage = 'roundEnd'; g.cur = null; g.ch = null; g.end = Date.now() + ST_T.roundEnd; g.dur = ST_T.roundEnd;
  B.later('st', ST_T.roundEnd, () => { (g.q.length ? nextRound : finish)(B); B.publish(); });
}
function gain(B, pid, n, sid, stat) {
  const g = B.s.st; if (!B.P(pid) || !n) return;
  B.award(pid, n, stat || null);
  g.game[pid] = (g.game[pid] || 0) + n;
  if (g.sides[sid]) g.sides[sid].pts += n;
}
/** a bonus for a whole side: every member gets it */
function bonus(B, sid, n, stat) { const x = B.s.st.sides[sid]; if (!x) return; for (const p of x.m) if (B.P(p)) { B.award(p, n, stat || null); B.s.st.game[p] = (B.s.st.game[p] || 0) + n; } x.pts += n; x.wins = (x.wins || 0) + (n === ST_PTS.win ? 1 : 0); }

function finish(B) {
  const s = B.s, g = s.st;
  B.later('st', 1, () => {});
  g.phase = 'over'; g.stage = ''; g.cur = null; g.ch = null;
  const top = Object.entries(g.sides).sort((a, b) => b[1].pts - a[1].pts)[0];
  if (top) B.feed(`🧵 String: ${sideName(g, top[0], s)} takes it (${top[1].pts} pts)`);
  s.now = { kind: 'stEnd', at: Date.now(), id: g.set };
}

export function stTick(B) {
  const s = B.s, g = s.st;
  if (s.now.kind === 'stEnd' && Date.now() - (s.now.at || 0) > 45000) { s.now = { kind: 'ambient' }; return true; }
  if (!g || g.phase !== 'play') return false;
  // safety net if a timer was lost (the host page reloaded mid-round)
  const end = g.stage === 'turn' ? (g.cur || {}).end : g.stage === 'towel' ? (g.ch || {}).end : g.end;
  if (end && Date.now() > end + 3000) {
    if (g.stage === 'ready') nextTurn(B);
    else if (g.stage === 'turn') { strike(B, g.cur.side, 'time'); nextTurn(B); }
    else if (g.stage === 'towel') settle(B);
    else if (g.stage === 'ruled') resume(B);
    else if (g.stage === 'roundEnd') (g.q.length ? nextRound : finish)(B);
    return true;
  }
  return false;
}

// ============================================================
// THE SETUP — a game that runs the whole party.
// Everybody secretly has somebody to "set up": get that person to do one specific
// thing without them knowing it's a task. When they do it, you show them your phone,
// they confirm on theirs, you score, and you get a new mark.
// Everybody is a hunter and a mark at the same time. Marks can call out who they
// think is working on them.
// ============================================================

export const TIERS = {
  tricky: { e: '🟡', t: 'Tricky', pts: 15 },
  hard: { e: '🟠', t: 'Hard', pts: 25 },
  complex: { e: '🔴', t: 'Complex', pts: 40 },
};
// Everything here is harmless and doable at a party. Never anything that involves
// touching someone without asking, drinking, spending money or embarrassing anyone for real.
export const SU_TASKS = [
  // ---- tricky: one sneaky line of conversation ----
  ['t1', 'tricky', 'Get them to say the word "absolutely."'],
  ['t2', 'tricky', 'Get them to tell you what time it is.'],
  ['t3', 'tricky', 'Get them to spell any word out loud.'],
  ['t4', 'tricky', 'Get them to give you a high five.'],
  ['t5', 'tricky', 'Get them to say "for real?"'],
  ['t6', 'tricky', 'Get them to hum a few notes of any song.'],
  ['t7', 'tricky', 'Get them to say "bet."'],
  ['t8', 'tricky', 'Get them to tell you their favorite color.'],
  ['t9', 'tricky', 'Get them to hand you something (a cup, a napkin, a plate…).'],
  ['t10', 'tricky', 'Get them to say "I\'m not gonna lie."'],
  ['t11', 'tricky', 'Get them to name a cartoon from when they were a kid.'],
  ['t12', 'tricky', 'Get them to say your name three times in one conversation.'],
  ['t13', 'tricky', 'Get them to tell you what they ate today.'],
  ['t14', 'tricky', 'Get them to say "back in my day."'],
  ['t15', 'tricky', 'Get them to point at something across the room.'],
  ['t16', 'tricky', 'Get them to say the word "cookout."'],
  ['t17', 'tricky', 'Get them to count to five out loud.'],
  ['t18', 'tricky', 'Get them to fist bump you.'],
  ['t19', 'tricky', 'Get them to tell you what kind of phone they have.'],
  ['t20', 'tricky', 'Get them to say "oh, you\'re crazy."'],
  ['t21', 'tricky', 'Get them to clap their hands.'],
  ['t22', 'tricky', 'Get them to say "periodt."'],
  ['t23', 'tricky', 'Get them to tell you their shoe size.'],
  ['t24', 'tricky', 'Get them to ask YOU a question.'],
  ['t25', 'tricky', 'Get them to say "child, please."'],
  // ---- hard: takes a plan ----
  ['h1', 'hard', 'Get them to sing any line from a Frankie Beverly and Maze song.'],
  ['h2', 'hard', 'Get them to name three 90s R&B groups.'],
  ['h3', 'hard', 'Get them to fix your collar or straighten your shirt.'],
  ['h4', 'hard', 'Get them to do any line-dance step (Electric Slide, Cupid Shuffle, Wobble…).'],
  ['h5', 'hard', 'Get them to taste something and rate it out of 10.'],
  ['h6', 'hard', 'Get them to compliment your shoes.'],
  ['h7', 'hard', 'Get them to stand on one foot for a few seconds.'],
  ['h8', 'hard', 'Get them to show you a photo on their phone.'],
  ['h9', 'hard', 'Get them to explain one rule of Spades to you.'],
  ['h10', 'hard', 'Get them to call somebody "baby," "sweetheart" or "boo."'],
  ['h11', 'hard', 'Get them to say "you know what\'s crazy?" and then tell you something.'],
  ['h12', 'hard', 'Get them to switch seats or spots with you.'],
  ['h13', 'hard', 'Get them to take a selfie with you.'],
  ['h14', 'hard', 'Get them to tell you about their first job.'],
  ['h15', 'hard', 'Get them to guess your age (out loud).'],
  ['h16', 'hard', 'Get them to say the name of their first crush.'],
  ['h17', 'hard', 'Get them to do a dance move with you, any move, for at least five seconds.'],
  ['h18', 'hard', 'Get them to tell you their go-to karaoke song.'],
  ['h19', 'hard', 'Get them to pick a card from a hand you hold out.'],
  ['h20', 'hard', 'Get them to bring you something from another room.'],
  ['h21', 'hard', 'Get them to argue that one dessert is better than another.'],
  ['h22', 'hard', 'Get them to say who the best rapper of all time is.'],
  ['h23', 'hard', 'Get them to pose for a picture with their hands on their hips.'],
  ['h24', 'hard', 'Get them to say "who taught you that?"'],
  ['h25', 'hard', 'Get them to tell you where they were born.'],
  ['h26', 'hard', 'Get them to do a little shoulder shimmy.'],
  ['h27', 'hard', 'Get them to say "let me tell you something."'],
  ['h28', 'hard', 'Get them to whisper something to you.'],
  // ---- complex: a whole production ----
  ['c1', 'complex', 'Get them to teach you a dance move, step by step.'],
  ['c2', 'complex', 'Get them to tell a full story about their first car.'],
  ['c3', 'complex', 'Get them to argue (seriously) whether a hot dog is a sandwich.'],
  ['c4', 'complex', 'Get them to rank their top three cookout foods, in order.'],
  ['c5', 'complex', 'Get them to do an impression of somebody in the family.'],
  ['c6', 'complex', 'Get them to sing "Happy Birthday" to somebody whose birthday it isn\'t.'],
  ['c7', 'complex', 'Get them to recreate a famous photo pose with you.'],
  ['c8', 'complex', 'Get them to give a toast to the room (or to a small group).'],
  ['c9', 'complex', 'Get them to make up a nickname for you, and use it.'],
  ['c10', 'complex', 'Get them to explain how to play Bid Whist like you\'ve never heard of it.'],
  ['c11', 'complex', 'Get them to take a group selfie with at least four people in it.'],
  ['c12', 'complex', 'Get them to say all three: "no cap," "bet" and "periodt."'],
  ['c13', 'complex', 'Get them to start a Soul Train line, or join one you started.'],
  ['c14', 'complex', 'Get them to lead a group in a clap, a chant or a call-and-response.'],
  ['c15', 'complex', 'Get them to tell you their full name, middle name included, and what it means.'],
  ['c16', 'complex', 'Get them to give you advice on something, as if you asked for real.'],
  ['c17', 'complex', 'Get them to do their best church usher hand signal.'],
  ['c18', 'complex', 'Get them to pick the next song (and say why).'],
  ['c19', 'complex', 'Get them to tell you the best thing they ever cooked, and how.'],
  ['c20', 'complex', 'Get them to introduce you to somebody you "don\'t know."'],
  ['c21', 'complex', 'Get them to imitate their mama or grandma calling them in from outside.'],
  ['c22', 'complex', 'Get them to play rock, paper, scissors with you, best of three.'],
  ['c23', 'complex', 'Get them to sing the chorus of any 80s song with you.'],
  ['c24', 'complex', 'Get them to tell you their dream vacation, down to the hotel.'],
  ['c25', 'complex', 'Get them to agree to a fake bet with you, and shake on it.'],
].map(([id, tier, t]) => ({ id, tier, t }));
export const taskById = (id) => SU_TASKS.find((x) => x.id === id);
export const SU_MIX = [['mix', '🎲 Mix it up'], ['hard', '🟠 Hard and up'], ['complex', '🔴 Complex only']];
export const SU_MIN = 3;
const CONFIRM_MS = 4 * 60000;

const rid = () => Math.random().toString(36).slice(2, 9);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// who's working on whom is scrambled in the shared state, like the killers
export const ob = (pid) => btoa(unescape(encodeURIComponent('s' + String(pid).split('').reverse().join('')))).replace(/=+$/, '');
export const unob = (k) => { try { return decodeURIComponent(escape(atob(k))).slice(1).split('').reverse().join(''); } catch (e) { return ''; } };
const toA = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);

export function newSU() { return { phase: 'off', opt: { mix: 'mix', swaps: 2, calls: 2 }, a: {}, conf: {}, log: [], calls: {}, done: [], startedAt: 0 }; }
export function normalizeSU(s) {
  const u = (s.su = s.su || newSU());
  for (const k of ['a', 'conf', 'calls']) u[k] = u[k] || {};
  u.opt = { ...newSU().opt, ...(u.opt || {}) };
  u.log = toA(u.log); u.done = toA(u.done);
  for (const a of Object.values(u.a)) { a.used = toA(a.used); }
  return u;
}
const players = (s) => Object.keys(s.players || {});
const rec = (u, pid) => u.a[ob(pid)];
export const myRec = (s, pid) => (s.su && s.su.a ? s.su.a[ob(pid)] : null);
export const callsLeft = (s, pid) => ((s.su || {}).opt || {}).calls - (((s.su || {}).calls || {})[pid] || 0);
const pool = (u) => SU_TASKS.filter((x) => u.opt.mix === 'mix' || (u.opt.mix === 'hard' ? x.tier !== 'tricky' : x.tier === 'complex'));

// hand somebody a fresh mark and task, spreading marks around so nobody gets ganged up on
function assign(s, pid, avoid) {
  const u = s.su, r = rec(u, pid) || { swaps: u.opt.swaps, used: [], score: 0, sets: 0 };
  const load = {};
  for (const [k, x] of Object.entries(u.a)) if (unob(k) !== pid && x.t) load[x.t] = (load[x.t] || 0) + 1;
  const cand = players(s).filter((p) => p !== pid && p !== avoid);
  if (!cand.length) return;
  const min = Math.min(...cand.map((p) => load[p] || 0));
  const t = pick(cand.filter((p) => (load[p] || 0) === min));
  const used = new Set([...(r.used || []), ...u.done.filter((d) => d.t === t).map((d) => d.task)]);
  const tasks = pool(u).filter((x) => !used.has(x.id));
  const task = (tasks.length ? pick(tasks) : pick(pool(u))).id;
  r.t = t; r.task = task; r.since = Date.now(); r.used = [...(r.used || []), task].slice(-40);
  u.a[ob(pid)] = r;
}

export function suHost(B, c) {
  const s = B.s, u = normalizeSU(s);
  switch (c.op) {
    case 'opt': { const o = c.opt || {}; if (SU_MIX.some((x) => x[0] === o.mix)) u.opt.mix = o.mix; if ([0, 1, 2, 3, 5].includes(+o.swaps)) u.opt.swaps = +o.swaps; if ([0, 1, 2, 3].includes(+o.calls)) u.opt.calls = +o.calls; break; }
    case 'start': {
      if (players(s).length < SU_MIN) { B.feed(`🎭 The Setup needs at least ${SU_MIN} people.`); break; }
      const opt = u.opt;
      s.su = { ...newSU(), opt, phase: 'live', startedAt: Date.now() };
      s.secrets = {}; // Undercover Cousin takes a break while The Setup runs
      for (const p of players(s)) assign(s, p);
      s.su.log = [{ t: '🎭 The Setup is on! Everybody has a secret mark. Get them to do it without them knowing.', at: Date.now() }];
      B.feed('🎭 The Setup is on! Check your phone for your secret mark.');
      B.notify('🎭 The Setup is on!', 'You have a secret mark. Open the app to see who, and what to get them to do.');
      break;
    }
    case 'auto': u.auto = true; break; // started from the front door: kicks off once 3 people are in
    case 'end': finish(B); break;
    case 'off': s.su = { ...newSU(), opt: u.opt }; break;
  }
}

export function suInput(B, pid, msg) {
  const s = B.s, u = normalizeSU(s);
  if (u.phase !== 'live' || !s.players[pid]) return;
  const r = rec(u, pid);
  switch (msg.type) {
    case 'suDid': { // "they did it!": ask the mark to confirm
      if (!r || !r.t || Object.values(u.conf).some((c) => c.h === ob(pid))) return;
      const id = rid();
      u.conf[id] = { h: ob(pid), to: r.t, task: r.task, at: Date.now() };
      B.notify('🎭 Did you just get set up?', `${B.name(pid)} says you did something on their list. Open the app to confirm.`, [r.t]);
      break;
    }
    case 'suConfirm': { // the mark answers
      const c = u.conf[msg.id]; if (!c || c.to !== pid) return;
      delete u.conf[msg.id];
      const hp = unob(c.h), hr = u.a[c.h]; if (!hr || !s.players[hp]) return;
      if (!msg.yes) { hr.note = { t: `${B.name(pid)} says they didn't do it. Keep working on it.`, at: Date.now() }; return; }
      const task = taskById(c.task) || { tier: 'tricky', t: 'something' }, T = TIERS[task.tier];
      hr.score = (hr.score || 0) + T.pts; hr.sets = (hr.sets || 0) + 1;
      B.award(hp, T.pts, 'setup', `🎭 set up ${B.name(pid)}`);
      B.award(pid, 5, null, '🎭 good sport');
      u.done = [...u.done, { h: hp, t: pid, task: c.task, at: Date.now() }].slice(-200);
      u.log = [{ t: `🎭 ${B.name(hp)} got ${B.name(pid)} to ${task.t.replace(/^Get them to /, '').replace(/\.$/, '')}! ${T.e} +${T.pts}`, at: Date.now() }, ...u.log].slice(0, 30);
      B.feed(`🎭 ${B.name(hp)} set up ${B.name(pid)}! +${T.pts}`);
      hr.note = { t: `🎉 You got ${B.name(pid)}! +${T.pts}. Here's your next mark.`, at: Date.now(), ok: true };
      assign(s, hp, pid);
      break;
    }
    case 'suSwap': { // new task, same mark (or a new mark when asked)
      if (!r || (r.swaps || 0) < 1 || Object.values(u.conf).some((c) => c.h === ob(pid))) return;
      r.swaps -= 1;
      if (msg.mark) assign(s, pid, r.t);
      else { const used = new Set(r.used || []); const tasks = pool(u).filter((x) => !used.has(x.id) && x.id !== r.task); const t = tasks.length ? pick(tasks) : pick(pool(u)); r.task = t.id; r.used = [...(r.used || []), t.id].slice(-40); r.since = Date.now(); }
      r.note = null;
      break;
    }
    case 'suCall': { // a mark calls out who they think is working on them
      if (callsLeft(s, pid) < 1 || !s.players[msg.who] || msg.who === pid) return;
      u.calls[pid] = (u.calls[pid] || 0) + 1;
      const hr = rec(u, msg.who), right = hr && hr.t === pid;
      if (right) {
        const task = taskById(hr.task) || { t: '' };
        B.award(pid, 15, null, '🕵🏾 caught a setup');
        hr.note = { t: `😬 ${B.name(pid)} saw right through you. New mark coming up.`, at: Date.now() };
        u.log = [{ t: `🕵🏾 ${B.name(pid)} caught ${B.name(msg.who)} trying to set them up!`, at: Date.now() }, ...u.log].slice(0, 30);
        B.feed(`🕵🏾 ${B.name(pid)} busted ${B.name(msg.who)}'s setup! +15`);
        u.lastCall = { by: pid, who: msg.who, ok: true, task: task.t, at: Date.now() };
        for (const [id, c] of Object.entries(u.conf)) if (c.h === ob(msg.who)) delete u.conf[id];
        assign(s, msg.who, pid);
      } else u.lastCall = { by: pid, who: msg.who, ok: false, at: Date.now() };
      break;
    }
  }
}

export function suTick(B) {
  const s = B.s, u = normalizeSU(s);
  if (u.auto && u.phase === 'off' && players(s).length >= SU_MIN) { suHost(B, { op: 'start' }); return true; }
  if (u.phase !== 'live') return false;
  let ch = false;
  // somebody new walked in: give them a mark
  for (const p of players(s)) if (!rec(u, p) || !rec(u, p).t || !s.players[rec(u, p).t]) { if (players(s).length >= 2) { assign(s, p); ch = true; } }
  for (const [id, c] of Object.entries(u.conf)) if (Date.now() - c.at > CONFIRM_MS || !s.players[c.to]) { delete u.conf[id]; ch = true; }
  return ch;
}

function finish(B) {
  const s = B.s, u = s.su; if (u.phase !== 'live') return;
  u.phase = 'over'; u.endedAt = Date.now();
  u.board = players(s).map((p) => ({ pid: p, sets: (rec(u, p) || {}).sets || 0, score: (rec(u, p) || {}).score || 0 })).sort((a, b) => b.score - a.score);
  u.conf = {};
  B.feed(`🎭 The Setup is over! ${u.board[0] && u.board[0].score ? `${B.name(u.board[0].pid)} was the smoothest operator.` : ''}`);
}

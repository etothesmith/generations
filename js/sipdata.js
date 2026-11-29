// ============================================================
// GROWN FOLKS SIP MODE: shared text (safe for TV, phones and table games)
// Optional, 21+ only. Water and soda always count. Nobody has to drink.
// ============================================================
export const SIP_RESPONSIBLE = [
  '21+ only. Nobody has to drink: water, soda and mocktails ALWAYS count.',
  'Know your limit. The game cuts you over to water after your limit.',
  'Eat something. Drink water between rounds.',
  'Never drink and drive. Plan your ride home before you start.',
];
export const SIP_SHORT = '🥃 Grown Folks Mode · 21+ · Drink responsibly · Water counts · Never drink & drive';

export const SIP_WORD = { sip: ['take a sip', 'sip', 'Sip'], shot: ['take a shot', 'shot', 'Shot'] };

// "Sip If…" cards: honor system, everybody checks themselves
export const SIP_IF = [
  "you've ever left the cookout with a plate you didn't bring a dish for",
  "you've ever said 'I'm five minutes away' while still in the shower",
  "you've ever been put on dish duty at a family function",
  "you know ALL the words to the Cupid Shuffle",
  "you've ever pretended to be asleep so you didn't have to carry groceries",
  "you've been to a family reunion with matching T-shirts",
  "you've ever been told 'we got food at home'",
  "you've ever hidden the good Tupperware",
  "you have a 'church voice' AND a 'phone voice'",
  "you've ever been called by every sibling's name before your own",
  "you still sleep with a bonnet or durag",
  "you've ever been the DJ at a cookout and got fired",
  "you've ever tried a TikTok dance at a wedding",
  "you've ever said 'I'm grown' and then called your mama for help",
  "your plate has ever been fixed for you by an auntie",
  "you've ever made spaghetti for a cookout",
  "you've ever been late to church because of your hair",
  "you've ever lost a game of Spades and blamed your partner",
  "you've ever reneged on purpose 👀",
  "you've ever said 'I don't eat everybody's potato salad'",
  "you've ever had to go get your own switch",
  "you've ever turned the porch light on and it meant COME HOME",
  "you've ever Electric Slid at a funeral repast",
  "you've ever been asked 'who's your people?'",
  "you've ever bought a lottery ticket because of a dream",
  "you own at least one Sunday hat",
  "you've ever cleaned the house before the cleaning lady came",
  "you've ever called a grown man 'Lil' anything",
];
export const SIP_ACTIONS = [
  { t: 'Toast time! 🥂', d: 'Everybody raise a glass to the oldest person in the room, then sip.' },
  { t: 'Make a toast', d: 'The youngest grown person here makes a 10-second toast. Then everybody sips.' },
  { t: 'Waterfall… of WATER 💧', d: 'Everybody takes a big drink of water. Hydration break!' },
  { t: 'Sing it or sip it 🎤', d: 'The team in last place sings any Motown chorus together, or each takes a sip.' },
  { t: 'Two-step check 🕺🏾', d: 'Everybody stand up and do 10 seconds of the Wobble. Anyone who stays seated sips.' },
  { t: 'Name that drink 🍹', d: "Go around the room: everybody names a drink. First person to freeze or repeat one sips." },
  { t: 'Compliment round 💛', d: 'Give the person to your left a real compliment. No compliment = sip.' },
  { t: 'Snack break 🍗', d: "Everybody grab a bite of food. Grown folks eat while they drink!" },
  { t: 'Rule maker 👑', d: 'The team in first place makes up a silly rule for the next 3 questions. Break it = sip.' },
  { t: 'Story time 📖', d: "Last place team: tell your best 'Big Mama caught me' story, or sip." },
];

export const SIP_LINES = {
  wrong: ['That one cost you!', 'Wrong answer tax 💸', "That's a sip, baby"],
  dd: ['Daily Double gone WRONG 😬'],
  minority: ['Y\'all went against the family 👀'],
  survey: ['They stole it from under you!'],
  final: ['The Final Wager got you'],
  lose: ["Loser's sip! Better luck next time"],
  set: ['Y\'all got SET! Drink up 📉'],
  nilfail: ['Nil gone wrong!'],
  boston: ['They ran a BOSTON on you 🏃🏾‍♂️💨'],
  domino: ['They dominoed on you!'],
  knock: ['Knock knock… who\'s sipping? You.'],
  blocked: ['Blocked and loaded'],
};

// a "drink card" description for one call
export function sipText(kind, n = 1) {
  const [verb, noun] = SIP_WORD[kind] || SIP_WORD.sip;
  if (kind === 'shot') return verb; // never doubles on shots
  return n > 1 ? `take ${n} sips` : verb;
}

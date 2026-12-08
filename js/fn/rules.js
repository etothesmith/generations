// THE FUNCTION: 🏠 House Rules. One place for the host to set how the whole event plays.
//   spice   'family' | 'grown'  → which decks the games draw from (Unpopular Opinion today)
//   filter  true | false        → bleeps cuss words in anything guests type (names, drops, captions, stories)
//   slow    true | false        → extra time on every timer, so elders and little ones aren't rushed
// Removing a player is in here too: they drop off every screen and can't rejoin this event.

export const RULES0 = { spice: 'family', filter: true, slow: false };
export const rulesOf = (s) => ({ ...RULES0, ...((s && s.rules) || {}) });
export const slowX = (s) => (rulesOf(s).slow ? 1.6 : 1);

// Short on purpose: the words most likely to show up at a family function. Matches whole words,
// common spellings and stretched-out letters ("shiiit"). Masked as f***, so it still reads as a bleep.
const BAD = ['fuck', 'fucking', 'fucker', 'motherfucker', 'shit', 'bullshit', 'bitch', 'bitches', 'ass', 'asshole', 'dumbass', 'jackass', 'damn', 'goddamn', 'bastard', 'dick', 'pussy', 'cock', 'cunt', 'whore', 'slut', 'hoe', 'hoes', 'nigga', 'nigger', 'piss', 'wtf', 'stfu', 'mf'];
const pat = new RegExp(`\\b(${BAD.map((w) => w.split('').map((c) => `${c.replace(/[^a-z]/g, '')}+`).join('[\\W_]*')).join('|')})\\b`, 'gi');
export function bleep(text) {
  return String(text || '').replace(pat, (w) => w[0] + '*'.repeat(Math.max(2, w.replace(/[\W_]/g, '').length - 1)));
}
export const tidy = (s, text) => (rulesOf(s).filter ? bleep(text) : String(text || ''));

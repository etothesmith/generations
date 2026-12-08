// 🔥 UNPOPULAR OPINION: the shared opinion bank and scoring rules.
// Used by Game Night (a party round) and The Function (its own game + a Party Room moment).
//
// How a round plays: an opinion hits the screen. Everybody secretly votes Agree or Disagree,
// AND guesses how much of the room will agree (Nobody / A few / About half / Most / Everybody).
// The reveal shows the real split. Guess the right bucket and you score. Anybody stuck in a tiny
// minority is "on an island". Opinions guests submitted show who dropped them at the end.
//
// g: 1 = "grown folks" spice (left out unless the host turns it on).

export const UO_CATS = {
  food: '🍗 Food', cookout: '🔥 Cookout & Holidays', music: '🎶 Music', family: '🏠 Family & Home',
  church: '⛪ Church', screen: '📺 TV & Movies', sports: '🏀 Sports', life: '💸 Life & Money', grown: '🌶️ Grown Folks',
};

export const OPINIONS = [
  // food
  { c: 'food', t: 'Sweet potato pie is better than pumpkin pie AND it isn\'t close.' },
  { c: 'food', t: 'Grits should be eaten with sugar, not salt.' },
  { c: 'food', t: 'Collard greens are overrated.' },
  { c: 'food', t: 'Chitlins should be retired from the holiday table.' },
  { c: 'food', t: 'Boxed mac and cheese is better than baked.' },
  { c: 'food', t: 'Fried chicken is better the next day, cold, out the fridge.' },
  { c: 'food', t: 'Hot sauce does NOT go on everything.' },
  { c: 'food', t: 'Ketchup on eggs is completely fine.' },
  { c: 'food', t: 'Pineapple belongs on pizza.' },
  { c: 'food', t: 'Cornbread should be sweet.' },
  { c: 'food', t: 'Jiffy cornbread mix is just as good as homemade.' },
  { c: 'food', t: 'Fish on Friday is a tradition we can let go of.' },
  { c: 'food', t: 'Oxtails got too expensive to be worth it.' },
  { c: 'food', t: 'Banana pudding is better without the Nilla wafers.' },
  { c: 'food', t: 'Red Kool-Aid is not a flavor. It\'s a color.' },
  { c: 'food', t: 'Sweet tea is too sweet. Half and half is the move.' },
  { c: 'food', t: 'Popeyes is better than Church\'s, Bojangles AND KFC.' },
  { c: 'food', t: 'Wings should be eaten flats only. Drums are a waste.' },
  { c: 'food', t: 'Lemon pepper wet is overrated.' },
  { c: 'food', t: 'Spaghetti with sugar in the sauce is a crime.' },
  { c: 'food', t: 'Hot dogs are a sandwich.' },
  { c: 'food', t: 'Cereal is a soup.' },
  { c: 'food', t: 'Breakfast for dinner beats regular dinner.' },
  { c: 'food', t: 'Shrimp and grits is just fancy breakfast. Calm down.' },
  { c: 'food', t: 'Ramen noodles are a real meal if you add an egg.' },
  { c: 'food', t: 'Fruitcake is actually good.' },
  { c: 'food', t: 'Candied yams don\'t need marshmallows on top.' },
  { c: 'food', t: 'Well-done steak is perfectly fine.' },
  { c: 'food', t: 'Chick-fil-A sauce is overrated.' },
  { c: 'food', t: 'Chicken is better than steak, every time.' },
  { c: 'food', t: 'Leftover spaghetti is better than fresh spaghetti.' },
  { c: 'food', t: 'Cooked carrots are better than raw carrots.' },
  { c: 'food', t: 'Rice should always be rinsed. If you don\'t, I don\'t want your rice.' },
  { c: 'food', t: 'Pecan pie is better than sweet potato pie.' },
  // cookout & holidays
  { c: 'cookout', t: 'Not everybody should be allowed to bring potato salad.' },
  { c: 'cookout', t: 'Raisins in potato salad can actually work.' },
  { c: 'cookout', t: 'The Electric Slide should be retired.' },
  { c: 'cookout', t: 'Store-bought dessert at the cookout is disrespectful.' },
  { c: 'cookout', t: 'Hamburgers are better than hot dogs AND ribs at the cookout.' },
  { c: 'cookout', t: 'Thanksgiving food is better than Christmas food.' },
  { c: 'cookout', t: 'Christmas music should not start until December.' },
  { c: 'cookout', t: 'Fake Christmas trees are better than real ones.' },
  { c: 'cookout', t: 'Family reunion T-shirts are corny but necessary.' },
  { c: 'cookout', t: 'Spades is overrated. Bid Whist is the real game.' },
  { c: 'cookout', t: 'Uno is a better family game than Spades.' },
  { c: 'cookout', t: 'Dominoes should be quiet. No slamming.' },
  { c: 'cookout', t: 'Whoever brings the ice is just as important as whoever brings the meat.' },
  { c: 'cookout', t: 'Birthdays after 25 don\'t need a party.' },
  { c: 'cookout', t: 'New Year\'s Eve is the most overrated holiday.' },
  { c: 'cookout', t: 'Black-eyed peas on New Year\'s don\'t actually bring luck.' },
  { c: 'cookout', t: 'Halloween is for kids only. Grown folks need to sit down.' },
  { c: 'cookout', t: 'Gift cards are a great gift, not a lazy one.' },
  { c: 'cookout', t: 'The cookout is better without a DJ. Just put on a playlist.' },
  { c: 'cookout', t: 'Family games should have NO trash talk.' },
  // music
  { c: 'music', t: 'Michael Jackson\'s best album is Off the Wall, not Thriller.' },
  { c: 'music', t: 'Gospel is better than R&B.' },
  { c: 'music', t: 'Line dances have ruined the party.' },
  { c: 'music', t: 'Old school hip-hop is overrated. Today\'s rappers are better.' },
  { c: 'music', t: 'Beyoncé is overrated.' },
  { c: 'music', t: 'Drake has more hits than anybody this century.' },
  { c: 'music', t: 'Prince was better than Michael Jackson.' },
  { c: 'music', t: 'Whitney had a better voice than Aretha.' },
  { c: 'music', t: '"Before I Let Go" is overplayed.' },
  { c: 'music', t: 'Jazz is boring.' },
  { c: 'music', t: 'Country music is actually good.' },
  { c: 'music', t: 'Karaoke is fun even when you can\'t sing.' },
  { c: 'music', t: 'Live albums are better than studio albums.' },
  { c: 'music', t: 'Nobody needs to hear a remix of a classic.' },
  { c: 'music', t: 'Slow jams are better than party music.' },
  { c: 'music', t: 'Auto-Tune made music better.' },
  { c: 'music', t: 'Choir rehearsal is more fun than the actual Sunday service.' },
  // family & home
  { c: 'family', t: 'Kids should be paid for chores.' },
  { c: 'family', t: 'Kids should NOT be at grown folks\' parties.' },
  { c: 'family', t: 'Taking your shoes off in the house should be optional.' },
  { c: 'family', t: 'The youngest child is always the favorite.' },
  { c: 'family', t: 'The oldest child had it the hardest.' },
  { c: 'family', t: 'Middle children are the most fun.' },
  { c: 'family', t: 'Plastic on the couch was a good idea.' },
  { c: 'family', t: 'The good dishes should actually get used.' },
  { c: 'family', t: 'The "bowl of bags" under the sink is completely necessary.' },
  { c: 'family', t: 'Butter-cookie tins are for cookies, not sewing supplies.' },
  { c: 'family', t: 'Making your bed every day is a waste of time.' },
  { c: 'family', t: 'Dogs are better than cats AND kids.' },
  { c: 'family', t: 'Pets should be allowed to sleep in the bed.' },
  { c: 'family', t: 'Cleaning on Saturday morning to old school music is the best part of the weekend.' },
  { c: 'family', t: 'Home-cooked meals are overrated. Takeout is fine.' },
  { c: 'family', t: 'Grandparents spoil kids too much.' },
  { c: 'family', t: 'Family group chats should have rules.' },
  { c: 'family', t: 'Every family needs a "Do Not Lend Money To" list.' },
  { c: 'family', t: 'You should answer the phone, not text back "what\'s up."' },
  { c: 'family', t: 'Voicemail should be illegal.' },
  { c: 'family', t: 'Naps are better than going out.' },
  { c: 'family', t: 'The thermostat belongs to whoever pays the light bill. Period.' },
  // church
  { c: 'church', t: 'Church should be under 2 hours. Max.' },
  { c: 'church', t: 'Church clothes are better than everyday clothes.' },
  { c: 'church', t: 'Night service is better than morning service.' },
  { c: 'church', t: 'Kids should be allowed to sit in big church.' },
  { c: 'church', t: 'Watching church online counts.' },
  { c: 'church', t: 'Church hats should make a comeback.' },
  { c: 'church', t: 'The announcements should be emailed, not read out loud.' },
  { c: 'church', t: 'Church potluck food is better than restaurant food.' },
  // TV & movies
  { c: 'screen', t: 'The Fresh Prince was better than The Cosby Show.' },
  { c: 'screen', t: 'Martin was funnier than Living Single.' },
  { c: 'screen', t: 'Coming to America 2 was better than the first one.' },
  { c: 'screen', t: 'Friday After Next was the best Friday movie.' },
  { c: 'screen', t: 'Tyler Perry movies are actually good.' },
  { c: 'screen', t: 'Reality TV is better than scripted TV.' },
  { c: 'screen', t: 'Movies are better at home than at the theater.' },
  { c: 'screen', t: 'Sequels are usually better than the original.' },
  { c: 'screen', t: 'Black Panther is overrated.' },
  { c: 'screen', t: 'Cartoons were better in the 90s than now.' },
  { c: 'screen', t: 'Reading the book is overrated. Just watch the movie.' },
  { c: 'screen', t: 'Spoilers don\'t ruin anything.' },
  { c: 'screen', t: 'Binge-watching ruins good shows. Weekly episodes are better.' },
  { c: 'screen', t: 'A Different World is the best Black sitcom ever.' },
  { c: 'screen', t: 'Kids\' shows today are better than the ones we grew up on.' },
  // sports
  { c: 'sports', t: 'LeBron is better than Jordan.' },
  { c: 'sports', t: 'College football is better than the NFL.' },
  { c: 'sports', t: 'Baseball is boring.' },
  { c: 'sports', t: 'HBCU homecoming is better than the Super Bowl.' },
  { c: 'sports', t: 'The halftime show is the best part of the Super Bowl.' },
  { c: 'sports', t: 'Bowling is a real sport.' },
  { c: 'sports', t: 'Participation trophies are a good thing.' },
  { c: 'sports', t: 'Watching sports is better than playing them.' },
  { c: 'sports', t: 'The WNBA is more fun to watch than the NBA.' },
  { c: 'sports', t: 'Golf is fun to watch.' },
  { c: 'sports', t: 'Kids should be allowed to quit a team mid-season.' },
  { c: 'sports', t: 'The band is the best part of an HBCU football game.' },
  // life & money
  { c: 'life', t: 'Being early is just as rude as being late.' },
  { c: 'life', t: '"CP time" is a real thing and it\'s fine.' },
  { c: 'life', t: 'Tipping should be optional.' },
  { c: 'life', t: 'Paying for checked bags is worth it.' },
  { c: 'life', t: 'Working from home is better than going to the office.' },
  { c: 'life', t: 'A 4-day work week should be the law.' },
  { c: 'life', t: 'Renting is smarter than buying a house.' },
  { c: 'life', t: 'Leasing a car is better than buying one.' },
  { c: 'life', t: 'Cash is better than cards.' },
  { c: 'life', t: 'Window seat is better than aisle seat.' },
  { c: 'life', t: 'Driving is better than flying.' },
  { c: 'life', t: 'Mornings are the best part of the day.' },
  { c: 'life', t: 'Summer is overrated. Fall is the best season.' },
  { c: 'life', t: 'Group projects should be banned in school.' },
  { c: 'life', t: 'Handwritten thank-you notes are outdated.' },
  { c: 'life', t: 'Cursive should still be taught in school.' },
  { c: 'life', t: 'Social media did more good than harm.' },
  { c: 'life', t: 'Read receipts should be on.' },
  { c: 'life', t: 'Texting is better than calling.' },
  { c: 'life', t: 'Sneakers are fine at a wedding.' },
  { c: 'life', t: 'Socks with sandals are a valid look.' },
  { c: 'life', t: 'It\'s fine to wear white after Labor Day.' },
  { c: 'life', t: 'The "car note" is the most important bill.' },
  { c: 'life', t: 'Self-checkout is better than a cashier.' },
  // grown folks (host turns these on)
  { c: 'grown', g: 1, t: 'You shouldn\'t lend money to family. Just give it, or don\'t.' },
  { c: 'grown', g: 1, t: 'Splitting the bill on a first date is fine.' },
  { c: 'grown', g: 1, t: 'Couples should have separate bank accounts.' },
  { c: 'grown', g: 1, t: 'Couples should sleep in separate beds if one of them snores.' },
  { c: 'grown', g: 1, t: 'You should get married before you move in together.' },
  { c: 'grown', g: 1, t: 'It\'s OK to go through your partner\'s phone.' },
  { c: 'grown', g: 1, t: 'Staying friends with your ex is fine.' },
  { c: 'grown', g: 1, t: 'A destination wedding is selfish.' },
  { c: 'grown', g: 1, t: 'Cash bars at weddings are tacky.' },
  { c: 'grown', g: 1, t: 'Grown kids should pay rent if they live at home.' },
  { c: 'grown', g: 1, t: 'Your in-laws should never have a key to your house.' },
  { c: 'grown', g: 1, t: 'Baby showers should be for women only.' },
  { c: 'grown', g: 1, t: 'Gender reveal parties should stop.' },
  { c: 'grown', g: 1, t: 'Kids shouldn\'t have phones until high school.' },
  { c: 'grown', g: 1, t: 'Spanking is never OK.' },
  { c: 'grown', g: 1, t: 'Funerals should be a party, not sad.' },
  { c: 'grown', g: 1, t: 'Matching pajamas for the whole family is cute, not corny.' },
  { c: 'grown', g: 1, t: 'You can have a best friend of the opposite sex when you\'re married.' },
];

// The guess: how much of the room agrees?
export const UO_BUCKETS = [
  { e: '🙅🏾', t: 'Nobody', lo: 0, hi: 10 },
  { e: '🤏🏾', t: 'A few', lo: 11, hi: 35 },
  { e: '⚖️', t: 'About half', lo: 36, hi: 64 },
  { e: '👍🏾', t: 'Most', lo: 65, hi: 89 },
  { e: '💯', t: 'Everybody', lo: 90, hi: 100 },
];
export const bucketOf = (pct) => Math.max(0, UO_BUCKETS.findIndex((b) => pct >= b.lo && pct <= b.hi));
export const UO_ISLAND = 25; // 25% or less on your side = you're on an island
export const UO_HOT = 35; // a submitted opinion that 35% or less agree with is Certified Unpopular

/** Tally a round. votes = { pid: { a: 1 | 0, g: bucketIndex } } */
export function tallyUO(votes) {
  const list = Object.entries(votes || {}).filter(([, v]) => v && (v.a === 1 || v.a === 0));
  const total = list.length, agree = list.filter(([, v]) => v.a === 1).length;
  const pct = total ? Math.round((agree / total) * 100) : 0;
  const b = bucketOf(pct);
  const right = list.filter(([, v]) => +v.g === b).map(([p]) => p);
  const minority = agree * 2 < total ? 1 : agree * 2 > total ? 0 : -1;
  const sidePct = minority === 1 ? pct : 100 - pct;
  const island = total >= 3 && minority !== -1 && sidePct <= UO_ISLAND ? list.filter(([, v]) => v.a === minority).map(([p]) => p) : [];
  return { total, agree, pct, b, right, island, islandSide: minority === 1 ? 'agree' : 'disagree' };
}

/** A filtered, shuffled list of bank indexes. */
export function bankFor({ spice = 'family', cats = [] } = {}) {
  const out = [];
  OPINIONS.forEach((o, i) => { if (o.g && spice !== 'grown') return; if (cats.length && !cats.includes(o.c)) return; out.push(i); });
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export const cleanOpinion = (t) => String(t || '').replace(/\s+/g, ' ').trim().replace(/^unpopular opinion[:,]?\s*/i, '').slice(0, 140);

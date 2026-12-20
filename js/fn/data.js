// THE FUNCTION: everything the Party Room and The Weekend talk about. No logic in here.

export const MODES = {
  night: { id: 'night', title: 'Game Night', emoji: '🎮', blurb: 'One evening, everybody playing. The GENERATIONS game show and the card tables.', color: '#FF6B35' },
  party: { id: 'party', title: 'Party Room', emoji: '🎉', blurb: 'Hosting a gathering? Check-in at the door, missions all night, photo wall, pop-up games and awards.', color: '#FF3D8B' },
  weekend: { id: 'weekend', title: 'The Weekend', emoji: '🏕️', blurb: 'Friday to Sunday from one app: schedule, rooms and meals, a Family Cup, brackets, Story Booth and a yearbook.', color: '#2FA8FF' },
  opinion: { id: 'opinion', title: 'Unpopular Opinion', emoji: '🔥', blurb: 'Say it with your chest. Agree or disagree, guess how the room splits, and find out who dropped which take.', color: '#E8590C' },
  killer: { id: 'killer', title: 'Who Did It?', emoji: '🔪', blurb: 'A secret killer is loose at the party. Find them before they get everybody.', color: '#B3203A' },
};

// Photo missions: proved with a picture the room approves with a thumbs-up.
// Chat missions: a short typed answer. Move missions: just do it, the room approves.
export const MISSIONS = [
  { id: 'p-3gen', kind: 'photo', t: 'Three generations, one photo', d: 'Get somebody from 3 different generations in one picture.', pts: 30 },
  { id: 'p-wobble', kind: 'photo', t: 'Line dance proof', d: 'A photo of at least 4 people mid-Wobble, Cupid Shuffle or Electric Slide.', pts: 25 },
  { id: 'p-plate', kind: 'photo', t: 'Plate of the night', d: 'The best-looking plate in the building. Somebody else\'s counts.', pts: 15 },
  { id: 'p-twins', kind: 'photo', t: 'Twinning', d: 'Two people wearing the same color. Bonus if they didn\'t plan it.', pts: 15 },
  { id: 'p-elder', kind: 'photo', t: 'Selfie with the eldest', d: 'Take a selfie with the oldest person here.', pts: 20 },
  { id: 'p-baby', kind: 'photo', t: 'Youngest guest', d: 'A photo with the youngest person here (ask a grown-up first).', pts: 15 },
  { id: 'p-cook', kind: 'photo', t: 'Behind the grill', d: 'Catch whoever is cooking in action.', pts: 15 },
  { id: 'p-recreate', kind: 'photo', t: 'Recreate an old photo', d: 'Find an old family picture and recreate it. Two photos in one is fine.', pts: 40 },
  { id: 'p-group', kind: 'photo', t: 'Squad up', d: 'A group photo with 8 or more people.', pts: 25 },
  { id: 'p-shoes', kind: 'photo', t: 'Freshest kicks', d: 'The cleanest pair of shoes in the room.', pts: 10 },
  { id: 'p-hat', kind: 'photo', t: 'Church hat energy', d: 'The best hat, cap or headwrap in the building.', pts: 10 },
  { id: 'p-dance', kind: 'photo', t: 'Dance floor moment', d: 'Somebody over 60 showing everybody how it\'s done.', pts: 25 },
  { id: 'p-laugh', kind: 'photo', t: 'Caught laughing', d: 'A candid photo of somebody laughing hard.', pts: 15 },
  { id: 'p-cards', kind: 'photo', t: 'Card table drama', d: 'A photo of a spades or bid whist table mid-argument.', pts: 15 },
  { id: 'p-dessert', kind: 'photo', t: 'Dessert table', d: 'The dessert table before it gets wiped out.', pts: 10 },
  { id: 'p-pose', kind: 'photo', t: 'Album cover', d: 'Pose 3 people like a classic R&B album cover.', pts: 30 },
  { id: 'c-song', kind: 'chat', t: 'Their first concert', d: 'Ask someone from another generation what their first concert was. Type their name and the answer.', pts: 15 },
  { id: 'c-advice', kind: 'chat', t: 'Best advice', d: 'Ask an elder for the best advice they ever got. Type it here.', pts: 20 },
  { id: 'c-first-job', kind: 'chat', t: 'First job', d: 'Find out someone\'s very first job and how much it paid.', pts: 15 },
  { id: 'c-meet', kind: 'chat', t: 'How they met', d: 'Ask a couple how they met. Give us the short version.', pts: 20 },
  { id: 'c-recipe', kind: 'chat', t: 'Secret ingredient', d: 'Get ONE ingredient from somebody\'s famous recipe.', pts: 25 },
  { id: 'c-slang', kind: 'chat', t: 'Slang swap', d: 'Teach an elder one new slang word and learn one old one. Type both.', pts: 20 },
  { id: 'c-new', kind: 'chat', t: 'New face', d: 'Talk to someone you just met tonight. What do you have in common?', pts: 15 },
  { id: 'c-car', kind: 'chat', t: 'First ride', d: 'Ask somebody about their first car. Make, model, color.', pts: 10 },
  { id: 'm-toast', kind: 'move', t: 'Give a toast', d: 'Give a 30-second toast to the host or the family. The room approves.', pts: 30 },
  { id: 'm-dance', kind: 'move', t: 'Start a line dance', d: 'Get a line dance going with at least 5 people.', pts: 30 },
  { id: 'm-help', kind: 'move', t: 'Helping hands', d: 'Help clean up, refill drinks or fix an elder a plate.', pts: 20 },
  { id: 'm-sing', kind: 'move', t: 'Sing a chorus', d: 'Sing the chorus of a classic out loud. Somebody has to sing with you.', pts: 25 },
];

// Undercover Cousin: secret missions. "{t}" is your target.
export const SECRETS = [
  'Get {t} to say "back in my day"',
  'Get {t} to fix you a plate without asking',
  'Get {t} to tell you about their first car',
  'Get {t} to show you a dance move',
  'Get {t} to say your full government name',
  'Get {t} to hum or sing a song with you',
  'Get {t} to give you a high five',
  'Get {t} to say "Lord have mercy"',
  'Get {t} to show you a picture on their phone',
  'Get {t} to tell you a joke',
  'Get {t} to say the word "cookout"',
  'Get {t} to hand you something without asking for it',
  'Get {t} to take a selfie with you',
  'Get {t} to name their favorite R&B group',
  'Get {t} to agree to a card game rematch',
  'Get {t} to say "I\'m grown"',
  'Get {t} to compliment your outfit',
  'Get {t} to tell you who their favorite cousin is',
  'Get {t} to do the Wobble with you',
  'Get {t} to ask you "who\'s your mama?"',
  'Get {t} to say "baby" in a sentence',
  'Get {t} to share their best dessert opinion',
  'Get {t} to laugh out loud',
  'Get {t} to tell you what they did this weekend',
  'Get {t} to say "that\'s my song"',
  'Get {t} to guess your age',
  'Get {t} to name a Soul Train dance',
  'Get {t} to say a word that rhymes with "grill"',
];

// Pop-up events the host can drop on the whole party.
export const POPUPS = [
  { id: 'soultrain', emoji: '🕺🏾', t: 'Soul Train Line!', d: 'Two lines, everybody gets a turn down the middle. Phones up for the photo wall!', pts: 10 },
  { id: 'toast', emoji: '🥂', t: 'Toast Time', d: 'Raise your glass. Somebody say something nice about the host.', pts: 5 },
  { id: 'photo', emoji: '📸', t: 'Group Photo', d: 'Everybody to the front! Somebody snap it and post it to the photo wall.', pts: 10 },
  { id: 'dance', emoji: '💃🏾', t: 'Dance-Off', d: 'Two volunteers, one song. The room votes with a cheer.', pts: 15 },
  { id: 'cards', emoji: '🃏', t: 'Card Tables Are Open', d: 'Spades, Bid Whist, Dominoes and Cookout. Grab a partner. Phones can keep score.', pts: 5 },
  { id: 'food', emoji: '🍽️', t: 'Food Is Ready!', d: 'Elders and kids first. Don\'t act brand new.', pts: 0 },
  { id: 'cake', emoji: '🎂', t: 'Cake Time', d: 'Everybody gather round. Sing it like you mean it.', pts: 5 },
  { id: 'karaoke', emoji: '🎤', t: 'Karaoke Round', d: 'Three songs, three brave volunteers. Anybody who sings gets points.', pts: 15 },
  { id: 'spotlight', emoji: '🌟', t: 'Spotlight', d: 'The host is giving somebody their flowers. Quiet down for a minute.', pts: 5 },
  { id: 'cleanup', emoji: '🧹', t: 'Clean-Up Crew', d: 'Five minutes, everybody grabs something. Many hands make light work.', pts: 10 },
  { id: 'slides', emoji: '🎶', t: 'Electric Slide', d: 'Everybody on the floor. No excuses, the music is already on.', pts: 10 },
];

// Hot-take polls: no right answer, the room decides.
export const POLLS = [
  ['Best cookout side?', ['Potato salad', 'Mac and cheese', 'Baked beans', 'Greens']],
  ['Who has the best R&B catalog?', ['Luther', 'Anita Baker', 'Frankie Beverly & Maze', 'Whitney']],
  ['Raisins in potato salad?', ['Absolutely not', 'Only if Big Mama made it', 'Sure, why not', 'Leave the family']],
  ['Best card game?', ['Spades', 'Bid Whist', 'Tonk', 'Uno / Cookout']],
  ['Best decade for music?', ['70s', '80s', '90s', '2000s']],
  ['Best holiday plate?', ['Thanksgiving', 'Christmas', 'Easter', 'Juneteenth']],
  ['Most iconic sitcom family?', ['The Jeffersons', 'Good Times', 'The Cosby Show', 'Family Matters']],
  ['Sweet tea or lemonade?', ['Sweet tea', 'Lemonade', 'Half and half', 'Red drink']],
  ['Who\'s the best cook in the family?', ['Grandma', 'An auntie', 'An uncle', 'Me, obviously']],
  ['Best line dance?', ['Electric Slide', 'Wobble', 'Cupid Shuffle', 'Wobble Baby']],
  ['Hot sauce on eggs?', ['Every time', 'Sometimes', 'Never', 'Only Louisiana brand']],
  ['Best dessert?', ['Peach cobbler', 'Banana pudding', 'Sweet potato pie', 'Red velvet cake']],
  ['Most likely to be late?', ['The cousins', 'The uncles', 'The aunties', 'Whoever lives closest']],
  ['Best party song to start the night?', ['Before I Let Go', 'September', 'Candy', 'Love Train']],
  ['Who wins in a dance-off?', ['The elders', 'The kids', 'The aunties', 'The uncles']],
  ['Best way to cook ribs?', ['Grill', 'Smoker', 'Oven then grill', 'Somebody else\'s']],
];

// Story Booth prompts (kids and grandkids interview the elders).
export const STORY_PROMPTS = [
  'What did your house look like when you were my age?',
  'What music did you dance to when you were young?',
  'What was your first job?',
  'How did you meet your husband or wife?',
  'What was school like for you?',
  'What\'s the best advice you ever got?',
  'What\'s a family tradition you want us to keep?',
  'Who was the funniest person in the family growing up?',
  'What did your Sunday dinners look like?',
  'What\'s something you did that would surprise us?',
  'What was your favorite TV show growing up?',
  'What\'s a lesson you learned the hard way?',
  'Tell me about a time you were really proud.',
  'Where did our family come from, as far back as you know?',
  'What did you do for fun on the weekends?',
  'What\'s a recipe you learned from your mother or grandmother?',
];

// Starter plans: the host can use one as is or edit it.
export const PLANS = {
  party: [
    { id: 'house', t: 'Classic house party, 4 hours', steps: ['Check-in and missions open', 'GENERATIONS game show', 'Food is ready', 'Flash quiz', 'Soul Train line', 'Card tables open', 'Hot-take poll', 'Awards'] },
    { id: 'bday', t: 'Birthday bash, 3 hours', steps: ['Check-in and missions open', 'Toast time', 'GENERATIONS game show', 'Cake time', 'Dance-off', 'Awards'] },
    { id: 'holiday', t: 'Holiday gathering', steps: ['Check-in and missions open', 'Food is ready', 'Story Booth', 'GENERATIONS game show', 'Card tables open', 'Awards'] },
  ],
  weekend: [
    { day: 'Fri', theme: 'Welcome Home', items: [['18:00', 'Check-in and welcome dinner'], ['20:00', 'GENERATIONS game show'], ['22:00', 'Card tables open']] },
    { day: 'Sat', theme: 'Field Day', items: [['09:00', 'Breakfast'], ['11:00', 'Field day games'], ['14:00', 'Story Booth opens'], ['18:00', 'Cookout'], ['20:00', 'Spades & Dominoes brackets'], ['22:00', 'Grown folks hour']] },
    { day: 'Sun', theme: 'Sunday Best', items: [['10:00', 'Brunch'], ['12:00', 'Family Finale: How well do you know YOUR family?'], ['13:00', 'Awards and family photo']] },
  ],
};

export const AWARDS = [
  { id: 'mvp', emoji: '🏆', t: 'Life of the Party', why: 'most points tonight' },
  { id: 'lens', emoji: '📸', t: 'Official Photographer', why: 'most approved photos' },
  { id: 'spy', emoji: '🕵🏾', t: 'Undercover Cousin', why: 'most secret missions pulled off' },
  { id: 'brain', emoji: '🧠', t: 'Know-It-All', why: 'most flash quiz answers right' },
  { id: 'social', emoji: '🤝🏾', t: 'Social Butterfly', why: 'most missions completed' },
  { id: 'story', emoji: '🎙️', t: 'Keeper of the Stories', why: 'most stories recorded' },
  { id: 'judge', emoji: '👍🏾', t: 'The Judge', why: 'most photo votes cast' },
  { id: 'champ', emoji: '🃏', t: 'Table Champion', why: 'most game wins' },
  { id: 'games', emoji: '🎲', t: 'Party Game MVP', why: 'most party game points' },
  { id: 'killer', emoji: '🔪', t: 'Smooth Criminal', why: 'most Who Did It? kills' },
  { id: 'setup', emoji: '🎭', t: 'Smooth Operator', why: 'most setups pulled off' },
  { id: 'detective', emoji: '🔍', t: 'Master Detective', why: 'caught a killer' },
  { id: 'reader', emoji: '🔮', t: 'Mind Reader', why: 'read the room the most' },
  { id: 'island', emoji: '🏝️', t: 'Island Dweller', why: 'alone on the most opinions' },
  { id: 'hottake', emoji: '🌶️', t: 'Hottest Take', why: 'certified unpopular opinions' },
  { id: 'artist', emoji: '🎨', t: 'Picasso of the Family', why: 'drawings people guessed' },
];

export const BRANCH_COLORS = ['#FF6B35', '#2FA8FF', '#2E9E4F', '#FF3D8B', '#8A5CF6', '#F5B800'];
export const BRACKET_GAMES = [['spades', '♠️ Spades'], ['bidwhist', '🃏 Bid Whist'], ['dominoes', '🁫 Dominoes'], ['cookoutcards', '🍔 Cookout'], ['other', '🏅 Anything else']];

// ---------------- more decks (Dec 2026) ----------------
MISSIONS.push(
  { id: 'p-hands', kind: 'photo', t: 'Hands that raised us', d: 'A photo of an elder\'s hands next to a kid\'s hands.', pts: 30 },
  { id: 'p-kitchen', kind: 'photo', t: 'Kitchen crew', d: 'Everybody who\'s in the kitchen right now, in one shot.', pts: 20 },
  { id: 'p-spades', kind: 'photo', t: 'Run a Boston', d: 'Proof of a winning spades hand (or the losing team\'s faces).', pts: 20 },
  { id: 'p-mirror', kind: 'photo', t: 'Mini me', d: 'Two relatives who look alike, side by side.', pts: 25 },
  { id: 'p-car', kind: 'photo', t: 'Cleanest ride', d: 'The cleanest car in the driveway, with its owner.', pts: 10 },
  { id: 'p-hug', kind: 'photo', t: 'Big hug', d: 'Catch a real hug between people who haven\'t seen each other in a while.', pts: 20 },
  { id: 'c-name', kind: 'chat', t: 'Name story', d: 'Find out how somebody got their name or nickname.', pts: 20 },
  { id: 'c-house', kind: 'chat', t: 'The old house', d: 'Ask an elder to describe the house they grew up in.', pts: 20 },
  { id: 'c-dance', kind: 'chat', t: 'Their dance', d: 'Find out what dance an elder was best at, and when.', pts: 15 },
  { id: 'c-proud', kind: 'chat', t: 'Proud moment', d: 'Ask somebody what they\'re proudest of this year.', pts: 15 },
  { id: 'm-teach', kind: 'move', t: 'Teach a kid a card game', d: 'Teach someone under 15 how to play spades, bid whist or dominoes.', pts: 30 },
  { id: 'm-grace', kind: 'move', t: 'Say grace', d: 'Bless the food before everybody eats.', pts: 20 },
);
SECRETS.push(
  'Get {t} to tell you their favorite movie',
  'Get {t} to say "you know what I mean?"',
  'Get {t} to show you their best two-step',
  'Get {t} to say "I\'m not playing with you"',
  'Get {t} to tell you about their first job',
  'Get {t} to say "who made the potato salad?"',
  'Get {t} to name every Jackson in the Jackson 5',
  'Get {t} to say "hold on, let me find my glasses"',
  'Get {t} to share a piece of advice',
  'Get {t} to say "back when I was your age"',
  'Get {t} to give you a fist bump',
  'Get {t} to say "go ask your mama"',
);
POLLS.push(
  ['Best Black sitcom of all time?', ['Martin', 'Living Single', 'Fresh Prince', 'A Different World']],
  ['Who\'s the GOAT?', ['Michael Jordan', 'LeBron James', 'Kobe Bryant', 'Kareem']],
  ['Best wedding/cookout dance?', ['Cupid Shuffle', 'Electric Slide', 'Wobble', 'Cha Cha Slide']],
  ['Cornbread: sweet or not?', ['Sweet', 'Not sweet', 'Depends who made it', 'Jiffy is fine']],
  ['Best Thanksgiving side?', ['Mac and cheese', 'Dressing', 'Candied yams', 'Greens']],
  ['Pick a decade to live in', ['70s', '80s', '90s', 'Right now']],
  ['Best HBCU homecoming?', ['Howard', 'FAMU', 'Morehouse/Spelman', 'Jackson State']],
  ['How early is "on time" to a family event?', ['Early', 'Right on time', '30 minutes late', 'When the food is ready']],
  ['Best barbecue sauce style?', ['Sweet', 'Spicy', 'Vinegar', 'No sauce, just rub']],
  ['Best Christmas movie?', ['This Christmas', 'The Best Man Holiday', 'Almost Christmas', 'The Preacher\'s Wife']],
  ['Who tells the best stories in the family?', ['Grandma', 'Grandpa', 'An uncle', 'An auntie']],
  ['Best R&B group?', ['New Edition', 'Boyz II Men', 'Jodeci', 'The Temptations']],
);

// Most Likely To: the room votes for a guest
export const MOST_LIKELY = [
  'show up late but bring the best dish', 'start the Electric Slide', 'fall asleep first tonight', 'cry at a wedding', 'win at spades and talk trash about it',
  'have the cleanest car', 'still have their first pair of Jordans', 'become famous', 'take 50 selfies tonight', 'be the first one on the dance floor',
  'burn the rice', 'know everybody\'s business', 'forget somebody\'s name', 'take a plate home', 'start a debate about the best rapper',
  'organize the next reunion', 'leave without saying goodbye', 'bring their own hot sauce', 'tell an embarrassing story about you', 'out-dance the kids',
  'go viral on social media', 'need help with their phone', 'cook for the whole family', 'win a game show', 'have a secret recipe',
  'renege in spades', 'still be partying at 2 a.m.', 'call everybody "baby"', 'talk during the movie', 'have the loudest laugh',
  'show up in matching outfits', 'sing the wrong words loudly', 'win the Family Cup for their side', 'have a story for everything', 'remember everybody\'s birthday',
  'try to fix a plate before grace', 'become the family historian', 'have the best church hat', 'start a business', 'give the best hugs',
  'pick the music all night', 'get lost driving here', 'ask "who\'s your mama?"', 'eat the last piece of cake', 'become a grandparent first',
];

// This or That: quick picks, you score by matching the room
export const THIS_OR_THAT = [
  ['Mac and cheese', 'Potato salad'], ['Spades', 'Dominoes'], ['Sweet tea', 'Lemonade'], ['Morning person', 'Night owl'], ['Beach', 'Mountains'],
  ['Fried chicken', 'Barbecue ribs'], ['Old school R&B', 'New school R&B'], ['Peach cobbler', 'Banana pudding'], ['Texting', 'Calling'], ['Dog', 'Cat'],
  ['Hot sauce', 'Ketchup'], ['Church clothes', 'Sweatsuit'], ['Cook', 'Clean up'], ['Movie night', 'Game night'], ['Summer', 'Winter'],
  ['Grits: sugar', 'Grits: salt and butter'], ['Line dance', 'Slow dance'], ['Road trip', 'Fly'], ['Thanksgiving', 'Christmas'], ['Coffee', 'Tea'],
  ['Pancakes', 'Waffles'], ['Comedy', 'Drama'], ['Sneakers', 'Dress shoes'], ['Early to the party', 'Fashionably late'], ['Pie', 'Cake'],
  ['Sweet potato pie', 'Pumpkin pie'], ['Cornbread', 'Biscuits'], ['Jordans', 'Air Force 1s'], ['Spicy', 'Mild'], ['Big family dinner', 'Small get-together'],
  ['Board game', 'Card game'], ['Vinyl', 'Streaming'], ['City', 'Country'], ['Hug', 'Handshake'], ['Grill master', 'Kitchen boss'],
];

// Answer Off: everybody writes a funny answer, the room votes for the best one
export const ANSWER_OFF = [
  'The real reason Uncle ___ always leaves the party early:', 'A rule that should be added to spades:', 'What\'s really in Big Mama\'s secret sauce?',
  'The worst thing to bring to a cookout:', 'A new name for this family reunion:', 'The first thing you\'d buy if you won the lottery:',
  'What the family group chat is mostly about:', 'A terrible name for a family band:', 'The worst thing to say at the dinner table:',
  'What grandma really means when she says "we\'ll see":', 'A new holiday this family should celebrate:', 'The best excuse for being late:',
  'Something you should never say to the cook:', 'The title of this family\'s reality show:', 'What the dog is thinking right now:',
  'A dance move that should be banned:', 'What the kids will say about this party in 20 years:', 'The worst gift to give an auntie:',
  'A new rule for the next reunion:', 'What\'s at the bottom of the junk drawer:', 'The worst thing to hear at the barbershop:',
  'A sign you\'ve been at the party too long:', 'What your uncle\'s secret talent probably is:', 'The worst theme for a family T-shirt:',
  'What happens if you renege in spades in this family:', 'The best thing about being the oldest cousin:', 'A new flavor of Kool-Aid:',
  'What the elders really did on Saturday nights:', 'A perfect name for the family group chat:', 'The worst song to play at a funeral repast:',
  'Something that would make this party even better:', 'The worst seat at the table and why:', 'What\'s really in the "leftovers" container in the fridge:',
  'The one thing nobody should ever borrow from you:', 'What the host is secretly thinking right now:',
];

// "O'Clock" alerts the host can fire (or put on a timer)
export const OCLOCK = [
  { id: 'shot', emoji: '🥃', t: "SHOT O'CLOCK", d: '21+ only, at your own pace. Water counts too.', sip: true },
  { id: 'toast', emoji: '🥂', t: "TOAST O'CLOCK", d: 'Raise whatever you\'re drinking. Somebody say something nice.' },
  { id: 'water', emoji: '💧', t: "WATER O'CLOCK", d: 'Everybody grab a water. Hydrate so you can keep partying.' },
  { id: 'food', emoji: '🍽️', t: "FOOD O'CLOCK", d: 'Plates are ready. Elders and kids first.' },
  { id: 'photo', emoji: '📸', t: "PHOTO O'CLOCK", d: 'Everybody to the front for the group picture!' },
  { id: 'dance', emoji: '💃🏾', t: "DANCE O'CLOCK", d: 'Everybody on the floor. One song. No excuses.' },
  { id: 'cake', emoji: '🎂', t: "CAKE O'CLOCK", d: 'Gather round and sing it like you mean it.' },
  { id: 'last', emoji: '🔔', t: 'LAST CALL', d: 'Last round. Make sure everybody has a safe ride home.' },
];
export const SIP_RESP = 'Drink responsibly. 21+ only. Water is always an option, and nobody has to drink. Never drink and drive.';

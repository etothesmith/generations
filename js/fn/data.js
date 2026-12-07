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
  { id: 'killer', emoji: '🔪', t: 'Smooth Criminal', why: 'most Who Did It? kills' },
  { id: 'detective', emoji: '🔍', t: 'Master Detective', why: 'caught a killer' },
  { id: 'reader', emoji: '🔮', t: 'Mind Reader', why: 'read the room the most' },
  { id: 'island', emoji: '🏝️', t: 'Island Dweller', why: 'alone on the most opinions' },
  { id: 'hottake', emoji: '🌶️', t: 'Hottest Take', why: 'certified unpopular opinions' },
  { id: 'artist', emoji: '🎨', t: 'Picasso of the Family', why: 'drawings people guessed' },
];

export const BRANCH_COLORS = ['#FF6B35', '#2FA8FF', '#2E9E4F', '#FF3D8B', '#8A5CF6', '#F5B800'];
export const BRACKET_GAMES = [['spades', '♠️ Spades'], ['bidwhist', '🃏 Bid Whist'], ['dominoes', '🁫 Dominoes'], ['cookoutcards', '🍔 Cookout'], ['other', '🏅 Anything else']];

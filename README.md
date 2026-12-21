# The Function 🎉 (home of GENERATIONS 👑)
### A live multiplayer family game show: culture, history & generations

One screen (TV or laptop) runs the show. Everybody else plays on their own phone: buzzers, votes, wagers and answers.

- **Gemini art built in:** stage, logo, podiums, 24 icons, stamps, badges, trophy, crowd, curtains, plus a **host mascot** who pops up with one-liners, an **animated "Gold Jacket" avatar** players can pick, and **themes** (Classic · Juneteenth · Christmas · Family Reunion) in the lobby.
- **Show open:** curtains, a logo slam and team intros. There are round title cards, and a live studio crowd that cheers and gasps.
- **Round 1: The Generations Board.** A 6×5 Jeopardy-style board, built from 16 categories, with 2 hidden **Family Wagers**, 1v1 podium buzz-offs, steals, Family Huddle lifelines, and the **CARD REVOKED!** stamp.
- **Round 2: For the Culture Remix.** Majority Rules · Hashtag Decode · Mama Said · Emoji Decode · **The Family Survey** · **Culture Charades** · One's Gotta Go · Name That Era · **60-Second Blitz**.
- **Round 3: The Final Wager.** Secret wagers, typed answers, a slow reveal, a trophy ceremony, and MVP awards.
- **467 questions** included, plus 20 Family Survey prompts and 60 charades clues, plus a **Family Questions editor** with JSON/CSV import.

**The 19 board categories** (all centered on African American life and history): Slang Across the Generations · Classic Black Cinema · Motown & Soul · R&B & Hip-Hop · Soul Train & Dance · Black TV Classics · Who Said It? · Comedy Kings & Queens · Black History Deep Cuts · Civil Rights Movement · Black America Road Trip · Trailblazers · Inventors & Innovators · HBCU Life · Sports Legends · Church & Gospel · Soul Food Kitchen · Card Check · Little Ones' Corner (made for the kids)

**What makes it different** (after studying Jackbox, Kahoot, Family Feud and the Black-culture trivia apps):
- **The Family Survey:** a Family Feud-style board built from *your family's own answers*. While people wait in the lobby, every phone answers 3 quick survey questions ("Name something you ALWAYS see at a family cookout"). In Round 2, those answers become the board: a face-off for control, teammates take turns typing guesses, three strikes, then the other team gets one guess to steal. The game matches typos and plurals ("potato salads" = "Potato salad"). If somebody says something that should count, the host taps the hidden answer to award it and wipe the strike.
- **Culture Charades:** one actor per team sees the clue on their phone (the Electric Slide, Grandma fanning herself in church, the Carlton…), with *Got it* and *Skip* buttons. The team shouts guesses for 45 seconds.
- **Play-Along for the bench:** while two people battle at the podiums, everybody else secretly answers on their phone. Each team earns up to +50 based on how much of its bench got it right (fair for big and small teams).
- **🔥 On Fire streaks + 🐾 Underdog bonus:** 3 right in a row earns +50 and flames on the podium. A team in last place and 500+ behind gets +50% on its right answers, so nobody checks out (Kahoot found that streak bonuses alone discourage the players at the bottom).
- **👀 Audience seats:** anyone can join just to watch, react, vote and play along without being on a team. Good for big gatherings.

**Made for every generation:**
- **Generation Crossover Bonus:** many questions are tagged for one generation (👑 OGs, 📻 Gen X, 📱 Millennials, ⚡ Gen Z). If someone from a *different* generation gets it right, their team earns +50% extra. Teens who know Motown and grandmas who know Doc McStuffins get celebrated.
- **Show pace** (added after tester feedback): 🐢 Relaxed (default), 🙂 Normal or ⚡ Quick. Pace sets how long everyone gets to read the question *and all four choices* before buzzers open. Relaxed gives about a third of a second per word, 5 to 16 seconds total. Phones show a bar counting down to BUZZ. Pace also sets how long results stay on screen before Auto-Host moves on (Relaxed is about 60% longer) and how quickly practice bots buzz. Quick Play has the same Reading time choice. Its answers unlock after the reading bar, and results stay up until you tap Next or the bar fills. Tap anywhere to hold a result on screen.
- **Answer time:** Quick 10s, Relaxed 15s, or Grandma-Friendly 20s. Steals get half that time.
- **Remix length:** Short, Normal or Long Round 2.
- **Shuffled answers:** choices come up in a new order every game, so nobody learns "it's always A."
- **Fresh questions:** questions you've already played are saved on the host computer and skipped until the bank runs low.
- **Live reactions:** everybody's phone has a reaction bar (👏🏾🔥😂🙌🏾😱🤦🏾💯🃏). Taps float up the TV with the player's name, so the bench is never bored. The bar hides on the phone of whoever is answering.
- **60-Second Blitz:** each podium player gets the same stack of 15 quick questions on their own phone. Answer as many as you can; +100 each, live race lanes on the TV.
- **End-of-game awards** now also include 🔥 On Fire, 🛋️ Armchair Expert (play-along) and 🎭 Best Actor.
- **End-of-game awards:** ⭐ MVP · 🌉 Bridge Builder (most crossover answers) · 🦹🏾 Master Thief (most steals).

---

## 🎉 The Function: Game Night, Party Room, The Weekend

The app is now **The Function**. GENERATIONS is still the game show inside it. The front door (`index.html`) is one screen: a **Got a code? Join** bar at the top, a **Host something** grid (the five versions plus the Tour), a **Play right now** grid (Quick Play, Spades, Bid Whist, Dominoes, Cookout, Solo Show) and two dropdowns (**Learn & practice**, **What's new**). Tap a version, name the event (optional) and tap Start:

- **🎮 Game Night:** the GENERATIONS show plus the card tables, exactly as before. The event name shows on the TV.
- **🎉 Party Room** (`event.html` on the TV, `guest.html` on phones): door check-in, missions, secret Undercover Cousin missions, a photo wall, pop-up events, flash quizzes, hot-take polls, a night-long leaderboard, awards and a Yearbook.
- **🏕️ The Weekend:** everything in Party Room, plus the schedule with daily themes, announcements, rooms, meals, rides, sign-ups, a **Family Cup** between branches, brackets, and the **Story Booth**. Stories feed the Sunday **Family Finale** ("Who told this story?").

How it works:
- **Setup is 3 taps.** Tap a version, name it or skip, then tap Start. Sides and family branches sit under *More options* and can be changed later. **Start where you left off** reopens your last event.
- **Phones get one screen.** The *Now bar* is on top, the *big card* (the one thing to do right now) is in the middle, and the *dock* at the bottom has Home, Missions, Photos, Plan, Me and Host. Joining asks for a name only. The phone buzzes when something new needs you. There's a Big Text switch, and phones never redraw mid-tap.
- **Nobody sits idle.** When nothing is happening, the big card offers a photo to vote on, your secret mission, or a mission to try.
- **The host runs it from a phone.** The Host tab has the pop-ups, flash quiz, poll, Start GENERATIONS, approvals, schedule, logistics, brackets, the Finale and awards. On the TV, press **H** or tap 🎛️ Host. You can start on your phone to plan, then open the *Put it on the TV* link. The TV takes over hosting (the room's host is handed over, so the existing database rules still apply).
- **Photos** are shrunk on the phone (about 640 px JPEG) and travel on the room's chat channel. They don't need Firebase Storage. The room approves them with 👍🏾 votes. The host can approve too, and anything nobody objects to is approved after 4 minutes.
- **Games count for the party.** Start GENERATIONS from the Host tab: the TV switches to the show and phones get a *Join the game* button. When the game ends, *Back to the party* adds +40 for a win or +15 for playing. Card games opened from a bracket count the same way.
- **Party navigator.** Set *Tonight's run of show* in the Host tab (or tap ✨ *Plan tonight for me* for a cue every 30 minutes). Each item can carry a cue: a pop-up, an O'Clock alert, a quiz, a party game, GENERATIONS or awards. Phones and the TV get a 5-minute heads-up, then the cue fires on time. The TV header always shows what's next, and phones have a *What's happening* feed.
- **Sign-in list.** Paste the guest list into the Host tab and set a start time. Before the party, the guest link is an RSVP (Going / Maybe / Can't, plus-ones, a note for the host, Add to calendar). On the day it becomes door check-in. The host can check in people who don't have a phone. The TV shows who pulled up, and phones can sign a **guestbook** that lands in the Yearbook.
- **O'Clock alerts.** Shot, Toast, Water, Food, Photo, Dance, Cake and Last Call take over every screen. **Sip Mode** is off by default and 21+ only: each guest answers privately, non-drinkers get toasts and water for the same points, there's a per-person limit (after it, it's water), a Water O'Clock follows every second round, and Shot O'Clock can repeat on a timer. With Sip Mode off, Shot O'Clock becomes a toast.
- **More party games.** 🫵🏾 Most Likely To (vote for someone in the room), ↔️ This or That (5 quick picks, match the room), and 😂 Answer Off (everyone writes a funny answer, the room votes). Big decks, no repeats in a night.
- Files: `js/fn/brain.js` (the event's rules, which run on the host device), `event.js` (TV), `guest.js` (phones), `hostpanel.js`, `yearbook.js`, `data.js` (missions, secret missions, pop-ups, polls, story prompts, awards, starter plans), and `css/fn.css`.

## 🎨 Draw It!
Draw-and-guess, great for the kids. In every version's Host controls → **🎨 Draw It!** (everybody draws once, or 5 / 8 drawings; Easy, Family or Mix words).
- The drawer's phone becomes a full-screen **sketch pad** (9 colors, eraser, 3 brush sizes, undo, clear, one 🔄 new word). The TV shows the drawing live.
- Everybody else types guesses on their phone (wrong guesses scroll on the TV; close ones get 🔥 *So close!*). First right +30, then +20, then +10; the drawer gets +10 for each person who gets it. Halfway through, the TV shows the first letter.
- New award: 🎨 Picasso of the Family. The word is scrambled in the shared state.
- Files: `js/fn/draw.js`, `js/fn/drawui.js`.

## 💌 Invites & RSVPs
Every event has an invite page: `invite.html?e=CODE`. The host fills it in from **Host controls → 💌 Invite & RSVPs** and texts the link (or QR) to everybody before the party.
- **Guests see:** the date with a live countdown, place with a Directions button, theme / dress code, the host's note, the newest 📣 announcement, who's coming (with +1s), and the bring list.
- **RSVP:** name, 🎉 I'm there / 🤔 Maybe / 😢 Can't make it, how many in their group, and a note. They can change it anytime. Their name carries over when they join the party.
- **🧺 Bring list:** the host lists items, guests tap to claim them, and everybody sees who's bringing what.
- **💸 Chip in:** optional Cash App and Venmo buttons with a suggested amount. Nothing is charged from the page; it just opens the app.
- **📅 Add to calendar** (.ics) and **📤 Share invite**. On party day the page shows a big *Join the party* button.
- RSVPs go into the event's inbox, so they count even when the host's screen is closed; the event picks them up next time it opens. The TV shows "9 here of 14 coming".
- Files: `invite.html`, `js/fn/invite.js`, `js/fn/rsvp.js`.

## 💸 The Kitty (The Weekend)
"Who owes who" on the Weekend's 📅 Plan tab. No sign-ups.
- Tap **➕ I paid for something**: amount, what for, who paid (the family bookkeeper can enter it for somebody else), and split with everybody or just some people. "Everybody" means everybody there when it's added.
- **Somebody with no phone?** Add them by name (📵) so they can owe and be owed too.
- The Kitty works out the **fewest payments** to settle up. Each one has 💚 Cash App / 💙 Venmo buttons (people add their handles once) and a ✅ Paid button either side can tap.
- You can only delete expenses you added or paid for (the host can delete any).
- File: `js/fn/kitty.js`.

## 🏠 House Rules
One section in the Host controls (every version) that applies to the whole event:
- **😇 Family-friendly / 🌶️ Grown folks:** which decks the games draw from (Unpopular Opinion's grown-folks deck, adult flash-quiz questions).
- **🤬 Bleep cuss words** (on by default): masks cussing in anything guests type: names, dropped opinions, mission captions, Story Booth. Shows as `f***`.
- **🐢 Extra time:** about 60% longer timers on Unpopular Opinion and flash quizzes, so elders and little ones aren't rushed.
- **Remove somebody:** they drop off every screen and can't rejoin that event. The host can't be removed.
- File: `js/fn/rules.js`.

## 🔥 Unpopular Opinion
Say it with your chest. It's its own version on the front door (**🔥 Unpopular Opinion**), a host-launched moment in Party Room and The Weekend (*Play a set* or *Just one, right now*), and a round in the Game Night show (**🌶️ Unpopular Opinion**, in the remix and the game vote).

- **Each opinion:** everybody votes 👍🏾 Agree or 👎🏾 Disagree, then guesses how much of the room agrees: Nobody / A few / About half / Most / Everybody. Guess the right bucket: +20 (Game Night: +50 for your team).
- **On an island 🏝️:** if 25% or less of the room is on your side, the TV calls you out.
- **Guests drop their own** from their phone (Party Room home screen, the Unpopular Opinion lobby, or the Game Night lobby). They're anonymous: the author is stored scrambled, and the host panel shows the text but not who wrote it, so the host can 🙈 skip anything out of line. In The Function, a named drop gets a **"Who dropped this?"** guess (+15 right, +5 to the author for everybody fooled). 35% or less agreeing = **🌶️ Certified Unpopular** (+30, or +100 for their team in Game Night).
- **The deck:** ~180 built-in opinions in 8 categories, plus 🌶️ Grown Folks ones that only show up when the host turns spice on. Host picks 5/8/12/16 opinions and Mix / only ours / only the deck.
- **Awards:** 🔮 Mind Reader, 🏝️ Island Dweller, 🌶️ Hottest Take.
- Files: `js/opinions.js` (bank + scoring, shared), `js/fn/opinion.js` + `js/fn/opinionui.js` (The Function), the `unpopular` round in `js/party.js` (Game Night).

## 🔪 Who Did It? (the killer-at-the-party game)
A secret killer is loose at the party. It's its own version on the front door (**🔪 Who Did It?**), and it's also in the Host controls of Party Room and The Weekend, where it runs alongside the missions.

- **Setup:** the host picks the options and taps Start (4+ people, 6+ is better). 1 or 2 guests are secretly the killer. Everybody's phone shows the same *Tap to see your secret role* card, so peeking over a shoulder gives nothing away, and it hides itself again after 9 seconds.
- **Killers strike in real life.** Host picks how: 🎯 **Secret missions** (a target and a "weapon", like the Poisoned Cup: get them to hold your drink), 😉 **Winks** (wink, then tap who), or 🔀 **Both**. There's a 1-minute warm-up and a cooldown between kills. Two killers know each other and can't kill each other.
- **When everybody finds out** (host picks): 🏃🏾 **15-second getaway** (default): every phone buzzes 15 seconds after a kill, and the killer's phone counts down *Walk away*. Or 🕵🏾 **Slow burn**: the body is found 1 to 8 minutes later, so nobody can tell who did it from who they were just talking to.
- **Body alerts on every phone:** a full-screen *💀 Pearl is dead* with the cause of death and the new clue, plus a buzz and a sound. The victim gets *You've been killed*. If the game is in the background, phones that tapped *🔔 Buzz me* get a notification (where the browser allows it) and the tab title flashes. Dead don't talk.
- **Prove the kill** (host picks): 🤝 **Honor system** (default, killers tap it in); 📍 **Close by (GPS)**: the kill only counts if the killer's and the victim's phones are within about 25 to 80 meters (it allows for indoor GPS being rough; two decoy phones are checked too so the data never shows who was targeted; if the victim's phone won't answer, the kill stands); 📳 **Phone tap**: the killer taps *Arm the tap*, then has 30 seconds to bump their phone against the victim's (a cheers, a selfie, "let me see that"). Both phones feel the bump at the same moment and the right one dies. In mission mode it has to be the target. iPhones tap *Turn on phone tap* once to allow motion.
- **🗳️ Group votes and 🚨 meetings** (host picks; both on by default). After every body, everybody gets 30 seconds to talk it out, then votes on their phone for who's the killer, or taps **Pass**. Most votes goes out if it beats the passes; a tie means nobody goes. Voted out a killer: caught (+15 to everybody who voted for them). Voted out an innocent: they're a ghost. Anybody alive can also tap **🚨 I see something suspicious** once a game to call a meeting: they explain what they saw, then the same vote. Killers can't strike, and nobody can accuse, while a vote is on. The TV shows who has voted (not for whom), then the result.
- **📸 Photo proof** (a fourth *Prove the kill* option): killers pick their victim from a dropdown of names (or get their mission target) and snap a photo of them. When the body drops, the photo shows up on the TV and the phone board as a **crime-scene clue** (look at the background: where was the killer standing?). All the crime-scene photos show again at the end. With winks, killers also pick from a dropdown now instead of a row of names.
- **🩺 Doctor and 🔍 Detective** (host picks: Auto turns them on at 6+ people, Always, or Off). Two innocent guests get a secret job. The **Doctor** has 60 seconds after a body drops to bring that person back (one save), and can patch themselves up once if they're the victim. The kill doesn't count, and everybody's phone shows *Ray is ALIVE!* The **Detective** gets one secret check per body found (*Big Mama is a KILLER* or *is clean*) and one extra accusation, but a checked killer's phone says *Somebody has been asking questions about you*. Both are revealed at the end (+50 per save, +20 per killer found). Every body alert says *Check your secret role*, so the Doctor gets nudged without anyone noticing who looks.
- **📱 Phones only (no TV):** pick it on the front door (*Got a TV? No, phones only*) or in the Host options. Every phone shows the board: the lineup, who's dead, the ghosts' picks and the latest news. The phone that started the game runs it, so it keeps its screen on; leave it open and plugged in.
- **Playing in the background:** guests don't need the app open. Everything is saved with the time it happens, so when somebody comes back after a while their phone shows *While you were away*, and a victim finds out the moment they look. The device running the game (the TV, or the host's phone) keeps its screen on and catches up the second it wakes. Notifications with the app fully closed would need a small push server (Firebase Cloud Functions); they're not set up.
- **Every body drops a clue on the TV**, true about the killer and false about plenty of others: side or family branch, name letters, checked in early or late, and what their avatar is wearing (the TV shows the whole lineup), plus alibis (*Pearl is NOT a killer*).
- **Accusations:** each living guest gets 1 (or 2). The TV does a drumroll. Right: the killer is caught. Wrong: the accuser dies of embarrassment. A killer can bluff an accusation, but if they're wrong they're caught too.
- **Ghosts** vote on who they suspect; the TV shows the top picks.
- **Length:** a 20, 30 or 45 minute round (the killer wins if time runs out) or 🌙 all night (until the killer is caught, gets everybody, or the host ends it).
- **Points only at the end** so the leaderboard never gives the killer away: +30 per kill, +100 to killers who get away, +100 per killer caught, +25 to survivors. New awards: 🔪 Smooth Criminal and 🔍 Master Detective.
- The host is usually playing too, so the Host controls never show who the killer is: just counts, *End it and reveal*, *Bring somebody back* (for a mis-tap) and *New round, new killer*.
- Files: `js/fn/murder.js` (rules, runs in the event brain) and `js/fn/murderui.js` (phone, TV, host panel). The killer list in the shared state is lightly scrambled, not encrypted.

## 🎭 The Setup (a game for the whole party)
Start it from the front door (**The Setup** tile: it opens a Party Room and kicks off once 3 people are in) or any Party Room or Weekend's Host tab.
- **Everybody gets a secret mark and a secret task**: "Get them to teach you a dance move, step by step." Everybody is hunting somebody, and somebody is hunting them.
- **Pull it off without them knowing it's a task**, then tap **✅ They did it!** and show them your phone. Their phone asks *Did you really do it?* When they say yes, you score and get a new mark.
- **75 tasks in three tiers**: 🟡 Tricky (+15, one sneaky line), 🟠 Hard (+25, takes a plan), 🔴 Complex (+40, a whole production). The host picks *Mix it up*, *Hard and up* or *Complex only*. Everything is harmless: no touching without asking, no drinking, no spending, nothing that really embarrasses anybody.
- **Swaps** (2 each by default): a new task for the same mark, or a new mark.
- **🕵🏾 Call it out** (2 each): think somebody's working on you? Pick their name. Right: +15 and their setup is busted (they get a new mark). Wrong: you lose the guess.
- Marks get +5 for being a good sport. Late arrivals get a mark automatically. The TV shows the leaderboard and the latest setup every third slot. It runs until the host ends it; the *Smooth Operator* award goes to the most setups. Undercover Cousin takes a break while it runs.
- Files: `js/fn/setup.js` (the rules, the 75 tasks), `js/fn/setupui.js` (phone, TV, host).

## 🧵 String (keep the list going)

Based on the old singing game and Concentration 64. A topic goes up on the TV (VEGETABLES) and players take turns adding one thing to the list on their phone (Collard greens, Cabbage, Rutabaga…). Every answer shows on the TV.

- **Strikes:** your clock runs out, you repeat something already on the list (spelled a little different still counts as a repeat), or you tap "I got nothing". The clock gets 2 seconds shorter every lap (never under 6).
- **The 🟥 red towel:** think the newest answer doesn't count? Throw the towel before the next answer goes in. The clock stops and the room votes Keep it or Toss it (everybody except the two people in the fight; with only two players, both vote). A tie keeps it. Right towel: +5 and the answer gets a strike. Wrong towel: the strike is yours. The host can make the call from the host controls.
- **Out and winning:** too many strikes (1, 2 or 3) and you're out of that topic, but you still vote. Last one standing wins the topic (+25; second place +10). Every answer +2.
- **Options:** everybody for themselves or 2 to 4 teams (any teammate can answer), 10/15/20/30 seconds a turn, 1 to 8 topics, and topic decks (Mix, Food, Music and culture, Everyday life, Sing it, Kids). The host can type their own topics; they go first. The Sing it deck: sing a line out loud, then type the song.
- **Starting it:** the 🧵 String tile on the front page opens a Party Room straight to String. In any Party Room or Weekend it's in the host controls.
- Code: `js/fn/string.js` (rules) and `js/fn/stringui.js` (screens).

## 🔔 Lock-screen alerts (push)
Phones can get party alerts even with the app closed: bodies found, *you've been killed*, Doctor saves, meetings, O'Clock alerts, 5-minute heads-ups, host announcements, The Setup starting, and *did you just get set up?* (only to that person).
- **How it works:** a phone taps **🔔 Turn on alerts** → the browser asks permission → the phone saves a Firebase Cloud Messaging token under `pushtok/<room>/<player>` (only the server can read these). The host's game queues alerts in `rooms/<room>/push/out`; the Cloud Function in `functions/index.js` sends them and deletes them. Only the room's host can queue alerts.
- **iPhone:** web push only works from the Home Screen. The app shows how (Share → Add to Home Screen) and has a manifest and icon for it.
- **Setup (once):** (1) the Firebase project needs the Blaze (pay-as-you-go) plan, which Cloud Functions requires; party-sized use stays inside the free allowance. (2) Firebase console → Project settings → Cloud Messaging → Web Push certificates → *Generate key pair*; paste the public key into `VAPID_KEY` in `js/config.js`. (3) From this folder: `npm install -g firebase-tools`, `firebase login`, then `firebase deploy --only functions,database`. Until the key is set, the app still alerts while it's open.

## ⏱️ Timing (from tester feedback: "too fast, no time to pick")
Party-game timers are longer, and every round ends early once everybody has answered, so slow timers never drag: Most Likely To 75 s, This or That 22 s a pick (6 s between), Answer Off 2 min to write and 70 s to vote, the flash quiz 30 s to answer after reading time, polls 75 s, Unpopular Opinion 40 s to vote and 35 s to guess who, Draw It! 90 s to draw. House Rules' *extra time* still adds 60% on top.

## 🎨 Season 2: the "Block Party" look
Bright color worlds replace the old dark navy stage. Each part of the show has its own color, so everyone can tell where they are at a glance:
setup ☀️ yellow · the Board 🟧 tangerine · survey games 🟦 teal · hot takes 🩷 pink · music games 🟪 grape · party games 🔵 sky · charades 🟩 lime · Remix trivia 🟥 coral · Settle a Beef red · Final Wager royal purple · Champions gold.
Everything sits on cream "sticker" cards with thick ink outlines, in the Lilita One + Nunito fonts.
- Styles: `css/blockparty.css`, which loads after `css/styles.css`. Delete that one line from an HTML page to bring back the old look.
- World logic: `js/world.js` (`worldFor(state)`).
- Holiday themes (Juneteenth, Christmas, Reunion) still use their backdrop art.

## 🥃 Grown Folks Sip Mode · ⚔️ Battle of the Sexes · 🗺️ The Tour
- **🗺️ Take the Tour** (front page, or `index.html#tour`): a 10-slide, one-minute walk-through of the show, setup, the Board, the Remix, Quick Play, the card table and the party add-ons, with screenshots and "try it" buttons. It pulses for first-time visitors.
- **⚔️ Battle of the Sexes**: when joining, a phone can tap 👨🏾 Team Fellas, 👩🏾 Team Ladies or Skip (you can change it later in ⚙️). If both sides have players, "⚔️ Battle of the Sexes" appears first in the team choices. Anyone who skipped fills the smaller side.
- **🥃 Grown Folks Sip Mode**: optional, off by default. The host turns it on from the lobby (🥃 Grown Folks) or ☰ More, after confirming everyone drinking is 21+ and nobody is driving.
  - Choose sips or shots (shots are never doubled), Chill or Party frequency, and a per-person limit (3, 6 or 10). After the limit, the game switches that person to water 💧.
  - Calls: a wrong answer on the top row (or any wrong answer in Party), a Daily Double gone wrong (2 sips), going against the majority, losing a steal, slowest in the Blitz, missing the Final Wager, and the loser's sip at the end (the champs hand out one more).
  - Between questions: "Sip If…" honor-system cards and group actions (toasts, the Wobble, compliment round, a water break).
  - Phones show the card only to whoever it's for, with "🥂 Done" and "💧 Switch me to water tonight." Anyone can set "I'm not drinking" in ⚙️, and every call becomes a sip of water or soda. Every 3rd drink adds a water reminder.
  - A **Happy Hour 🥃** category (15 questions) appears only when Sip Mode is on.
  - Spades, Bid Whist and Dominoes have Sip Mode too, under ⚙️ Table settings, with the same 21+ confirmation. Calls: getting set, a failed Nil, a Boston against you, getting dominoed on or blocked, some knocks, and the loser's sip. The same limit applies, and bots "drink" too.
  - A drink-responsibly banner is always on screen while it's on. Code: `js/sip.js`, `js/sipdata.js`.

## ⚡ Play on your own, and learn the table games
Everything here starts from the front page (`index.html`).

- **⚡ Quick Play** (`quickplay.html`): one person against three family bots, about 8 minutes. Three rounds: The Board (4×3), Lightning (5 rapid questions, speed bonus) and Final Wager. Everybody answers every question at once, so there's no dead air. Pick 😌 Chill, 🙂 Normal or 🌶️ Spicy bots. Each bot knows its own generation's questions best.
- **♠️ Teach Me Spades** (`spades.html`), **🃏 Teach Me Bid Whist** (`bidwhist.html`) and **🁫 Teach Me Dominoes** (`dominoes.html`):
  - **🎓 Teach Me to Play**: short step-by-step lessons with a "try it" question on each, then a practice hand with easy bots.
  - **🤖 Play the Bots**: you and a bot partner against two family bots (Easy, Medium or Hard).
  - **🌐 Play Online**: start a table and share the 4-letter code or link. Friends join from their own phones, and the host can tap two seats to swap partners. Empty seats get bots, and if someone leaves mid-game a bot holds their seat until they come back.
  - **🧑🏾‍🏫 The coach** explains every move: how to count your books when bidding, why a card wins a book, when to cut, why a domino play scores, and who's blocking whom. Turn it off in game to get a 💡 Hint button instead. Tapping a card or bone you can't play tells you why.
  - **Spades rules**: partnership, bags (10 = −100), Nil (±100), Boston, play to 200/300/500, an optional 🃏 Jokers & Deuces house rule.
  - **Bid Whist rules**: 54 cards with jokers, 12 each plus a 6-card kitty. Bid 3–7 ⬆️ Uptown / ⬇️ Downtown / 🚫 No Trump (No Trump beats a suit bid at the same number). The dealer is stuck if everybody passes. The winner takes the kitty, throws out 6 (they count as a book) and names trump. Big and Little Joker are the top trumps (worthless in No Trump). Score books over 6; set = lose your bid; No Trump doubles. Play to 5/7/11.
  - **Dominoes rules**: partners, double-six, 7 bones each, spinner, scoring by fives (Muggins), "Domino!" scores the other team's leftover pips rounded to 5, blocked games, play to 100/150/250.
- **🍔 Cookout** (`cookoutcards.html`): our own take on the match-the-color card game. Everybody plays for themselves against three bots or online.
  - Match the top card's color or number. The colors are 🌶️ Hot Sauce, 🌭 Mustard, 🥬 Collards and 🧃 Kool-Aid. The actions are 🚫 Not Today (skip), 🔁 Run It Back (reverse), 🍽️ Fix a Plate +2, 🌈 Big Mama's Choice (wild) and 🥔 Potato Salad +4.
  - **Down to one card? Hit 🔥 COOK!** If somebody hits 👀 CATCH 'EM first, you draw 2 (or 4 with the petty rule). You can call it early on your turn with 2 cards. **On your last card, holler 🍔 COOK-OUT!** Forget, and you draw 2 and the game keeps going. Bots call, forget and catch people too.
  - **🏠 House Rules screen before every game**, with presets 📜 Official, 🏠 House Party and 😈 Grown & Petty, plus 🎲 Shake It Up for a random set. The switches are the rules people argue about: stacking (off, +2 on +2, or +2s and +4s), draw 1 vs. draw till you can play, playing the drawn card, must-play, +4 only without a matching color (challengeable) vs. any time, going out on an action card, 7-0 (7 swaps hands, 0 passes everyone's hand), jump-in with an exact match, the COOK penalty (2 or 4), whether COOK-OUT is required, and first-one-out vs. 250 or 500 points. The lobby shows everyone the table's rules.
  - 6 lessons with the coach Aunt Dot, plus a full rules page. Sip Mode calls a sip for getting caught, forgetting COOK-OUT, eating a +6 or bigger stack, and losing a challenge.
- **Bots never feel the same twice.** Each table casts 3 bots from 8 photo characters plus 60 more names with freshly drawn faces. Each bot gets a personality that changes how it plays and talks: 🦈 plays to win, 🎲 bids big, 🧘🏾 cool and steady, 🐢 plays it safe, 🗣️ all mouth, 🍬 sweet as pie, 📻 old school, or 📣 hype man. Bold bots bid higher and play faster; careful ones bid lower. Table talk comes from large pools, and each device remembers the last 120 lines it heard, so lines don't repeat. Bots greet you, give you a friendly nudge if you take too long, cheer when their partner does well, and brag or take the loss at the end.
- **Simple by default.** Tap a card once to play it. If there's only one legal card, or a domino hand with nothing to play, the game plays it for you. A pulsing 👉 YOUR TURN shows when it's on you, and games are short by default (Spades to 200, Dominoes to 100, Bid Whist to 5). The main show now defaults to the Quick board (4×3) and a Short lineup, about 20 minutes.
- The code: `js/table/` (`spades.js`, `bidwhist.js` and `dominoes.js` and `cookout.js` hold the rules, bots and coach; `bots.js` holds the cast, personalities and table talk; `table.js` holds the lessons, lobby, online play and coach screen) and `js/quickplay.js`.

## 🔎 Question bank
1,330 questions. December 2026: 226 more, heavy on Gen Z (Doechii, GloRilla, Tyla, SZA, Abbott Elementary, Sha'Carri), Divine Nine, Florida and Orlando history (Eatonville, Parramore, Fort Mose, the Florida Classic), Winter Olympians, Name That Era, Emoji Decode, Majority Rules and Final Wager. New: a 🚗 **Rides & Car Culture** category (Houston slab, swangas, candy paint, lowriders, the Green Book, Wendell Scott, Bubba Wallace and more) and more Sports Legends. Quick Play remembers what you've seen and serves new questions first. In November 2026 every factual question was checked: fixed a few notes (Serena's record, Langston Hughes' age, a Grammy year), reworded two questions, and replaced 7 exact duplicates. Added a **Spades & Dominoes** category plus new questions in the thinner categories. Quick Play and Practice now shuffle answer positions like the main show does.

## ✅ Firebase is connected

This copy is already wired to the Firebase project **`generations-game`** (owner: your Google account). It has a Realtime Database (us-central1) with security rules, anonymous sign-in, and a web app. The keys are in `js/config.js`. Phones can join from anywhere as soon as the folder is online (step 3).

- The security rules (`database.rules.json`) are live. Only the host's browser can change the game, players can only send their own moves, and the Host Remote's answer key can't be listed or overwritten.
- Add **`?demo`** to any URL (e.g. `host.html?demo`) to test offline in one browser.

## 1. Try it right now (no setup)

Open `host.html?demo` to use **Local Demo Mode**. In demo mode, all players use tabs in **the same browser on the same computer**. That's good for testing, not for a real game night.

```bash
cd generations
python3 -m http.server 8000      # or: npx serve .
```
Open `http://localhost:8000/host.html`. Then open a few more tabs at `http://localhost:8000/play.html` and join with the room code.

> It must be opened through a web server (`http://…`), not by double-clicking the file (`file://…`).

---

## 2. Real game night: phones join from anywhere (Firebase, free)

This takes about 10 minutes, one time.

1. Go to **console.firebase.google.com** → **Add project** → name it `generations` (Analytics can be off).
2. **Build → Realtime Database → Create database.** Pick a location and start in **locked mode**.
3. Open the database's **Rules** tab. Paste in the contents of `database.rules.json` and click **Publish**.
4. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save.**
5. **Project settings (⚙️) → Your apps → Web (`</>`)**, then register the app (no Hosting needed). Copy the `firebaseConfig` values into **`js/config.js`**.
   - Make sure `databaseURL` is filled in. If it's missing, copy it from the top of the Realtime Database page (it looks like `https://generations-xxxx-default-rtdb.firebaseio.com`).
6. Put the site online (step 3 below). Open `host.html` on the TV, and everyone scans the QR code.

The free Spark plan allows 100 simultaneous connections, which is plenty for a family.

---

## 3. Put it online (GitHub Pages)

1. Create a repo, e.g. `etothesmith/generations`, and upload **everything in this folder** (keep the folder structure).
2. Go to **Settings → Pages → Source: Deploy from a branch → `main` / root → Save.**
3. After about a minute, the game is at `https://etothesmith.github.io/generations/`.
   - TV: `…/generations/host.html`
   - Phones: scan the QR code on the TV. It points to `…/play.html?room=CODE`.

Everything is bundled locally: the Firebase SDK, fonts and the QR code generator. There are no outside CDNs to get blocked.

---

## 4. How to host

**The front door.** `index.html` has two cards. **Join** (type a room code) and **Host**, where you choose **🎮 The game runs itself** (Auto-Host, recommended) or **🎙️ I'll host it**.

**Pre-show (both TV and phones show a step tracker):** 📱 Join → 📋 Warm-Up → 🗳️ Pick Games → 🥊 Settle a Beef → 👥 Teams.
- The first person to join is the **👑 Captain**. Their phone has Next/Back, format and length controls, so nobody has to stand at the TV. During play with Auto-Host, they also get **⏭ Keep it moving**.
- **Warm-Up** asks each phone the Family Survey questions one at a time, so the survey game has answers.
- **Pick Games:** everyone ranks their top 3 (3/2/1 points). The top vote-getters become the lineup, in order: Short = 5 games, Normal = 7, Long = 9.
- **Settle a Beef:** challenge anyone on a topic. If they accept, you're put on opposite teams and get a 3-question head-to-head; the winner's team gets **+300**.
- **Board size:** Quick (4×3), Standard (5×4) or Full (6×5). The top bar shows the progress and about how much time is left.
- **Remove a player:** ☰ More → 👥 Players → ✕ (tap twice). This is safe mid-game.
- **Phones:** the ⚙️ menu lets each player pick text size, Simple or Full layout, vibration, high contrast, tips and left-handed mode.

- Generations come from birth year: Elders (before 1965) · Gen X (1965–80) · Millennials (81–96) · Gen Z (97–2012) · Gen Alpha (2013+, grouped with Gen Z).
- Split options adapt to who showed up: **each generation its own team**, **Old Heads vs. Young Bucks**, **Grandparents & Grandkids vs. The Parents** (3+ generations), **Older Crew vs. Younger Crew** (by birth year), **Mixed families** (age-balanced draft), or **Random ×2/×3/×4**. You can switch splits again on the Teams screen.
- **🎓 Practice Run** plays every game once with its own practice questions (data/practice.json). Those never appear in real games, don't mark questions as seen and don't count toward a Season.
- Tap a player to move them to another team. Tap a team name to rename it.

**Round 1.** Click a tile. The question shows on the TV and on the phones, and buzzers unlock after a short read (or press **Open Buzzers**). Buzzing early gets a 1-second **false start** lockout.
- The winner of the buzz has **10 s** to tap a choice on their phone. For spoken answers, the host taps **✅ / ❌**.
- A miss opens a **5 s steal** for the other podium(s).
- **Family Huddle 📞:** 2 per team per game. It adds 15 s for the bench to help.
- **Card Check** misses get the **CARD REVOKED!** slam.
- The podium rotates after every question, so everybody plays.

**Round 2.** Each mini-game gets an intro card. **Skip Segment** skips one you don't want.
- **Family Survey:** needs at least 3 people to have answered a survey question on their phone (the lobby shows the count). Board tiles are tappable for the host: tap a hidden answer to award it (and erase the strike that just happened). **❌ Strike** (or `X`) gives a strike by hand. **👁 Peek** shows the whole board to the host.
- **Culture Charades:** **▶ Start Clock** for each team's actor, then **Time!** to end early, then **Next Team**.

**🎉 Party games (laughs, arguments, receipts).** These four mix into Round 2 and run Party Night:
- **Settle It!** A hot take hits the screen ("Raisins belong in potato salad"). Everybody votes **Agree / Disagree**. Then one player from each side gets **20 seconds** to argue. If nobody took a side, someone plays devil's advocate. Then everybody votes again. The side that **gains ground** wins its speaker's team **+200**.
- **Who in the Family…?** "Who's most likely to show up two hours late to the cookout?" Everybody votes for a player (not themselves). If you pick who the room picks, your team gets **+50**. The "winner" gets crowned on the TV.
- **Top That!** Everybody finishes a sentence on their phone. Answers show up anonymously, and everyone votes for the funniest (you can't vote for your own). Each vote is worth **+50**, and the room favorite gets **+100** more. The host can tap **🙈** on any answer to hide it (on the TV or the remote, which also shows who wrote what).
- **Two Truths & a Lie.** A rotating teller secretly types two true things and one lie on their phone. Everybody else votes on the lie. Catch it and your team gets **+50**. The teller's team gets **+50 for every person fooled**. Teammates can vote, but they don't score.

**Show format (lobby → Show).**
- **Classic Show** runs the Board, then the Remix, then the Final Wager.
- **Party Night** has no board. It's a long run of party games plus Mama Said, Charades, One's Gotta Go and more, then it crowns the champions.
- **Trivia Only** leaves out the four party games.
- **Games** chips switch any Round 2 game on or off.
- **Remix** Short / Normal / Long sets how many of each game you play.

**📺 Season mode (play for hours).** On the champions screen, tap **📺 Next Episode (same teams)**. Scores reset with fresh questions, and the **Season Standings** keep adding up wins and points by team name. It also shows in the lobby, with a **Reset season** button. New awards: 🎤 The Closer, 😂 Family Comedian, 🤥 Smooth Liar, 👑 Most Likely Legend.

**🏠 Playing from somewhere else.** Remote family join on their phone like everyone else (check "🏠 I'm playing from somewhere else"). Their phone shows the scores and the board, and they can pick tiles when their team is in control. **💬 Family Chat** (text + 30-second voice notes) pops up on the TV, and voice notes play out loud there (toggle with **🎤 Voice notes** on the TV). **📹 Video call:** anyone can join from the chat sheet; the TV's **📹 Video call** button shows their faces on the side of the screen (optionally sharing the laptop camera). Any screen can watch the live show at `host.html?watch=CODE`. Video is peer-to-peer WebRTC (best with up to about 6 cameras); for strict networks add a TURN server in `js/config.js`.

**🆕 Always different.** The TV remembers what it has already shown. Questions, survey prompts, charades clues and party prompts are dealt **unseen first** across game nights, and only repeat after you've used them all. Each new game picks a fresh board, weighted toward categories with the most unplayed questions. The lobby shows how many questions this TV hasn't played yet. When it runs low, **Start fresh** resets the history.

**Round 3.** Captains wager privately (from $0 up to their score, or up to $500 if behind) and then type an answer. The host judges each team's answer with ✅ / ❌, lowest score first.

**📱 Host Remote (recommended).** Tap **📱 Remote** on the TV and scan the QR with *your* phone. You can then run the whole show from your hand: pick board tiles, open buzzers, ✅/❌, skip, pause, award Family Survey answers, adjust scores, and judge the Final Wager. It also **shows you the answer privately** (plus the hidden ★ Family Wager tiles and the full survey board), so nobody sees it on the TV. Keep that QR to yourself.

**🎡 Sankofa Spin.** Every 6 board tiles, the team in control spins the prize wheel from its podium player's phone. Prizes: +200 · Double the next question · +1 Family Huddle · Cookout (+100 for every team) · +300 · Spin again.

**Host controls (bottom bar).** Next · ✅/❌ · Skip · 👁 Peek (shows the host the answer for ~2 s) · Pause · ± Scores (manual adjust for family debates) · Undo Last Points · Sound · End Game.

**Keyboard.** `Space`/`Enter` = Next / Open Buzzers · `C` = Correct · `X` = Wrong · `P` = Pause · `S` = Skip.

**If a phone sleeps or refreshes, it rejoins automatically as the same player.** If someone switches phones, they can join again with the **same name** and take back their seat.

---

**Host Remote.** Opens in **Simple** mode: one big button at the bottom for whatever's next, ✅/❌ when you judge, a 4-button sound pad (Applause, Ooooh, Drumroll, Airhorn), **⏱ +10s**, Pause and Skip. **⚙️ Full** adds score ± buttons, Undo and 4 more sounds. The TV keyboard has **T** (+10 s) and **Alt+1…8** (sound pad).

**Round 1 flow.** The TV and the picker's phone show **👉 YOUR PICK** (the controlling team's podium player). After a tile is picked, a **Ready?** card shows the value, category and the 4 steps; podium players tap **I'M READY** (it starts by itself after 20 s, or press Start). Each question shows a 5-step tracker: Ready · Read · Buzz · Answer · Reveal. The host bar shows **NOW** (what's happening), one big action button, and Pause / Auto-Host / **☰ More** (skip, peek, scores, undo, remote, chat, sound, end game).

**🎮 Auto-Host.** Turn it on in the lobby (or 🎮 Auto on the TV mid-game) and the show runs itself: segment cards, reveals, rounds and Final Wager reveals advance on their own, a random tile is picked if the team in control waits 14 s, Sing It! titles count unless they repeat, and typed Final Wager answers are checked against the answer list. Peek is hidden. **🤖 Add a bot** (Customize) fills empty seats with practice bots that play every game.

**Phones.** **Aa** turns on big text and buttons. Phones buzz and flash when an action is waiting for you, and stay awake during the show. Right answers tapped within 3 seconds earn a **⚡ Lightning** +$25.

## 5. Family Questions

In the lobby, tap **✏️ Family Questions**. You can add questions one by one, or **import JSON/CSV**.
- Use one of the 6 built-in categories to mix your questions in, **or** make your own category (e.g. *Family History*). Once it has at least 5 questions, it shows up in the lobby's **Board** picker.
- CSV columns: `category, value, generationEra, prompt, choiceA, choiceB, choiceC, choiceD, answer, culturalContext`
- Custom questions are saved in the host computer's browser. Use **Export** to back them up.

To edit the built-in bank, change `data/questions.json` (each entry has the fields `id, round, category, value, questionType, generationEra, difficulty, prompt, choices, answer, acceptAlso, culturalContext, needsReview`).

---

## 6. Art (Gemini)

See **`GEMINI_ART_PROMPTS.md`**. Drop the images into `assets/` with the listed filenames. Magenta backgrounds are removed and sprite sheets are cut automatically. Anything missing uses the built-in art.

## 7. Art & Animation Studio

Open **`studio.html`** (e.g. `…/generations/studio.html`). It shows every art slot, whether your Gemini image is loaded, the full icon sheet with names, a sound board, an avatar expression lab, and a button for every animation in the game (show open, round cards, stamps, crossover, buzzer shockwave, reactions, crowd). **`ANIMATION_SPEC.md`** lists every animation, what triggers it, how long it runs, and which art slot upgrades it.

## 8. Avatar swap (Money Moves / Smith's Classroom 2.0)

`js/avatar.js` → `renderAvatar(avatarData, expression, sizePx)` returns an HTML string. Replace its body with your layered-PNG renderer, using the same signature. Expressions used: `idle`, `focused`, `cheer`, `sweat`, `gasp`. The phone picker options live in `AVATAR_OPTIONS` in the same file.

---

## Files

```
index.html            landing page (Host / Join)
remote.html           📱 Host Remote (private answer key + every host button)
studio.html           Art & Animation Studio (preview art + trigger every animation)
ANIMATION_SPEC.md     every visual moment, its trigger and its art slot
host.html             big-screen host view
play.html             phone controller
js/engine.js          game rules, scoring, timers (runs on the host)
js/party.js           Party games (Settle It!, Who in the Family, Top That!, Two Truths) + Season mode
js/host.js            host screen UI + controls
js/play.js            phone UI
js/transport.js       Firebase + local demo sync
js/config.js          ← paste your Firebase keys here
js/avatar.js          layered SVG avatars (swap point)
js/assets.js          Gemini art loader (magenta keying + sheet slicing)
js/audio.js           synthesized sound effects (no audio files)
js/fx.js              confetti, stamp slam, shockwave, banners
js/editor.js          Family Questions editor
data/questions.json   question bank (917 questions)
data/practice.json    Practice Run questions and decks (kept out of real games)
how-to-play.html      10 swipeable slides (short version); rules.html = full rules
solo.html             🎮 Try the real show solo: TV + phone side by side, practice bots, Auto-Host on
js/autohost.js        Auto-Host (show runs itself so the host can play) + practice bots
learn.html            🎓 Practice Academy: solo, self-paced lessons for every game (js/learn.js)
UNIVERSAL_BLUEPRINT.md  build script for a culture-agnostic GENERATIONS engine (Culture Packs)
cookout.html          Invited to the Cookout side game (lane runner, art in assets/cookout/)
data/extras.json      Survey prompts, charades clues, hot takes, "most likely to" + Top That! prompts (edit freely)
database.rules.json   Firebase security rules
vendor/               bundled Firebase SDK + QR code generator
fonts/                Bungee + Outfit (SIL Open Font License)
assets/               put Gemini art here
```

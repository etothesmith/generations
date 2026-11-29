// ============================================================
// 🗺️ THE TOUR: a quick look at everything before you play.
// Opens from the front door's "Take the Tour" button (or index.html#tour).
// Swipe, tap the arrows, or use the keyboard.
// ============================================================
const SLIDES = [
  { k: 'WELCOME', title: 'Welcome to GENERATIONS', world: '#FFC23C', img: ['assets/tour/tv_question.webp'],
    pts: ['A family game show about Black culture & history, plus a whole card table.', 'Every generation gets questions from its own era, so Big Mama and the grandkids can both win.', 'This tour takes about a minute. Swipe or tap → to go on.'] },
  { k: 'THE SHOW', title: 'One TV, everybody\'s phones', world: '#FF7A1A', img: ['assets/tour/tv_lobby.webp', 'assets/tour/ph_warm.webp'],
    pts: ['Put the show on a TV or laptop and tap <b>Host</b>.', 'Everybody scans the code with their phone. <b>No app to download.</b>', 'The first person in is the <b>👑 Captain</b> and runs the show from their phone.', 'Turn on <b>🎮 The game runs itself</b>, and the host gets to play too.'] },
  { k: 'SETUP', title: 'Set it up together', world: '#14B8A6', img: ['assets/tour/ph_warm.webp'],
    pts: ['📋 <b>Warm-Up:</b> 3 quick questions on your phone (they become a game later!).', '🗳️ <b>Pick the Games:</b> everybody votes on what to play.', '🥊 <b>Settle a Beef:</b> call somebody out for a head-to-head.', '👥 <b>Teams:</b> by generation, Old School vs. New School… or ⚔️ Fellas vs. Ladies.'] },
  { k: 'ROUND 1', title: 'The Board', world: '#FF7A1A', img: ['assets/tour/tv_board.webp'],
    pts: ['Pick a category and a dollar amount.', 'Hit <b>Ready</b>, read along, then <b>buzz</b> on your phone.', 'Get it wrong and the other team can steal it.', 'Hidden 💰 Family Wagers let you bet big.'] },
  { k: 'ROUND 2', title: 'The Remix', world: '#FF3D8B', img: ['assets/tour/tv_question.webp'],
    pts: ['The games you voted for: Family Survey, Hot Takes, Name That Era, Sing It, Charades, Blitz and more.', 'Your phone always says what\'s happening <b>NOW</b> and what\'s <b>NEXT</b>.', 'Then the 🎯 <b>Final Wager</b> decides the champs.'] },
  { k: 'ON YOUR OWN', title: '⚡ Quick Play', world: '#FF5A4E', img: ['assets/tour/quickplay.webp', 'assets/tour/quickplay_ph.webp'],
    pts: ['Just you against three family bots. <b>About 8 minutes.</b>', 'Everybody answers at once, and the fastest right answer gets a ⚡ bonus.', 'Pick Chill, Normal or Spicy bots. It remembers what you\'ve seen.'], cta: [['quickplay.html', '⚡ Try Quick Play']] },
  { k: 'THE CARD TABLE', title: 'Spades · Bid Whist · Dominoes', world: '#3B2A8F', img: ['assets/tour/spades.webp', 'assets/tour/bidwhist_ph.webp', 'assets/tour/dominoes.webp'],
    pts: ['🎓 <b>Teach Me to Play:</b> short lessons with practice questions.', '🤖 Play the family bots: every bot has its own personality and mouth on them 😂', '🌐 Or start a table and send your people the code.', '🧑🏾‍🏫 The coach explains every move if you want.'], cta: [['spades.html', '♠️ Spades'], ['bidwhist.html', '🃏 Bid Whist'], ['dominoes.html', '🁫 Dominoes']] },
  { k: 'NEW CARD GAME', title: 'Cookout 🍔', world: '#E8412C', img: ['assets/tour/cookout.webp', 'assets/tour/cookout_ph.webp', 'assets/tour/cookout_rules.webp'],
    pts: ['🃏 Match the color or the number. Everybody for themselves.', '🔥 Down to one card? Hit <b>COOK!</b> before somebody catches you. Last card? Holler <b>COOK-OUT!</b>', '🏠 Stacking, 7-0, jump-in, draw till you play… every rule families argue about is a switch. Or hit 🎲 Shake It Up.', '🥔 Potato Salad +4, Big Mama\'s Choice, Fix a Plate +2 😂'], cta: [['cookoutcards.html', '🍔 Play Cookout']] },
  { k: 'PARTY ADD-ONS', title: '⚔️ Battle of the Sexes', world: '#2FA8FF', img: ['assets/tour/sexes.webp'],
    pts: ['When you join, tap <b>👨🏾 Team Fellas</b> or <b>👩🏾 Team Ladies</b> (or skip).', 'Then choose <b>⚔️ Battle of the Sexes</b> when the teams get made.', 'Anybody who skipped fills in the smaller side.'] },
  { k: 'GROWN FOLKS ONLY', title: '🥃 Grown Folks Sip Mode', world: '#3B2A8F', img: ['assets/tour/sip_tv.webp', 'assets/tour/sip_ph.webp'],
    pts: ['An <b>optional</b> add-on, 21+ only. The host turns it on.', 'Wrong answers, getting set, losing a steal… sip! Plus "Sip If…" cards and group actions.', 'Sips or shots, and a limit per person, then it switches you to water 💧', '<b>Please drink responsibly.</b> Water and soda always count. Never drink and drive.'] },
  { k: 'READY?', title: "Let's play!", world: '#FFC23C', img: [],
    pts: ['Got a TV and the family? <b>Host the show.</b>', 'Somebody else hosting? <b>Join with the code.</b>', 'By yourself? <b>Quick Play</b> or the <b>card table</b>.'], cta: [['host.html?auto=1', '📺 Host a Show'], ['play.html', '📱 Join a Show'], ['quickplay.html', '⚡ Quick Play'], ['spades.html', '🃏 Card Table']] },
];

let i = 0, el = null;
function render() {
  const s = SLIDES[i];
  el.style.setProperty('--tw', s.world);
  el.innerHTML = `<div class="tour-in">
    <div class="tour-top"><span class="tour-k">${s.k}</span><div class="tour-dots">${SLIDES.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}" data-go="${k}"></i>`).join('')}</div><button class="tour-x" data-x="1" aria-label="Close the tour">✕</button></div>
    <div class="tour-body">
      ${s.img.length ? `<div class="tour-imgs n${s.img.length}">${s.img.map((src) => `<img src="${src}" alt="" loading="lazy">`).join('')}</div>` : '<div class="tour-big">🎉</div>'}
      <div class="tour-card"><h2>${s.title}</h2><ul>${s.pts.map((p) => `<li>${p}</li>`).join('')}</ul>
        ${s.cta ? `<div class="tour-cta">${s.cta.map(([h, l]) => `<a class="btn" href="${h}">${l}</a>`).join('')}</div>` : ''}</div>
    </div>
    <div class="tour-nav"><button class="btn navy" data-prev="1" ${i === 0 ? 'disabled' : ''}>← Back</button><span class="tour-n">${i + 1} / ${SLIDES.length}</span>
      ${i < SLIDES.length - 1 ? '<button class="btn big" data-next="1">Next →</button>' : '<button class="btn big" data-x="1">Done ✓</button>'}</div>
  </div>`;
}
function go(n) { i = Math.max(0, Math.min(SLIDES.length - 1, n)); render(); }
export function openTour(start = 0) {
  i = start;
  el = document.createElement('div');
  el.className = 'tour';
  document.body.appendChild(el);
  render();
  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-x],[data-next],[data-prev],[data-go]');
    if (!t) return;
    if (t.dataset.x) return closeTour();
    if (t.dataset.next) return go(i + 1);
    if (t.dataset.prev) return go(i - 1);
    if (t.dataset.go) return go(+t.dataset.go);
  });
  let x0 = null;
  el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
  document.addEventListener('keydown', onKey);
  try { localStorage.setItem('gen-toured', '1'); } catch (e) { /* */ }
}
function onKey(e) { if (!el) return; if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'Escape') closeTour(); }
function closeTour() { if (el) el.remove(); el = null; document.removeEventListener('keydown', onKey); if (location.hash === '#tour') history.replaceState(null, '', location.pathname); }

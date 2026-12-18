// TURNABOUT engine — pure rules, no DOM, no canvas.
// Every card is two-ended: the red end is a SWORD, the blue end is a
// SHIELD. Upright on the table it defends with its shield value;
// rotated 180 degrees it attacks with its sword value. The numbers
// differ per card, so rotating is always a real decision.
//
// A duel: both duelists start at 24 life with a 48-card deck of
// two-ended cards and a hand of 5. Each clash, the rival's intent
// (their staged totals and dominant suit) is shown face-up before
// you commit. You stage 1-3 cards, rotate each one sword-up or
// shield-up, then CLASH. Damage is simultaneous: your sword total
// minus their shield total hits them, theirs minus yours hits you.
// Suits cycle Ember > Thorn > Tide > Ember: the dominant suit of
// the stronger side of the cycle earns +2. A pair of one suit among
// your staged cards earns +3, three in a run of sword values +5.
// First to 0 life loses; six rival duelists form the ladder.

export const SUITS = ['Ember', 'Thorn', 'Tide'];
export const BEATS = { Ember: 'Thorn', Thorn: 'Tide', Tide: 'Ember' };
export const START_LIFE = 24;
export const HAND_SIZE = 5;
export const DECK_SIZE = 48;

// Six rival duelists, gentle to treacherous. `cunning` is how often
// the printed intent lies (only the last two ever bluff, and the
// bluff is capped so a careful player can still counter it).
export const RIVALS = [
  { name: 'Pippa the Page', title: 'First Lesson', hue: 320, style: 'balanced', skill: 0.30, cunning: 0.00, life: 20,
    motto: 'Upright or upside-down, I can count both.' },
  { name: 'Bram Thornwick', title: 'The Hedge Knight', hue: 265, style: 'guardian', skill: 0.45, cunning: 0.00, life: 22,
    motto: 'Come through the hedge, if you can.' },
  { name: 'Sister Vex', title: 'Ember Confessor', hue: 350, style: 'aggressor', skill: 0.55, cunning: 0.00, life: 22,
    motto: 'Confess, or burn confessing.' },
  { name: 'The Tide Twins', title: 'Two Hands, One Deck', hue: 215, style: 'combo', skill: 0.65, cunning: 0.00, life: 24,
    motto: 'We finish each other\u2019s clashes.' },
  { name: 'Madame Roulette', title: 'The Painted Liar', hue: 290, style: 'trickster', skill: 0.72, cunning: 0.25, life: 24,
    motto: 'My intent? Darling, it is decorative.' },
  { name: 'THE TURNCOAT', title: 'Champion of the Upside-Down Court', hue: 20, style: 'champion', skill: 0.85, cunning: 0.35, life: 26,
    motto: 'Every card you own is already mine, turned.' },
];

// Deterministic PRNG so duels, tests and screenshots agree.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// One two-ended card. Sword and shield values are rolled apart on
// purpose: a great sword usually hides a poor shield and vice versa.
export function makeCard(rand, id) {
  const suit = SUITS[Math.floor(rand() * 3)];
  const sword = 1 + Math.floor(rand() * 6);            // 1..6
  const lean = rand();
  let shield;
  if (lean < 0.45) shield = Math.max(0, 9 - sword + Math.floor(rand() * 3) - 1);
  else shield = Math.floor(rand() * 7);                // 0..6
  shield = Math.max(0, Math.min(7, shield));
  return { id, suit, sword, shield };
}

export function makeDeck(rand, firstId = 0) {
  const deck = [];
  for (let i = 0; i < DECK_SIZE; i++) deck.push(makeCard(rand, firstId + i));
  // Fisher-Yates with the same stream: fully deterministic per seed.
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// A staged card is { card, rotated }. Totals include combo bonuses
// and are returned with the breakdown so the UI can print them.
export function totals(staged) {
  let sword = 0, shield = 0;
  const suits = {};
  for (const s of staged) {
    if (s.rotated) sword += s.card.sword; else shield += s.card.shield;
    suits[s.card.suit] = (suits[s.card.suit] || 0) + 1;
  }
  let combo = 0, comboName = '';
  // A combo is an attacking flourish: it only counts when at
  // least one staged card is actually turned sword-up.
  const attacking = staged.some((s) => s.rotated);
  const pairSuit = SUITS.find((su) => suits[su] >= 2);
  if (attacking && staged.length === 3) {
    const vals = staged.map((s) => s.card.sword).sort((a, b) => a - b);
    if (vals[1] === vals[0] + 1 && vals[2] === vals[1] + 1) {
      combo = 5; comboName = 'RUN OF THREE +5';
    }
  }
  if (attacking && !combo && pairSuit) { combo = 3; comboName = `${pairSuit.toUpperCase()} PAIR +3`; }
  let dominant = null, best = 0;
  for (const su of SUITS) if ((suits[su] || 0) > best) { best = suits[su]; dominant = su; }
  return { sword, shield, combo, comboName, dominant };
}

// Suit-cycle bonus: +2 to the side whose dominant suit beats the
// other's. Applied to that side's sword total in the clash.
export function suitBonus(mine, theirs) {
  if (!mine.dominant || !theirs.dominant) return 0;
  if (BEATS[mine.dominant] === theirs.dominant) return 2;
  if (BEATS[theirs.dominant] === mine.dominant) return -2;
  return 0;
}

// Resolve one clash. Returns damage both ways plus a readable log.
export function resolveClash(myStaged, foeStaged) {
  const me = totals(myStaged), foe = totals(foeStaged);
  const bonus = suitBonus(me, foe);
  const mySword = me.sword + me.combo + Math.max(0, bonus);
  const foeSword = foe.sword + foe.combo + Math.max(0, -bonus);
  const toFoe = Math.max(0, mySword - foe.shield);
  const toMe = Math.max(0, foeSword - me.shield);
  const lines = [];
  lines.push(`You: SWORD ${mySword} vs their SHIELD ${foe.shield} \u2192 ${toFoe} damage`);
  lines.push(`Them: SWORD ${foeSword} vs your SHIELD ${me.shield} \u2192 ${toMe} damage`);
  if (me.comboName) lines.push(`Your combo: ${me.comboName}`);
  if (foe.comboName) lines.push(`Their combo: ${foe.comboName}`);
  if (bonus > 0) lines.push(`${me.dominant} beats ${foe.dominant}: +2 to your sword`);
  if (bonus < 0) lines.push(`${foe.dominant} beats ${me.dominant}: +2 to their sword`);
  return { me, foe, bonus, mySword, foeSword, toFoe, toMe, lines };
}

// Rival AI: pick 1-3 cards and orientations by style and skill.
// Low skill plays near-random; high skill searches its best reply
// to a typical player stage. Deterministic given the rand stream.
export function rivalStage(hand, rival, rand, round) {
  const count = hand.length >= 3 && rand() < 0.75 ? 3 : Math.min(hand.length, 2);
  const scored = hand.map((card, i) => ({ card, i, power: Math.max(card.sword, card.shield) + rand() * (1 - rival.skill) * 6 }));
  scored.sort((a, b) => b.power - a.power);
  const picked = scored.slice(0, count).map((p) => p.card);
  // Search every orientation of the picked cards and keep the one
  // whose sword/shield balance fits this rival's personality.
  // Skill shrinks the noise, so late rivals guard when they should.
  const attackBias = { aggressor: 0.85, guardian: 0.25, balanced: 0.55, combo: 0.6, trickster: 0.6, champion: 0.65 }[rival.style] ?? 0.55;
  let best = null, bestScore = -Infinity;
  for (let mask = 0; mask < (1 << picked.length); mask++) {
    const staged = picked.map((card, i) => ({ card, rotated: Boolean(mask & (1 << i)) }));
    const t = totals(staged);
    const score = (t.sword + t.combo) * (0.6 + attackBias)
      + t.shield * (1.6 - attackBias)
      + rand() * (1 - rival.skill) * 14;
    if (score > bestScore) { bestScore = score; best = staged; }
  }
  return best;
}

// The intent the player is allowed to see. Honest rivals print the
// truth; cunning ones sometimes print a shifted total, capped at
// +/-3 so the counter-play stays possible.
export function printedIntent(foeStaged, rival, rand) {
  const t = totals(foeStaged);
  let sword = t.sword + t.combo, shield = t.shield, lying = false;
  if (rival.cunning > 0 && rand() < rival.cunning) {
    lying = true;
    const shift = 2 + Math.floor(rand() * 2);
    if (rand() < 0.5) sword = Math.max(0, sword - shift);
    else shield = Math.max(0, shield - shift);
  }
  return { sword, shield, dominant: t.dominant, count: foeStaged.length, lying };
}

// Full duel state. The UI drives it; tests simulate it headlessly.
export function newDuel(rivalIndex, seed) {
  const rival = RIVALS[rivalIndex];
  const rand = rng(seed);
  const myDeck = makeDeck(rand, 0);
  const foeDeck = makeDeck(rand, 1000);
  const state = {
    rivalIndex, rival, seed, round: 1,
    myLife: START_LIFE, foeLife: rival.life,
    myDeck, foeDeck, myDiscard: [], foeDiscard: [],
    myHand: myDeck.splice(0, HAND_SIZE),
    foeHand: foeDeck.splice(0, HAND_SIZE),
    staged: [], foeStaged: [], intent: null,
    log: [`${rival.name} \u2014 ${rival.title}`, `\u201C${rival.motto}\u201D`,
          'Stage 1\u20133 cards. Rotate = SWORD. Upright = SHIELD.'],
    phase: 'stage', winner: null, lastClash: null,
  };
  beginClash(state, rand);
  state.rand = rand;
  return state;
}

function drawUp(state, rand = state.rand) {
  while (state.myHand.length < HAND_SIZE && state.myDeck.length) state.myHand.push(state.myDeck.pop());
  while (state.foeHand.length < HAND_SIZE && state.foeDeck.length) state.foeHand.push(state.foeDeck.pop());
  // Empty deck: shuffle the discard back in so a duel can never
  // soft-lock and the cycle cannot be counted.
  const reshuffle = (deck, discard) => {
    const pile = discard.splice(0);
    for (let i = pile.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pile[i], pile[j]] = [pile[j], pile[i]];
    }
    return pile;
  };
  if (!state.myDeck.length && state.myDiscard.length) {
    state.myDeck = reshuffle(state.myDeck, state.myDiscard);
    while (state.myHand.length < HAND_SIZE && state.myDeck.length) state.myHand.push(state.myDeck.pop());
  }
  if (!state.foeDeck.length && state.foeDiscard.length) {
    state.foeDeck = reshuffle(state.foeDeck, state.foeDiscard);
    while (state.foeHand.length < HAND_SIZE && state.foeDeck.length) state.foeHand.push(state.foeDeck.pop());
  }
}

export function beginClash(state, rand = state.rand) {
  drawUp(state, rand);
  state.staged = [];
  state.foeStaged = rivalStage(state.foeHand, state.rival, rand, state.round);
  state.intent = printedIntent(state.foeStaged, state.rival, rand);
  state.phase = 'stage';
}

// Commit the player's staged cards. Mutates state; returns result.
export function commitClash(state) {
  if (!state.staged.length) return null;
  const result = resolveClash(state.staged, state.foeStaged);
  state.foeLife -= result.toFoe;
  state.myLife -= result.toMe;
  state.lastClash = result;
  state.log = [...result.lines, ...state.log].slice(0, 9);
  for (const s of state.staged) {
    state.myHand = state.myHand.filter((c) => c.id !== s.card.id);
    state.myDiscard.push(s.card);
  }
  for (const s of state.foeStaged) {
    state.foeHand = state.foeHand.filter((c) => c.id !== s.card.id);
    state.foeDiscard.push(s.card);
  }
  state.round += 1;
  if (state.foeLife <= 0 && state.myLife > 0) { state.winner = 'you'; state.phase = 'over'; }
  else if (state.myLife <= 0 && state.foeLife > 0) { state.winner = 'foe'; state.phase = 'over'; }
  else if (state.myLife <= 0 && state.foeLife <= 0) {
    state.winner = state.myLife >= state.foeLife ? 'you' : 'foe';
    state.phase = 'over';
  } else {
    beginClash(state);
  }
  return result;
}

// Headless auto-player for tests: stage the three strongest cards,
// rotate to out-damage the printed intent while keeping a shield.
export function autoStage(state) {
  const sorted = [...state.myHand].sort((a, b) =>
    Math.max(b.sword, b.shield) - Math.max(a.sword, a.shield));
  const picked = sorted.slice(0, 3);
  state.staged = picked.map((card, i) => ({
    card,
    rotated: i < 2 ? card.sword >= 4 : card.shield < card.sword,
  }));
  return state.staged;
}

export function simulateDuel(rivalIndex, seed, maxRounds = 60) {
  const state = newDuel(rivalIndex, seed);
  let rounds = 0;
  while (state.phase !== 'over' && rounds < maxRounds) {
    autoStage(state);
    commitClash(state);
    rounds++;
  }
  return { winner: state.winner, rounds, myLife: state.myLife, foeLife: state.foeLife };
}

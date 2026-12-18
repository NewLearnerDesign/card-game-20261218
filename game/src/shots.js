// Screenshot states, built only from reachable game states:
// real duels from the engine, played forward with the auto-player
// or staged by hand from the cards actually dealt.

import { newDuel, autoStage, commitClash } from './engine.js';

// Find a seed whose opening hand can stage a dramatic clash:
// two strong swords and one strong shield, against Sister Vex.
function coverDuel() {
  for (let seed = 1; seed < 4000; seed++) {
    const s = newDuel(2, seed);
    const hand = [...s.myHand];
    const swords = hand.filter((c) => c.sword >= 6);
    const shield = hand.find((c) => c.shield >= 5 && !swords.includes(c));
    if (swords.length >= 2 && shield && s.intent.sword >= 6) {
      // play three honest clashes first so the cover is round 4,
      // life totals dented, log full, discard pile alive
      for (let r = 0; r < 3; r++) { autoStage(s); commitClash(s); }
      if (s.phase === 'over' || s.myLife < 9 || s.foeLife < 8) continue;
      if (s.intent.shield < 3 || s.intent.sword < 8) continue;
      const h2 = [...s.myHand];
      const sw2 = h2.filter((c) => c.sword >= 5);
      const sh2 = h2.find((c) => c.shield >= 4 && !sw2.includes(c));
      if (sw2.length < 2 || !sh2) continue;
      s.staged = [
        { card: sw2[0], rotated: true },
        { card: sh2, rotated: false },
        { card: sw2[1], rotated: true },
      ];
      return s;
    }
  }
  throw new Error('no cover seed found');
}

function playedDuel(rivalIndex, wantWinner) {
  for (let seed = 1; seed < 4000; seed++) {
    const s = newDuel(rivalIndex, seed * 7919);
    let guard = 0;
    while (s.phase !== 'over' && guard++ < 60) { autoStage(s); commitClash(s); }
    if (s.winner === wantWinner && s.round >= 5) return s;
  }
  throw new Error('no end seed found');
}

export function applyShot(n) {
  if (n === 1) return { screen: 'duel', state: coverDuel() };
  if (n === 2) return { screen: 'title', cleared: [true, true, false, false, false, false], clearedCount: 2 };
  if (n === 3) return { screen: 'end', state: playedDuel(2, 'you') };
  return { screen: 'end', state: playedDuel(5, 'foe') };
}

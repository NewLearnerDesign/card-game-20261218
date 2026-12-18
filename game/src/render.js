// TURNABOUT render — title, duel table, win and loss screens.
// The duel table is built around one readable decision: three
// staged cards in the middle, some of them turned upside-down,
// with the SWORD and SHIELD totals printed huge beside them.

import {
  W, H, INK, CREAM, SWORD_RED, SHIELD_BLUE, GOLD, SUIT_STYLE,
  rr, text, paintRoom, paintSuit, paintCard, paintPortrait,
  paintPile, paintLifeBar,
} from './art.js';
import { RIVALS, totals, suitBonus, START_LIFE } from './engine.js';

export const LAYOUT = {
  handY: 524, handW: 128, handH: 176, handGap: 14,
  stagedY: 366, stagedW: 104, stagedH: 146,
  foeStagedY: 150, foeW: 104, foeH: 146,
  clashBtn: { x: 1046, y: 470, w: 218, h: 92 },
  startBtn: { x: 490, y: 606, w: 300, h: 72 },
  nextBtn: { x: 490, y: 586, w: 300, h: 72 },
};

function panel(ctx, x, y, w, h, fill = 'rgba(24,6,32,0.82)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,181,46,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
}

function bigButton(ctx, b, label, sub, hot) {
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  if (hot) { g.addColorStop(0, '#ffd23e'); g.addColorStop(1, '#ff8a1e'); }
  else { g.addColorStop(0, '#8a7a9e'); g.addColorStop(1, '#5c4d70'); }
  ctx.fillStyle = 'rgba(10,2,14,0.5)';
  rr(ctx, b.x + 4, b.y + 6, b.w, b.h, 18); ctx.fill();
  ctx.fillStyle = g;
  rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 14 : 0),
    label.length > 10 ? 32 : 40, INK);
  if (sub) text(ctx, sub, b.x + b.w / 2, b.y + b.h / 2 + 24, 17, 'rgba(42,16,48,0.85)');
}

function suitCycle(ctx, x, y, scale = 1) {
  const order = ['Ember', 'Thorn', 'Tide'];
  order.forEach((suit, i) => {
    const cx = x + i * 74 * scale;
    ctx.fillStyle = 'rgba(253,243,216,0.12)';
    ctx.beginPath(); ctx.arc(cx, y, 27 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = SUIT_STYLE[suit].color; ctx.lineWidth = 2.5; ctx.stroke();
    paintSuit(ctx, suit, cx, y, 17 * scale);
    text(ctx, suit.toUpperCase(), cx, y + 40 * scale, 14 * scale, CREAM);
    if (i < 2) text(ctx, '>', cx + 37 * scale, y, 26 * scale, GOLD);
  });
}

// ------------------------------------------------------------- title
export function drawTitle(ctx, view) {
  paintRoom(ctx, 300);
  // fanned example cards behind the title: one upright, one turned
  paintCard(ctx, { suit: 'Ember', sword: 6, shield: 2 }, 84, 150, 168, 236, { rotated: true });
  paintCard(ctx, { suit: 'Tide', sword: 3, shield: 7 }, 1028, 150, 168, 236, {});
  text(ctx, 'TURNED =', 168, 416, 24, GOLD);
  text(ctx, 'SWORD 6', 168, 446, 30, '#ff8a7a');
  text(ctx, 'UPRIGHT =', 1112, 416, 24, GOLD);
  text(ctx, 'SHIELD 7', 1112, 446, 30, '#9db9ff');

  text(ctx, 'TURNABOUT', 640, 108, 104, CREAM);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(360, 162); ctx.lineTo(920, 162); ctx.stroke();
  text(ctx, 'Every card is a sword upside-down and a shield upright.', 640, 192, 25, GOLD);
  text(ctx, '48 two-ended cards  ·  6 rival duelists  ·  24 life  ·  rotate to attack', 640, 230, 20, CREAM);

  // the ladder of six rivals
  panel(ctx, 300, 256, 680, 196);
  text(ctx, 'THE UPSIDE-DOWN COURT — SIX DUELS', 640, 284, 21, GOLD);
  RIVALS.forEach((rival, i) => {
    const cx = 372 + i * 108;
    const beaten = view.cleared && view.cleared[i];
    paintPortrait(ctx, rival, i, cx, 348, 42);
    if (beaten) {
      ctx.fillStyle = 'rgba(20,60,30,0.55)';
      ctx.beginPath(); ctx.arc(cx, 348, 42, 0, Math.PI * 2); ctx.fill();
      text(ctx, '\u2713', cx, 348, 44, '#7dff9a');
    }
    const short = ['PIPPA', 'BRAM', 'VEX', 'TWINS', 'ROULETTE', 'TURNCOAT'][i];
    text(ctx, short, cx, 408, 16, CREAM);
    text(ctx, `${rival.life} LIFE`, cx, 430, 14, 'rgba(253,243,216,0.75)');
  });

  panel(ctx, 300, 466, 680, 122);
  text(ctx, 'HOW A CLASH WORKS', 640, 490, 19, GOLD);
  text(ctx, 'Rival intent is face-up. Stage 1\u20133 cards, rotate each one:', 640, 518, 19, CREAM);
  text(ctx, 'turned card attacks with its red SWORD end, upright guards', 640, 544, 19, CREAM);
  text(ctx, 'with its blue SHIELD end. Pair +3 · run of three +5 · suit beats +2.', 640, 570, 19, CREAM);

  bigButton(ctx, LAYOUT.startBtn, view.clearedCount ? 'CONTINUE DUEL' : 'START DUEL', 'click or press Enter', true);
  text(ctx, 'Mouse: click card to stage · right-click / R to rotate · Enter = CLASH', 640, 700, 17, 'rgba(253,243,216,0.85)');
}

// -------------------------------------------------------------- duel
export function drawDuel(ctx, view) {
  const s = view.state;
  paintRoom(ctx, s.rival.hue);

  // ---- top bar: rival identity + life | intent | rival hand
  panel(ctx, 12, 10, 470, 92);
  paintPortrait(ctx, s.rival, s.rivalIndex, 62, 56, 40);
  text(ctx, s.rival.name.toUpperCase(), 116, 34, 25, CREAM, 'left');
  text(ctx, s.rival.title, 116, 58, 16, GOLD, 'left');
  paintLifeBar(ctx, 116, 72, 250, s.foeLife, s.rival.life, '', SWORD_RED);

  panel(ctx, 494, 10, 300, 92, 'rgba(90,10,40,0.88)');
  text(ctx, `RIVAL INTENT — ROUND ${s.round}`, 644, 32, 18, GOLD);
  text(ctx, `\u2694 ${s.intent.sword}`, 572, 68, 42, '#ff8a7a');
  text(ctx, `\u26E8 ${s.intent.shield}`, 672, 68, 42, '#9db9ff');
  if (s.intent.dominant) paintSuit(ctx, s.intent.dominant, 752, 68, 20);
  if (s.rival.cunning > 0) text(ctx, 'may be lying\u2026', 644, 94, 14, 'rgba(253,243,216,0.8)');

  text(ctx, 'RIVAL HAND', 1138, 24, 16, CREAM);
  s.foeHand.forEach((card, i) => {
    paintCard(ctx, card, 952 + i * 62, 36, 56, 78, { faceDown: true });
  });

  // ---- banner: the one decision, printed huge
  ctx.fillStyle = 'rgba(16,4,22,0.85)';
  rr(ctx, 268, 112, 744, 34, 10); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'ROTATE = SWORD  ·  UPRIGHT = SHIELD', 640, 130, 26, CREAM);

  // ---- rival staged cards (face-up: the intent made flesh)
  // Honest rivals stage face-up. A lying intent hides the stage,
  // so the bluff cannot simply be counted off the cards.
  text(ctx, s.intent.lying ? 'THEIR STAGE — HIDDEN?' : 'THEIR STAGE', 640, 158, 16, 'rgba(253,243,216,0.85)');
  const foeTotalW = s.foeStaged.length * LAYOUT.foeW + (s.foeStaged.length - 1) * 16;
  s.foeStaged.forEach((st, i) => {
    paintCard(ctx, st.card, 640 - foeTotalW / 2 + i * (LAYOUT.foeW + 16),
      LAYOUT.foeStagedY + 12, LAYOUT.foeW, LAYOUT.foeH,
      { rotated: st.rotated, faceDown: s.intent.lying });
  });

  // ---- totals strip: the clash arithmetic, thumbnail-readable
  const mine = totals(s.staged);
  const bonus = s.staged.length ? suitBonus(mine, totals(s.foeStaged)) : 0;
  const mySword = mine.sword + mine.combo + Math.max(0, bonus);
  panel(ctx, 276, 314, 728, 50, 'rgba(16,4,22,0.9)');
  text(ctx, `YOUR SWORD ${mySword}`, 438, 340, 29, '#ff8a7a');
  text(ctx, `THEIR SHIELD ${s.intent.shield}`, 852, 340, 29, '#9db9ff');
  const dmg = Math.max(0, mySword - s.intent.shield);
  text(ctx, s.staged.length ? (dmg > 0 ? `→ ${dmg} DMG` : 'BLOCKED') : 'vs',
    640, 340, 24, dmg > 0 && s.staged.length ? GOLD : CREAM);

  // ---- my staged cards
  if (!s.staged.length) {
    ctx.strokeStyle = 'rgba(253,243,216,0.45)'; ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 7]);
    for (let i = 0; i < 3; i++) {
      rr(ctx, 640 - (3 * LAYOUT.stagedW + 2 * 18) / 2 + i * (LAYOUT.stagedW + 18),
        LAYOUT.stagedY, LAYOUT.stagedW, LAYOUT.stagedH, 14); ctx.stroke();
    }
    ctx.setLineDash([]);
    text(ctx, 'click hand cards to stage them here', 640, LAYOUT.stagedY + 73, 20, 'rgba(253,243,216,0.8)');
  } else {
    const totalW = s.staged.length * LAYOUT.stagedW + (s.staged.length - 1) * 18;
    s.staged.forEach((st, i) => {
      paintCard(ctx, st.card, 640 - totalW / 2 + i * (LAYOUT.stagedW + 18),
        LAYOUT.stagedY, LAYOUT.stagedW, LAYOUT.stagedH,
        { rotated: st.rotated, glow: st.rotated ? SWORD_RED : SHIELD_BLUE });
    });
  }

  // ---- left column: clash log + my life + piles
  panel(ctx, 12, 112, 244, 356);
  text(ctx, 'CLASH LOG', 134, 136, 19, GOLD);
  s.log.slice(0, 8).forEach((line, i) => {
    const words = String(line).split(' ');
    let row = '', rows = [];
    for (const w of words) {
      if ((row + ' ' + w).trim().length > 25) { rows.push(row.trim()); row = w; }
      else row += ' ' + w;
    }
    rows.push(row.trim());
    rows.slice(0, 2).forEach((r, j) => {
      text(ctx, r, 26, 166 + i * 38 + j * 17, 14.5, i === 0 ? '#ffffff' : 'rgba(253,243,216,0.82)', 'left', 600);
    });
  });
  panel(ctx, 12, 478, 244, 84);
  text(ctx, 'YOU — THE TURNABOUT', 26, 500, 17, CREAM, 'left');
  paintLifeBar(ctx, 26, 522, 118, s.myLife, START_LIFE, '', '#2ee66b');
  paintPile(ctx, 30, 578, s.myDeck.length, 'YOUR DECK');
  paintPile(ctx, 140, 578, s.myDiscard.length, 'DISCARD',
    s.myDiscard[s.myDiscard.length - 1] || null);

  // ---- right column: suit cycle, combo readout, CLASH
  panel(ctx, 1024, 150, 244, 150);
  text(ctx, 'SUIT CYCLE +2', 1146, 174, 18, GOLD);
  suitCycle(ctx, 1072, 222, 0.92);
  text(ctx, 'Ember>Thorn>Tide>Ember', 1146, 282, 15, 'rgba(253,243,216,0.85)');
  panel(ctx, 1024, 312, 244, 140);
  text(ctx, 'YOUR STAGE', 1146, 336, 18, GOLD);
  text(ctx, `\u2694 SWORD ${mySword}`, 1146, 370, 28, '#ff8a7a');
  text(ctx, `\u26E8 SHIELD ${mine.shield}`, 1146, 404, 28, '#9db9ff');
  text(ctx, mine.comboName || 'pair +3 · run +5', 1146, 434, 16,
    mine.comboName ? GOLD : 'rgba(253,243,216,0.75)');
  bigButton(ctx, LAYOUT.clashBtn, 'CLASH!', s.staged.length ? 'Enter — commit stage' : 'stage a card first',
    s.staged.length > 0);
  text(ctx, 'right-click / R rotates', 1155, 586, 16, 'rgba(253,243,216,0.85)');
  text(ctx, `duel ${s.rivalIndex + 1} of 6 · round ${s.round}`, 1155, 612, 16, 'rgba(253,243,216,0.85)');

  // ---- my hand, big and readable
  const handTotalW = s.myHand.length * LAYOUT.handW + (s.myHand.length - 1) * LAYOUT.handGap;
  const handX = 640 - handTotalW / 2;
  s.myHand.forEach((card, i) => {
    const staged = s.staged.some((st) => st.card.id === card.id);
    const lift = view.hoverHand === i && !staged ? -14 : 0;
    paintCard(ctx, card, handX + i * (LAYOUT.handW + LAYOUT.handGap),
      LAYOUT.handY + lift, LAYOUT.handW, LAYOUT.handH,
      { dim: staged, glow: staged ? GOLD : null });
    if (staged) text(ctx, 'STAGED', handX + i * (LAYOUT.handW + LAYOUT.handGap) + LAYOUT.handW / 2,
      LAYOUT.handY - 14, 18, GOLD);
    text(ctx, String(i + 1), handX + i * (LAYOUT.handW + LAYOUT.handGap) + LAYOUT.handW / 2,
      LAYOUT.handY + LAYOUT.handH + 14, 16, 'rgba(253,243,216,0.8)');
  });
}

// --------------------------------------------------------- win / loss
export function drawEnd(ctx, view) {
  const s = view.state;
  const won = s.winner === 'you';
  paintRoom(ctx, won ? 320 : 260);
  // a fan of turned cards behind the verdict
  const fan = [
    { suit: 'Ember', sword: 6, shield: 1 }, { suit: 'Thorn', sword: 6, shield: 4 },
    { suit: 'Tide', sword: 5, shield: 7 }, { suit: 'Ember', sword: 6, shield: 6 },
    { suit: 'Thorn', sword: 6, shield: 2 },
  ];
  fan.forEach((card, i) => {
    ctx.save();
    ctx.translate(640 + (i - 2) * 150, 470);
    ctx.rotate((i - 2) * 0.16);
    paintCard(ctx, card, -75, -105, 150, 210, { rotated: i % 2 === 0, dim: !won });
    ctx.restore();
  });
  paintPortrait(ctx, s.rival, s.rivalIndex, 640, 168, 74);
  text(ctx, won ? 'DUEL WON!' : 'DUEL LOST', 640, 292, 84, won ? GOLD : '#ff8a7a');
  text(ctx, won
    ? `${s.rival.name} bows to the Turnabout.`
    : `${s.rival.name} keeps the court — this time.`, 640, 342, 27, CREAM);
  panel(ctx, 440, 368, 400, 92);
  text(ctx, `YOUR LIFE ${Math.max(0, s.myLife)}   ·   THEIR LIFE ${Math.max(0, s.foeLife)}`, 640, 396, 24, '#ffffff');
  text(ctx, `settled in ${s.round - 1} clashes · duel ${s.rivalIndex + 1} of 6`, 640, 430, 19, 'rgba(253,243,216,0.85)');
  if (won && s.rivalIndex >= 5) {
    text(ctx, 'CHAMPION OF THE UPSIDE-DOWN COURT!', 640, 500, 34, GOLD);
    bigButton(ctx, LAYOUT.nextBtn, 'PLAY AGAIN', 'the court reshuffles', true);
  } else {
    bigButton(ctx, LAYOUT.nextBtn, won ? 'NEXT DUEL' : 'REMATCH',
      won ? `next: ${RIVALS[s.rivalIndex + 1].name}` : 'same rival, fresh deck', true);
  }
  text(ctx, 'Enter to continue · T for title', 640, 700, 17, 'rgba(253,243,216,0.85)');
}

export function draw(ctx, view) {
  if (view.screen === 'title') drawTitle(ctx, view);
  else if (view.screen === 'end') drawEnd(ctx, view);
  else drawDuel(ctx, view);
}

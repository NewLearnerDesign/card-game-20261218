// TURNABOUT art — every pixel is drawn here, no images.
// Palette: deep plum felt, cream card stock, vermilion swords,
// indigo shields. Deliberately not the green-and-gold lane table
// every other card game paints.

export const W = 1280, H = 720;
export const INK = '#2a1030';
export const CREAM = '#fdf3d8';
export const SWORD_RED = '#e63b2e';
export const SHIELD_BLUE = '#2e5fe6';
export const GOLD = '#ffb52e';

export const SUIT_STYLE = {
  Ember: { color: '#ff7a1a', dark: '#b34a00', glyph: 'flame' },
  Thorn: { color: '#c94fd8', dark: '#7d2387', glyph: 'thorn' },
  Tide: { color: '#22b8d8', dark: '#0e6e86', glyph: 'wave' },
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// The plum salon: radial felt, damask diamonds, hanging lanterns,
// a chequered rug strip along the bottom. Dense everywhere so no
// screenshot has an empty span wider than one object.
export function paintRoom(ctx, hue = 300) {
  const g = ctx.createRadialGradient(640, 330, 120, 640, 360, 900);
  g.addColorStop(0, `hsl(${hue} 55% 30%)`);
  g.addColorStop(0.55, `hsl(${hue} 60% 19%)`);
  g.addColorStop(1, `hsl(${hue} 65% 10%)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // damask diamond lattice
  ctx.strokeStyle = 'rgba(255,214,150,0.10)';
  ctx.lineWidth = 2;
  for (let x = -720; x < W + 720; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 720, 720); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 720, 0); ctx.lineTo(x, 720); ctx.stroke();
  }
  for (let y = 36; y < H; y += 72) for (let x = 36; x < W; x += 72) {
    ctx.fillStyle = 'rgba(255,214,150,0.13)';
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  }
  // hanging lanterns with glow
  for (const [lx, ly, s] of [[90, 70, 1], [240, 44, 0.7], [1040, 44, 0.7], [1190, 70, 1], [640, 36, 0.55]]) {
    const glow = ctx.createRadialGradient(lx, ly + 26 * s, 4, lx, ly + 26 * s, 90 * s);
    glow.addColorStop(0, 'rgba(255,190,80,0.5)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 90 * s, ly - 60 * s, 180 * s, 200 * s);
    ctx.strokeStyle = 'rgba(20,8,24,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#ffcf6e';
    rr(ctx, lx - 16 * s, ly, 32 * s, 48 * s, 12 * s); ctx.fill();
    ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx - 16 * s, ly + 16 * s); ctx.lineTo(lx + 16 * s, ly + 16 * s);
    ctx.moveTo(lx - 16 * s, ly + 32 * s); ctx.lineTo(lx + 16 * s, ly + 32 * s); ctx.stroke();
  }
  // chequered rug along the bottom edge
  for (let x = 0; x < W; x += 64) {
    ctx.fillStyle = (x / 64) % 2 ? 'rgba(253,243,216,0.16)' : 'rgba(230,59,46,0.20)';
    ctx.fillRect(x, H - 26, 64, 26);
  }
}

// Suit glyphs drawn as bold shapes, readable at thumbnail size.
export function paintSuit(ctx, suit, x, y, s) {
  const st = SUIT_STYLE[suit];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = st.color; ctx.strokeStyle = st.dark; ctx.lineWidth = 0.09;
  if (st.glyph === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(0.55, -0.35, 0.8, 0.1, 0.62, 0.55);
    ctx.bezierCurveTo(0.45, 0.95, -0.45, 0.95, -0.62, 0.55);
    ctx.bezierCurveTo(-0.8, 0.1, -0.4, -0.3, -0.18, -0.62);
    ctx.bezierCurveTo(-0.05, -0.35, 0.12, -0.3, 0.16, -0.55);
    ctx.bezierCurveTo(0.1, -0.8, 0.02, -0.9, 0, -1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath(); ctx.ellipse(0, 0.45, 0.26, 0.4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (st.glyph === 'thorn') {
    ctx.beginPath();
    ctx.moveTo(0, -1); ctx.lineTo(0.34, 0.1); ctx.lineTo(0.95, -0.25);
    ctx.lineTo(0.42, 0.42); ctx.lineTo(0.62, 1); ctx.lineTo(0, 0.55);
    ctx.lineTo(-0.62, 1); ctx.lineTo(-0.42, 0.42); ctx.lineTo(-0.95, -0.25);
    ctx.lineTo(-0.34, 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6c6ff';
    ctx.beginPath(); ctx.arc(0, 0.05, 0.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.lineWidth = 0.34; ctx.lineCap = 'round'; ctx.strokeStyle = st.color;
    for (const dy of [-0.5, 0.05, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(-0.95, dy);
      ctx.bezierCurveTo(-0.45, dy - 0.55, -0.1, dy + 0.35, 0.35, dy - 0.1);
      ctx.bezierCurveTo(0.6, dy - 0.35, 0.8, dy - 0.2, 0.95, dy - 0.45);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function swordIcon(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.PI / 4);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -1); ctx.lineTo(0.18, -0.55); ctx.lineTo(0.12, 0.35);
  ctx.lineTo(-0.12, 0.35); ctx.lineTo(-0.18, -0.55); ctx.closePath(); ctx.fill();
  ctx.fillRect(-0.42, 0.35, 0.84, 0.16);
  ctx.fillRect(-0.09, 0.51, 0.18, 0.34);
  ctx.beginPath(); ctx.arc(0, 0.95, 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function shieldIcon(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -0.95); ctx.lineTo(0.75, -0.65); ctx.lineTo(0.75, 0.1);
  ctx.bezierCurveTo(0.75, 0.65, 0.4, 0.9, 0, 1.05);
  ctx.bezierCurveTo(-0.4, 0.9, -0.75, 0.65, -0.75, 0.1);
  ctx.lineTo(-0.75, -0.65); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, -0.95); ctx.lineTo(0.75, -0.65); ctx.lineTo(0.75, 0.1);
  ctx.bezierCurveTo(0.75, 0.65, 0.4, 0.9, 0, 1.05); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// One two-ended card face. Top half vermilion = SWORD end with its
// attack value; bottom half indigo = SHIELD end with its guard
// value; suit medallion in the middle. When `rotated`, the whole
// card is drawn upside-down so the sword end sits at the bottom,
// exactly as it would lie on the table — plus a gold turn arrow.
export function paintCard(ctx, card, x, y, w, h, opts = {}) {
  const { rotated = false, dim = false, glow = null, faceDown = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  // A rotated card swaps its ends — shield on top, sword at the
  // bottom — but its numerals stay upright so a turned 6 can never
  // be misread as a 9 at thumbnail size.
  // drop shadow
  ctx.fillStyle = 'rgba(10,2,14,0.45)';
  rr(ctx, 5, 7, w, h, 14); ctx.fill();
  if (faceDown) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#7a1f6e'); g.addColorStop(1, '#3d0f4d');
    ctx.fillStyle = g; rr(ctx, 0, 0, w, h, 14); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,150,0.5)'; ctx.lineWidth = 2;
    rr(ctx, 9, 9, w - 18, h - 18, 10); ctx.stroke();
    // the turnabout spiral: two arrows chasing each other
    ctx.strokeStyle = GOLD; ctx.lineWidth = w * 0.07; ctx.lineCap = 'round';
    for (const flip of [0, Math.PI]) {
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(flip);
      ctx.beginPath(); ctx.arc(0, 0, w * 0.26, -0.4, 2.2); ctx.stroke();
      const ax = Math.cos(2.2) * w * 0.26, ay = Math.sin(2.2) * w * 0.26;
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(ax + w * 0.16, ay + w * 0.05);
      ctx.lineTo(ax - w * 0.05, ay - w * 0.14);
      ctx.lineTo(ax - w * 0.02, ay + w * 0.16);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }
  // card stock
  ctx.fillStyle = CREAM; rr(ctx, 0, 0, w, h, 14); ctx.fill();
  ctx.save(); rr(ctx, 0, 0, w, h, 14); ctx.clip();
  // sword end vermilion, shield end indigo; rotated swaps them
  const topIsSword = !rotated;
  const gTop = ctx.createLinearGradient(0, 0, 0, h / 2);
  if (topIsSword) { gTop.addColorStop(0, '#ff5a3c'); gTop.addColorStop(1, SWORD_RED); }
  else { gTop.addColorStop(0, '#4d7dff'); gTop.addColorStop(1, SHIELD_BLUE); }
  ctx.fillStyle = gTop; ctx.fillRect(0, 0, w, h / 2);
  const gBot = ctx.createLinearGradient(0, h / 2, 0, h);
  if (topIsSword) { gBot.addColorStop(0, SHIELD_BLUE); gBot.addColorStop(1, '#1b3fa8'); }
  else { gBot.addColorStop(0, SWORD_RED); gBot.addColorStop(1, '#b81f14'); }
  ctx.fillStyle = gBot; ctx.fillRect(0, h / 2, w, h / 2);
  // chevron teeth where the two ends meet
  ctx.fillStyle = CREAM;
  for (let cx = 0; cx < w; cx += w / 5) {
    ctx.beginPath();
    ctx.moveTo(cx, h / 2 - h * 0.045); ctx.lineTo(cx + w / 10, h / 2 + h * 0.045);
    ctx.lineTo(cx + w / 5, h / 2 - h * 0.045); ctx.closePath(); ctx.fill();
  }
  if (dim) { ctx.fillStyle = 'rgba(30,8,36,0.45)'; ctx.fillRect(0, 0, w, h); }
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  rr(ctx, 0, 0, w, h, 14); ctx.stroke();
  if (glow) { ctx.strokeStyle = glow; ctx.lineWidth = 6; rr(ctx, -3, -3, w + 6, h + 6, 16); ctx.stroke(); }
  // values stay upright in whichever end they now occupy
  const big = Math.round(w * 0.52);
  const topVal = topIsSword ? card.sword : card.shield;
  const botVal = topIsSword ? card.shield : card.sword;
  text(ctx, String(topVal), w * 0.30, h * 0.20, big, '#ffffff');
  if (topIsSword) swordIcon(ctx, w * 0.74, h * 0.20, w * 0.20, '#ffe08a');
  else shieldIcon(ctx, w * 0.74, h * 0.20, w * 0.20, '#bcd4ff');
  text(ctx, topIsSword ? 'SWORD' : 'SHIELD', w * 0.5, h * 0.365,
    Math.round(w * 0.145), 'rgba(255,255,255,0.92)');
  text(ctx, String(botVal), w * 0.70, h * 0.80, big, '#ffffff');
  if (topIsSword) shieldIcon(ctx, w * 0.26, h * 0.80, w * 0.20, '#bcd4ff');
  else swordIcon(ctx, w * 0.26, h * 0.80, w * 0.20, '#ffe08a');
  text(ctx, topIsSword ? 'SHIELD' : 'SWORD', w * 0.5, h * 0.635,
    Math.round(w * 0.145), 'rgba(255,255,255,0.92)');
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.185, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  paintSuit(ctx, card.suit, w / 2, h / 2, w * 0.145);
  ctx.restore();
  if (rotated) {
    // gold turn arrow outside the card so the rotation reads even
    // at thumbnail size
    ctx.save();
    ctx.translate(x + w + 4, y + h / 2);
    ctx.strokeStyle = GOLD; ctx.fillStyle = GOLD; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 17, -2.4, 1.2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, 14); ctx.lineTo(2, 20); ctx.lineTo(12, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// Rival portrait medallion: a masked duellist face in their hue,
// with hat / horns / crown variants per ladder position.
export function paintPortrait(ctx, rival, index, x, y, r) {
  const hue = rival.hue;
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.2, 0, 0, r * 1.15);
  g.addColorStop(0, `hsl(${hue} 75% 62%)`);
  g.addColorStop(1, `hsl(${hue} 70% 30%)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(3, r * 0.07); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.clip();
  // shoulders / coat
  ctx.fillStyle = `hsl(${hue} 55% 22%)`;
  ctx.beginPath(); ctx.ellipse(0, r * 1.05, r * 0.85, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.moveTo(-r * 0.22, r * 0.55); ctx.lineTo(0, r * 1.0); ctx.lineTo(r * 0.22, r * 0.55);
  ctx.lineTo(r * 0.1, r * 0.42); ctx.lineTo(-r * 0.1, r * 0.42); ctx.closePath(); ctx.fill();
  // face
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 0.42, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
  // domino mask
  ctx.fillStyle = INK;
  rr(ctx, -r * 0.44, -r * 0.30, r * 0.88, r * 0.30, r * 0.14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(-r * 0.19, -r * 0.15, r * 0.085, r * 0.06, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(r * 0.19, -r * 0.15, r * 0.085, r * 0.06, 0, 0, Math.PI * 2); ctx.fill();
  // grin
  ctx.strokeStyle = '#8a3b2e'; ctx.lineWidth = Math.max(2.5, r * 0.05); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, r * 0.16, r * 0.20, 0.25, Math.PI - 0.25); ctx.stroke();
  // headgear per rival
  ctx.fillStyle = `hsl(${hue} 60% 26%)`;
  if (index === 0) { // page cap
    ctx.beginPath(); ctx.ellipse(0, -r * 0.52, r * 0.46, r * 0.24, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-r * 0.46, -r * 0.56, r * 0.92, r * 0.09);
  } else if (index === 1) { // thorn horns
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * r * 0.30, -r * 0.48); ctx.lineTo(s * r * 0.78, -r * 0.95);
      ctx.lineTo(s * r * 0.52, -r * 0.34); ctx.closePath(); ctx.fill();
    }
  } else if (index === 2) { // ember hood
    ctx.beginPath(); ctx.ellipse(0, -r * 0.34, r * 0.56, r * 0.5, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    paintSuit(ctx, 'Ember', 0, -r * 0.72, r * 0.2);
  } else if (index === 3) { // twin wave crest
    ctx.strokeStyle = '#22b8d8'; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.5);
    ctx.bezierCurveTo(-r * 0.2, -r * 0.95, r * 0.1, -r * 0.3, r * 0.5, -r * 0.7);
    ctx.stroke();
  } else if (index === 4) { // roulette wide hat
    ctx.beginPath(); ctx.ellipse(0, -r * 0.5, r * 0.85, r * 0.2, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 0.42, r * 0.34, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = GOLD; ctx.fillRect(-r * 0.42, -r * 0.62, r * 0.84, r * 0.1);
  } else { // the Turncoat crown, worn upside-down
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.42); ctx.lineTo(-r * 0.5, -r * 0.85); ctx.lineTo(-r * 0.25, -r * 0.58);
    ctx.lineTo(0, -r * 0.92); ctx.lineTo(r * 0.25, -r * 0.58); ctx.lineTo(r * 0.5, -r * 0.85);
    ctx.lineTo(r * 0.5, -r * 0.42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SWORD_RED;
    ctx.beginPath(); ctx.arc(0, -r * 0.5, r * 0.09, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// A fanned stack for deck / discard piles with a count badge.
export function paintPile(ctx, x, y, count, label, faceCard = null) {
  for (let i = 2; i >= 0; i--) {
    if (faceCard && i === 0) paintCard(ctx, faceCard, x - i * 4, y - i * 4, 74, 104, { dim: true });
    else paintCard(ctx, { suit: 'Ember', sword: 0, shield: 0 }, x - i * 4, y - i * 4, 74, 104, { faceDown: true });
  }
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x + 66, y - 6, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, String(count), x + 66, y - 5, 21, '#ffffff');
  text(ctx, label, x + 37, y + 122, 16, CREAM);
}

export function paintLifeBar(ctx, x, y, w, life, maxLife, label, color) {
  text(ctx, label, x, y - 16, 17, CREAM, 'left');
  ctx.fillStyle = 'rgba(16,4,20,0.75)';
  rr(ctx, x, y, w, 26, 8); ctx.fill();
  const frac = Math.max(0, Math.min(1, life / maxLife));
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, color); g.addColorStop(1, GOLD);
  ctx.fillStyle = g;
  if (frac > 0) { rr(ctx, x + 3, y + 3, (w - 6) * frac, 20, 6); ctx.fill(); }
  ctx.strokeStyle = 'rgba(253,243,216,0.7)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, 26, 8); ctx.stroke();
  // heart pips
  for (let i = 0; i < Math.min(13, Math.ceil(maxLife / 2)); i++) {
    const px = x + 14 + i * ((w - 28) / 12);
    ctx.fillStyle = i * 2 < life ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.save(); ctx.translate(px, y + 13); ctx.scale(0.62, 0.62);
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-11, -3, -6, -11, 0, -5);
    ctx.bezierCurveTo(6, -11, 11, -3, 0, 7);
    ctx.fill(); ctx.restore();
  }
  text(ctx, `${Math.max(0, life)} LIFE`, x + w + 12, y + 14, 24, '#ffffff', 'left');
}

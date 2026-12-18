// TURNABOUT main — input, campaign flow, canvas scaling.
// Mouse: click a hand card to stage it, click a staged card (or
// right-click / press R) to rotate it, CLASH button or Enter to
// commit. Keys 1-5 stage/unstage, T returns to title, M mutes.

import { newDuel, commitClash, RIVALS } from './engine.js';
import { draw, LAYOUT } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const view = {
  screen: 'title',
  state: null,
  cleared: [false, false, false, false, false, false],
  clearedCount: 0,
  hoverHand: -1,
};
let rivalIndex = 0;
let seedCounter = (Date.now() % 100000) + 1;

function startDuel(index) {
  rivalIndex = index;
  view.state = newDuel(index, seedCounter * 2654435761 + index * 97);
  seedCounter += 1;
  view.screen = 'duel';
  render();
}

function render() { draw(ctx, view); }

function toggleStage(handIndex) {
  const s = view.state;
  if (!s || view.screen !== 'duel') return;
  const card = s.myHand[handIndex];
  if (!card) return;
  const at = s.staged.findIndex((st) => st.card.id === card.id);
  if (at >= 0) { s.staged.splice(at, 1); sfx.unstage(); }
  else if (s.staged.length < 3) {
    // Default orientation: attack when the sword end is stronger.
    s.staged.push({ card, rotated: card.sword > card.shield });
    sfx.stage();
  }
  render();
}

function rotateStaged(stagedIndex) {
  const s = view.state;
  if (!s || !s.staged[stagedIndex]) return;
  s.staged[stagedIndex].rotated = !s.staged[stagedIndex].rotated;
  sfx.rotate();
  render();
}

function clash() {
  const s = view.state;
  if (!s || view.screen !== 'duel' || !s.staged.length) return;
  const result = commitClash(s);
  sfx.clash(result ? result.toFoe : 0);
  if (result && result.toMe > 0) sfx.hurt();
  if (s.phase === 'over') {
    view.screen = 'end';
    if (s.winner === 'you') {
      view.cleared[s.rivalIndex] = true;
      view.clearedCount = view.cleared.filter(Boolean).length;
      sfx.win();
    } else sfx.lose();
  }
  render();
}

function advance() {
  if (view.screen === 'title') {
    const next = view.cleared.findIndex((c) => !c);
    startDuel(next === -1 ? 0 : next);
  } else if (view.screen === 'end') {
    const s = view.state;
    if (s.winner === 'you' && s.rivalIndex < RIVALS.length - 1) startDuel(s.rivalIndex + 1);
    else if (s.winner === 'you') { view.cleared = view.cleared.map(() => false); view.clearedCount = 0; startDuel(0); }
    else startDuel(s.rivalIndex);
  } else clash();
}

// Canvas coordinates from a mouse event, accounting for CSS scaling.
function pos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function inBox(p, b) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }

function handIndexAt(p) {
  const s = view.state;
  if (!s) return -1;
  const totalW = s.myHand.length * LAYOUT.handW + (s.myHand.length - 1) * LAYOUT.handGap;
  const x0 = 640 - totalW / 2;
  for (let i = 0; i < s.myHand.length; i++) {
    const x = x0 + i * (LAYOUT.handW + LAYOUT.handGap);
    if (p.x >= x && p.x <= x + LAYOUT.handW && p.y >= LAYOUT.handY - 16 && p.y <= LAYOUT.handY + LAYOUT.handH) return i;
  }
  return -1;
}

function stagedIndexAt(p) {
  const s = view.state;
  if (!s || !s.staged.length) return -1;
  const totalW = s.staged.length * LAYOUT.stagedW + (s.staged.length - 1) * 18;
  const x0 = 640 - totalW / 2;
  for (let i = 0; i < s.staged.length; i++) {
    const x = x0 + i * (LAYOUT.stagedW + 18);
    if (p.x >= x && p.x <= x + LAYOUT.stagedW && p.y >= LAYOUT.stagedY && p.y <= LAYOUT.stagedY + LAYOUT.stagedH) return i;
  }
  return -1;
}

canvas.addEventListener('mousemove', (event) => {
  const p = pos(event);
  const hi = view.screen === 'duel' ? handIndexAt(p) : -1;
  if (hi !== view.hoverHand) { view.hoverHand = hi; render(); }
  canvas.style.cursor = hi >= 0 || stagedIndexAt(p) >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const p = pos(event);
  if (view.screen === 'title') { if (inBox(p, LAYOUT.startBtn)) advance(); return; }
  if (view.screen === 'end') { if (inBox(p, LAYOUT.nextBtn)) advance(); return; }
  if (inBox(p, LAYOUT.clashBtn)) { clash(); return; }
  const si = stagedIndexAt(p);
  if (si >= 0) { rotateStaged(si); return; }
  const hi = handIndexAt(p);
  if (hi >= 0) toggleStage(hi);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (view.screen !== 'duel') return;
  const p = pos(event);
  const si = stagedIndexAt(p);
  if (si >= 0) rotateStaged(si);
  else if (view.state.staged.length) rotateStaged(view.state.staged.length - 1);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'enter' || key === ' ') { event.preventDefault(); advance(); }
  else if (key === 't') { view.screen = 'title'; render(); }
  else if (key === 'm') { sfx.toggleMute(); }
  else if (key === 'r' && view.screen === 'duel' && view.state.staged.length) {
    rotateStaged(view.state.staged.length - 1);
  } else if (/^[1-5]$/.test(key) && view.screen === 'duel') {
    toggleStage(Number(key) - 1);
  }
});

render();

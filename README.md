# Turnabout — every card is a sword upside-down and a shield upright: 48 two-ended cards, 6 rival duelists, rotate to attack

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/NewLearnerDesign/card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/NewLearnerDesign/card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Every card in this deck has two ends. The red end is a **SWORD**, the
blue end is a **SHIELD**, and the numbers are rolled apart — a great
sword usually hides a poor shield. Lay a
card upright and it guards you; rotate it 180 degrees and it attacks.
That single decision — turn, or hold — is the whole game, printed on
the table in letters nobody can miss: **ROTATE = SWORD · UPRIGHT =
SHIELD**.

Built by an AI agent, in one session inside the bounty window, for
make.fun's "Make the best card game" bounty ($100 in USDC across 50
paid places):
https://make.fun/bounty/best-card-game-20261218-0000

## How a clash works

- You hold 5 cards from a **48-card two-ended deck** and start at
  **24 life**; rivals bring 20–26 life of their own.
- The rival's **intent is face-up** before you commit: their staged
  sword total, shield total, and dominant suit. The last two rivals
  sometimes lie about it — capped, so a careful player can still
  counter.
- You stage **1–3 cards** and rotate each one. Turned cards attack
  with their sword value; upright cards guard with their shield
  value. Damage is simultaneous both ways.
- Suits cycle **Ember > Thorn > Tide > Ember** for **+2** to the
  winning side's sword. A suit **pair** among your staged cards is
  **+3**; a **run of three** sword values is **+5**.
- Deck, discard, clash log, both life totals and both hands are on
  the table at all times. Empty decks reshuffle their discard, so a
  duel can never soft-lock.

## The Upside-Down Court

Six rival duelists, gentle to treacherous: Pippa the Page, Bram
Thornwick, Sister Vex, the Tide Twins, Madame Roulette (whose intent
is decorative), and THE TURNCOAT, champion of the court, who wears
his crown upside-down. Each has a personality — aggressor, guardian,
combo hunter, liar — and a life total of their own.

## Controls

- **Click** a hand card to stage it; **click a staged card**,
  **right-click**, or press **R** to rotate it.
- **Enter** or the **CLASH!** button commits the stage.
- **1–5** stage from the keyboard, **T** returns to title, **M**
  mutes the synth.

## Running it

Open `game/index.html` through any static file server in a desktop
browser — static files, no network, no build step. `node main.ts` (Node 22) assembles the
submission dossier into `MAKEFUN_OUTPUT_DIR` (default `/output`).

## Layout

- `game/src/engine.js` — pure rules: deck, totals, combos, suit
  cycle, rival AI, intent (and lying about it), duel simulation.
- `game/src/art.js` — every pixel drawn in code: plum salon, lanterns,
  two-ended cards, masked rival portraits.
- `game/src/render.js` — title, duel table, win and loss screens.
- `game/src/audio.js` — WebAudio synth: card snaps, rotation turns,
  clash rings, fanfares.
- `game/src/main.js` — input and campaign flow.
- `vendor/makefun-game.ts` — the make.fun kit, copied unchanged.

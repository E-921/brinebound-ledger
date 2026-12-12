# Brinebound Ledger

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/E-921/brinebound-ledger/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/E-921/brinebound-ledger/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a flooded archive. You are the tide-clerk,
the harbour owes you 13 floors of back pay, and the Auditor of Low Water
is reading the ledger aloud at the top. Entry for the
[make.fun roguelike deckbuilder bounty](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).

The twist is Brine. Cards pile Brine stacks on an enemy; the stacks bite
for 1 damage each at the start of its turn, before it acts, then drop by
one. Payoff cards read the stack count instead: Cash the Tide deals
3 plus 2 per Brine, Foreclosure deals 6 plus 3 per Brine and clears the
stack, Salt Harvest turns total Brine into Block. Build the stack, cash
it before it drains, and read the intent pill above each enemy so you
know whether this is a turn to attack or a turn to hide behind Wax Seals.

## What is in the run

12 floors of branching rooms (battle, elite, rest, shop, event), then the
Auditor on floor 13. 31 cards across starter, common, uncommon and rare, 13 enemy
types counting 2 elites and the boss, 10 relics, 5 event rooms. After
each fight you draft 1 of 3 cards or skip; elites drop a relic as well.
HP, gold, deck and relics carry room to room, and a seed string rebuilds
the same harbour every time.

Combat runs on 3 Energy and a 5-card hand. Enemies telegraph exact
numbers (ATK 7 x2, BLOCK 14, SOGGY x2), Soggy cards clog your discard,
Weak and Frail cut damage and Block by a quarter, and the boss turns a
page at half health and raises its own interest.

## Run it

Needs Node.js 22.18 or later for the local server; the game itself is
plain static files with no build step and no network requests.

```
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Any static file
server pointed at `game/` works too.

Hand the entry in the way the grader does:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes
`out/dossier.json`.

## Controls

Click a card to play it; attacks then ask you to pick an enemy. Keys 1-9
play the hand left to right, E or Space ends the turn, Esc cancels a
target or closes a panel, D shows the deck, M mutes the synthesised
sound. A seed typed on the title screen (or `?seed=...` in the URL)
replays the same map, drafts and intents.

## Layout

`game/src/` splits the game by job: `rng.js` (seeded randomness),
`cards.js` (the 31-card pool), `enemies.js` (roster and intents),
`relics.js`, `map-gen.js` (the branching chart), `combat.js` (turns,
energy, Brine), `events.js` (events, drafts, shop stock), `run.js`
(persistent run state), `art.js` (every figure drawn as SVG shapes),
`hud.js` (top bar and card face), `render.js` (screens), `input.js`
(keyboard and clicks), `audio.js` (WebAudio blips, no audio files) and
`main.js` (wiring and flow). No libraries, no image files, no fonts to
fetch; the whole game is the files in this repository.

MIT licensed; see `LICENSE`.

# Brass & Brine — Cards of the Sunken Vault

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/tacty/brass-brine-1218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/tacty/brass-brine-1218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original card duel for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).
Referral code: `kwg9khhh`.

Below the harbour sleeps a vault of brass, guarded by its Keeper. Duel him
card against card over 12 rounds: read the suit cycle
(TIDE › EMBER › THORN › STAR › TIDE, +2 power), spend ◆ energy on each
card's cost, trigger SURGE / GUARD / MEND / PIERCE abilities, and drain the
Keeper's 20 ♥ before he drains yours.

## Play

Open `game/index.html` in a desktop browser — static files, no network.
Click a card (or press 1–5), then CLASH (Enter). Resting banks energy and
heals 1, but the Keeper strikes free.

## Layout

- `game/index.html` — table, panels, overlays and all styling
- `game/src/config.js` — suits, card names, abilities, tuning
- `game/src/deck.js` — deck building, seeded shuffle, clash arithmetic
- `game/src/ai.js` — the Vault Keeper's heuristic and taunts
- `game/src/audio.js` — WebAudio synth effects
- `game/src/render.js` — cards, life bars, hands, battle log
- `game/src/main.js` — duel state machine, input, screenshot scenes
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` via `vendor/makefun-game.ts`

Screenshot scenes: `?shot=battle`, `?shot=title`, `?shot=win`, `?shot=loss`.

MIT licensed. All names, art (CSS-drawn cards) and sounds are original.

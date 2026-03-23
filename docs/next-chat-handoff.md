# Next Chat Handoff

## Project Direction
- Keep modular architecture:
  - logic in `systems/*`
  - content/data in `data/*`
  - UI composition in `ui/*`
  - orchestration in `game.js`
- Avoid expanding monolithic logic in `game.js`.

## Core Runtime Structure
- State: `core/state.js`
- Run flow / node advance: `core/gameLoop.js`
- Combat + enemy AI: `systems/combatSystem.js`, `systems/enemySystem.js`
- Enemy intent UI text: `systems/enemyIntentSystem.js`
- Reward generation: `systems/rewardSystem.js`
- Blessings: `systems/blessingSystem.js`
- UI cache/render: `ui/dom.js`, `ui/render.js`

## Important Data Files
- Cards: `data/card-config.js`
- Blessings + relic defs extension: `data/blessing-config.js`
- Enemies (HP + behavior config): `data/enemies.js`
- Event ids/pools: `data/eventDefs.js`
- Probability tuning: `data/probabilities.js`

## Major Features Implemented

### Character / Deck / Rewards
- Character select before first blessing.
- Warrior starter deck is active.
- Post-combat card reward now supports:
  - normal / elite / boss source profiles
  - upgraded card chance (config-driven)
- Added warrior cards:
  - `heavyStrike`, `jealousy`, `boomerang`, `bloodletting`, `championMight`

### Battle Reward Flow UI
- Victory now enters a **battle loot frame** in selection area.
- Loot frame has:
  - card reward entry button
  - relic reward entry button (if any)
  - skip options
- Card reward UI has explicit skip button.
- When loot is fully resolved (take/skip), flow continues to next node.

### Route Generation
- Route length is fixed at 9 nodes.
- Fixed nodes:
  - index 0: blessing
  - index -2: camp
  - index -1: boss
- Elite can only appear at index -3 or -4.
- At least 2 normal nodes guaranteed.
- Event node has chance to become normal battle.

### Enemies
- Enemy base data and behavior config are now in `data/enemies.js`.
- `systems/enemySystem.js` and `systems/enemyIntentSystem.js` interpret that config.
- Elite enemies:
  - `witheredToad`
  - `lihuabird`
- Elite encounter selection now prefers unseen elites first (like normals).

### Enemy Mechanics Added
- Withered Toad:
  - wither card injection pattern
  - spreading effect on unblocked damage
- Lihuabird:
  - threshold-based strength drop + pending heal
  - departing flower status interactions
- Diablo:
  - during sleep adds `drowsy` to discard each enemy turn
  - `drowsy` left in hand at turn end adds weak next turn start

### Status / Curse / Keywords
- Added keyword scaffolding:
  - `void`
  - `arcaneKindling`
- `void`: auto-exhaust from hand at end turn.
- `arcaneKindling`: requires exhausting valid fuel card before play.
- Added curse/status cards:
  - `withered`
  - `departingFlower`
  - `drowsy`
  - `fracture`
  - `rot`

### Blessings
- New blessings:
  - upgrade 3 cards + gain `fracture`
  - purge 2 cards + gain `rot`
- Blessing deck picker now supports multi-pick count.

### UX polish
- Battle start toast exists as horizontal bar in arena frame and fades out.
- Camp text updated to "go to next node" (not forced boss wording).

## Probability Centralization
All major probability knobs are now in `data/probabilities.js`:
- route node weights
- event->battle conversion chance
- reward rarity weights by source
- upgraded reward chance
- rare event chance
- well failure chance

## Known Caveats / Watch Areas
- `game.js` is still large and contains orchestration + some runtime glue.
- Some card effects still depend on runtime checks in `game.js` (`discardEntireHand` callback logic, etc.).
- Enemy behavior became data-driven, but special-state transitions still partly hardcoded in `game.js` damage handling.

## Suggested Next Steps
- Continue extracting `game.js` glue into systems:
  - battle loot flow system
  - hand curse end-turn processor
  - battle intro toast trigger hooks
- Further data-drive apple borer unit stats/actions from `data/enemies.js`.
- Optional: unify all tuneable constants into `data/probabilities.js` or a `data/tuning.js`.


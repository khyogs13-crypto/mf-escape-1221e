# TIDELATCH — every lock you open lets the sea in

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/khyogs13-crypto/mf-escape-1221e/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/khyogs13-crypto/mf-escape-1221e/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Entered in [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) on make.fun.

You are locked in a lighthouse keeper's tide-cellar. The door has **3 locks** —
brass key, keypad, symbol wheels — and the room's bargain is the twist:
**every lock you open lets the sea surge in +12%**, on top of a tide that never
stops rising. Crack the chain in the right order, bail and drain to buy time,
and decide whether the optional gold sextant is worth the water.

**1 ROOM · 3 DOOR LOCKS · 14 HOTSPOTS · 7 TOOLS · 9 CLUES · 3 ENDINGS** — every
count is real in the code (`COUNTED_CONTENT` in `game/src/config.js`, `HOTSPOTS`
in `hotspots.js`, `ITEMS` in `inventory.js`, `CLUES` in `puzzles.js`).

## How it meets the brief

- **One room in a single frame** — porthole, chalkboard, stopped clock, painting
  over a dial safe, bookshelf, desk, rug, crate, sluice valve, fuse box and the
  three-lock door are all visible at once; close-ups dim the room behind them.
- **Two or three locks** — the door's brass-key lock, 4-digit keypad and
  3 symbol wheels, each labelled LOCKED/OPEN on the door itself.
- **A clue hidden in plain sight** — restore power, switch the keeper lamp to
  UV, and the keypad code `4·8·1·6` glows on the blank wall.
- **A keypad and dials** — door keypad, three symbol wheels (gull-wave-moon,
  from the chalk rhyme), and a 3-dial safe whose code reads off the stopped
  clock (7:25) and the tide chart (high tide 9): 7-2-9.
- **An inventory of what you have found** — seven labelled tool slots
  (screwdriver, glass fuse, oil can, brass key, crank handle, bucket, gold
  sextant), selected by click or keys 1–7.
- **Clues that chain** — rug → screwdriver → drawer → fuse → power → UV digits;
  painting stripes → book order → brass key; clock + tide chart → safe → crank →
  oiled valve drains the room. A 9-entry clue journal (J) records every find.
- **Feel and polish** — every click answers (synthesised WebAudio, no files),
  lock surges shake the room and splash, hints unlock only after 40s without
  progress (3 tiers per stage), objective and message panels always name the
  next link, tide gauge + countdown show the threat.
- **3 endings** — flooded, escaped, or escaped with the gold sextant.

## Run it

Static files, no build step, no network: open `game/index.html` in a desktop
browser, or `node serve.ts` and visit the printed localhost address.
Mouse to search and use tools; keys 1–7 select, B bails, H hints, J journal,
M mutes, Esc closes a close-up. Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` and writes `dossier.json` via the vendored
`vendor/makefun-game.ts` (kit copy, unchanged).

## Measured test results

Headless Chromium (1280×720) full playthrough by real clicks: title → rug →
drawer → fuse box → UV lamp → painting → books in stripe order → brass key →
safe dials 7-2-9 → crank → crate sextant → bucket → oil/crank/drain valve →
key lock → keypad 4816 → symbol wheels gull-wave-moon → pull door →
**golden ending**, all 7 tools held. **Zero console errors.** Screenshots are
real renders via `?shot=cover|door|safe|end` presets: 130,332 / 96,995 /
80,304 / 91,004 bytes, each 1280×720 JPEG (under the 256 KiB cap).
`node main.ts` writes a valid `dossier.json` (14 source files, 61,621 bytes).

## Limits

One room by design; the tide is forgiving early (about 9–10 minutes before
lock surges) so the chain can be learned, and bailing/valve drains can extend
a run. Art is original canvas drawing and emoji glyphs; sound is synthesised.

<sub>Entered on [make.fun](https://make.fun/?ref=kn9de2q1&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>

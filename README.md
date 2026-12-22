# The Night Archivist
[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/BziizB/night-archivist-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/BziizB/night-archivist-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An original single-room escape game built for the make.fun escape-room bounty. You are the night archivist locked in a lamplit archive room after hours. Find the clue hidden in plain sight, work the grandfather clock, crack the safe, and turn the door's moon dials in the right order to get out.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). Mouse and keyboard both work: click objects in the room, use the inventory bar at the bottom, and use Tab / arrow keys / Enter for keyboard play.

Three locks chain in order:

1. The painting's moon and clock clue tells you where to set the grandfather clock hands. The drawer opens with a brass key and a note.
2. The note's riddle points at the bookshelf. The first letters of the right books spell the safe's four-digit code. Inside: a second key and a moon-phase card.
3. Use both keys and set the door dials in the moon-phase order to escape. The ending screen shows your time and a rating.

Stuck? After 60 seconds without progress, or three wrong tries on a lock, the room offers a progressive hint.

## Build

No build step and no network requests: `game/` is plain static files. To preview locally:

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

To produce the submission dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Sound is synthesized with WebAudio (no audio files). The room is a perspective, moonlit archive with hand-drawn SVG architecture, layered props, animated light, and inspectable flavor details. All art is drawn in the game's own source under `game/src/`.

## License

MIT — see `LICENSE`.

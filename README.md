# The Cartographer's Last Light — Escape Room

![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/yiyirosilah0/best-escape-room-game-20261221-1600/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/yiyirosilah0/best-escape-room-game-20261221-1600/reward.svg)

A one-room escape game built for the
[make.fun escape room bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

A storm has cut the harbour lamp and the keeper's door is held by **three
locks**: a four-digit **keypad**, three **symbol dials** (sun, moon, wave,
star), and a heavy **brass key**. Everything you need is in the single frame —
and every clue is hidden in plain sight: the circled bearings on the nautical
chart, the three gilded book spines on the shelf, the key under the rug, the
crank in the desk drawer, and the stopped wall clock.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# http://localhost:8080
```

No build step, no network requests, no assets — the room is drawn and sounded
in code (canvas + WebAudio).

## How to play

- **Mouse** — search the room (hover names each object), click to examine,
  collect and use; click inventory items to hold them.
- **Keypad panel** — click the keys or type digits; Esc steps back.
- **Dial panel** — click a dial to turn it to the next symbol.
- **H** hint · **M** mute · **R** restart. A timer and an escape-plan
  checklist track the three locks.

The chain: rug → small key → desk drawer → brass crank → wind the clock →
brass key. The chart gives the keypad code; the gilded spines give the dial
order. Open all three locks and the door swings onto dawn.

## Layout

- `game/` — the playable static game (`index.html` + `game.js`)
- `screenshots/` — four real renders of the game's own code
- `main.ts` — hand-in program: copies the game out and writes the dossier
- `vendor/makefun-game.ts` — the kit library, copied unchanged
- `shots.json` — the screenshot scenes (`?shot=1` … `?shot=4`)

MIT licensed.

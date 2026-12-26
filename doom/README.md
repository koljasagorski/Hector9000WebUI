# Doom easter egg

Picking the cocktail **Doom** in the drink grid starts Doom in the kiosk. Any drink whose
name contains "doom" does this instead of opening the drink dialog; if the backend has no
such drink, `js/hector9000.js` adds a "Doom" button itself (`Main.html?nodoom` switches
that off, for development).

The game is an iframe (`index.html`) on top of the UI. It leaves by itself and tells the
UI by `postMessage`:

| way out | reason sent |
|---|---|
| "Drinks" button (top left) | `back` |
| "Quit Game" in the Doom menu | `quit` |
| nobody touched anything for 2 minutes | `idle` |
| files missing, engine crashed, no picture within 2 minutes | `error` |
| UI sees no heartbeat for 30 s / game open for 30 min | `hung` / `max` (UI side) |

On the way out the UI publishes `Hector9000/event/doom` (`{"seconds": ..., "reason": ...}`);
the stats server counts plays and play time. Touches in the game also keep the LED strip awake.
While Doom is open the drink grid is not reachable (no drink can be started under it), and
Doom does not open while a dialog is open or a drink is being made.

## Controls (touch screen, 1024x600 or 800x480, also upside down)

Left: a **stick**. Put a thumb on the ring, or beside it (the ring comes to the thumb), and slide:
up/down walks, left/right turns, both work at once. Right: **Feuer** (fire), **Öffnen** (use / open
doors, also answers menu entries and Y/N questions), **Waffe ◀ ▶** (previous / next weapon). Top
right: **Menü** (Esc); while a menu is open the stick is a cross of arrow keys. Several fingers work
at the same time. The texts are German or English (`?lang=en`, set by the UI). Starts on its own: the
page walks through New Game → episode 1 → skill 2 ("Hey, not too rough"). A real keyboard works as
well: arrows, Ctrl, Space, right Shift = run.

The stick is analogue: `steer()` in `doom.js` turns the deflection into two numbers per tic and hands
them to the engine (`G_SetStick`, part of `build/doom-wasm-hector.patch`). Measured in the running
game (player angle and position read from the engine's memory; 1.0 = edge of the ring, more changes
nothing):

| deflection | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.75 | 0.9 | 1.0 |
|---|---|---|---|---|---|---|---|---|
| turning, degrees per second | 0.6 | 5.6 | 17 | 36 | 62 | 116 | 190 | 250 |
| walking, map units per second | 0 | 23 | 69 | 128 | 203 | 321 | 445 | 550 |

What these numbers aim for:

* **Aiming**: a monster at medium distance (512 units) is 4 to 5 degrees wide. At 0.4 a thumb that lifts
  0.1 s too late misses by less than 2 degrees.
* **Turning round**: 250 degrees per second is Doom's own fast turning, half a turn takes 0.7 s. At 0.75 it
  is about Doom's normal turning (123).
* **Walking**: Doom walks at 290 and runs at 580 units per second, so up to about 0.7 the player walks and
  only the edge of the ring is a full run (the 550 were measured while still accelerating).
* **Crooked thumbs**: the more one direction is meant, the larger the dead zone of the other one. 24 degrees
  off while aiming does not start walking; 14 degrees off while walking does not turn.

The speeds are the same at 35, 26 and 18 pictures per second.

## Needs

* Over http (what `../kiosk.sh` does: `http://127.0.0.1:8765`) no Chromium flag is needed.
  Only when the page is opened from `file://` (a hand-opened `Main.html`, or the `file://`
  fallback of `kiosk.sh`) Chromium needs `--allow-file-access-from-files`; without it the game
  shows an error and returns to the drinks after a few seconds.
* RAM: the engine reserves 96 MB (grows up to 256 MB) plus the 29 MB game data; the iframe is removed on exit, which frees it again. Not measured on the Pi.
* Not tested on a real Pi 2/3 (32-bit ARM, Chromium 113): checked in desktop Chrome only,
  also with the CPU throttled to 1/6. Sound is off (`-nosound`); `?sound` switches it on.

## Files

| file | what |
|---|---|
| `index.html`, `doom.js`, `doom.css` | page, touch controls, loader, exit logic (written for this repo) |
| `default.cfg` | engine settings: arrow keys, Ctrl = fire, Space = use, `[` `]` = weapons, right Shift = run (not always on), mouse off |
| `websockets-doom.js`, `websockets-doom.wasm` | the engine, built from `cloudflare/doom-wasm` (see below) |
| `freedoom1.wad` | Freedoom: Phase 1 0.13.0, the free game data |
| `build/` | the patch and the script that produced the engine files |
| `COPYING.md`, `AUTHORS.md` | GPL-2.0 text and authors of the engine |
| `FREEDOOM-*.txt` | Freedoom licence (BSD-3) and credits |

## Licences and sources (GPL-2.0)

The engine is [doom-wasm](https://github.com/cloudflare/doom-wasm) by Cloudflare, a WebAssembly
port of [Chocolate Doom](https://www.chocolate-doom.org/), licensed GPL-2.0. The binaries
here are built from upstream commit `65e0d3ae2ffa604155eebd96ed40da6567bd08f4` with
`build/doom-wasm-hector.patch`:

* leaner Emscripten flags (no `SAFE_HEAP`/stack checks/source map, memory growth up to 256 MB),
* `doomtype.h`: `boolean` has one size in all files (see "Things worth knowing"),
* `g_game.c`: `G_SetStick` for the touch stick.

That commit plus the patch plus `build/build.sh` (Emscripten 3.1.64) is the complete corresponding
source. The files here were built on macOS; `COPYING.md` is the licence text.

The game data is [Freedoom](https://freedoom.github.io/) 0.13.0 (BSD-3, see `FREEDOOM-COPYING.txt`),
not the commercial Doom data. To use another IWAD, replace `freedoom1.wad` (same name) or change
`FILES` and the `-iwad` argument in `doom.js`.

Shipped files (SHA-256):

    freedoom1.wad          7323bcc168c5a45ff10749b339960e98314740a734c30d4b9f3337001f9e703d
    websockets-doom.wasm   f9da12cab51ee7c3762eeb6b2afd851aa77dbbaac36d69a9c6cce3ccc399fcc5
    websockets-doom.js     41d1ff616d16f961c7feaf21a74d8ce2f80eb693c87f95cfcc7280859dafcaae

## Things worth knowing (found while building this)

* **The page loads wasm and WAD itself** (XHR + `Module.wasmBinary` + `FS.createDataFile`).
  Emscripten 3.1.64 has a swapped-arguments bug in its `file://` loader
  (`new Promise((reject, resolve) => ...)`), so its own loading never succeeds from `file://`.
  Loading it ourselves also gives the progress bar.
* **FRAGS in the status bar, "Player 4 left the game", a black weapon and a player who can turn but not
  walk** mean that the engine was built without our change to `doomtype.h`. Since 3.1.62 Emscripten's
  headers include `<stdbool.h>`, and upstream then makes `boolean` 1 byte in the four files that use those
  headers and 4 bytes everywhere else. The files disagree about `player_t` and `playeringame[]`; the
  engine takes `players[0].mo` for "player 4 is in the game", removes him and with that the player himself.
  The first version of this easter egg was like that.
* **The game runs at the original 35 tics per second** (counted in the engine's memory), whatever the
  display does: the loop waits for the next tic by itself. Below about 12 pictures per second it gets
  slower, never faster.
* **`startup_delay` stays at 2000 in `default.cfg`.** With the broken engine the game never advanced a tic
  with 0. The present one starts with 0 and 1000 as well (desktop Chrome), but nobody has tried that on a Pi.
* **No `-warp`**: it started a broken game with the old engine and was not tried again; the page uses the menu.
* Development switches (query string of `doom/index.html`): `?args=a,b,c` replaces the engine
  arguments, `?idle=ms` shortens the idle time, `?sound` enables sound.

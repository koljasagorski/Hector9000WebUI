## **Hector9000WEBUI**

### Usage:

This frontend is made for a touch screen with Chromium and tested at 1024x600, 800x480 and 1280x800, also upside
down (`?rotate=180`, see `HECTOR_ROTATE` in `kiosk.sh`). There could occur problems in other browsers / screen sizes.

    JS location: js/hector9000.js

#### Congress design (40C3 "Model Citizens")

The UI uses the [40C3 styleguide](https://events.ccc.de/congress/2026/infos/styleguide/)
(CC0): colours, the 40C3 logo and the fonts Jersey 10 (SIL OFL 1.1), Hack (MIT) and Teko (SIL OFL 1.1, for Hindi),
bundled in `fonts/congress/` together with their licenses. All styling is in
`css/congress.css`.

- **Colour themes:** the palette button in the header (and "Color" in the settings)
  cycles through the styleguide themes: Dark, Light, Zero Day Pink, Rabbit Green,
  Teal, Autumn, Danger Yellow, Cute Lilac. The choice is stored in the browser
  (`localStorage`) and survives reloads and reboots, but only until the next drink is over: when its window (and the
  thanks) closes, the page and the LED strip are back to Dark for the next guest; also when nobody is there, see below. Every colour comes from the theme
  tokens at the top of the stylesheet; only the red of the abort button and of warnings
  (`--danger`) is the same in all of them.
- **Drinks:** alcoholic drinks are filled boxes with an `ALC` label,
  non-alcoholic drinks are outlined boxes. In the corner is a picture of the drink (`media/drinks/`, list `SYMBOLS` in
  `js/hector9000.js`, the file is named after the drink); one without a picture of its own gets `other`.
  The page shows the PNG files; after a new or changed SVG draw them again with `node tools/symbol_png.js` (the dark edge as a CSS filter was too slow for the Raspberry Pi). The monkey is from
  [Twemoji](https://github.com/jdecked/twemoji), (c) Twitter, Inc. and other contributors, [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/).

#### With or without alcohol

Before every drink the page asks first "Welche Sprache sprichst du?" / "Which language do you speak?" with every
language in its own name and in a new random order for every guest, then "with or without alcohol", and for alcohol "are you 18 or older"
(`js/guest.js`). Guests who say no see only drinks without alcohol. The question comes back after
every drink and after 60 s without a touch, beginning with the language; the glass button in the header asks only about
alcohol again. Drinks the
backend does not clearly mark as alcohol-free count as alcoholic. It is a question, not an age
check: nobody verifies the answer, the people at the bar still have to look.

In Pirate a joke question follows the one about the age: have you ever downloaded something illegally? Both answers go on in the
same way and are neither stored nor counted; after a yes the LED strip is blue and white for 4 s (`LEDStrip/police`).

The menu is in a new random order for every guest as well and keeps it until the next one comes. The wizard stays first, the
joke "AfD" and "Don Hector" on the first page and Doom last.

#### The film of "Don Hector"

"Don Hector" stands in the menu, with his bell in the corner (`media/bell.png`), but is no drink: a tap plays a film over the whole screen, and the real bell strikes along with
the bell in the film (`js/film.js`). Nothing is mixed. When it is over, or after a tap, the page is back at its first question. The
film is `media/don-hector.mp4`. It is always muted: sound on the Raspberry Pi disturbs the LED strip (both use the PWM). Another one can be uploaded as MP4 on `/admin`, "Einstellungen", and takes its place; the statistics
service gives it only to the display of the same machine. `FILM.strokes` holds the seconds of the strokes, they fit one
film only. If the bell is early or late, move it on `/admin`. For a Raspberry Pi 3: H.264, at most 854x480.

#### Screen saver

Three minutes after Hector went idle (30 s without a touch) the clips in `media/saver/` run for
20 s (two clips, the next show goes on with the next two), then the page is back for three minutes,
and so on (`js/saver.js`). A touch ends them and
does nothing else. A line a moderator wrote in the Matrix chat (`!text`, `Hector9000/event/chat_text`) stands there
instead of the facts, as text and never as HTML, until the backend takes it away. The chat also locks alcohol
(`Hector9000/set_no_alcohol`, answered on `/return`, `js/recipes.js`) and opens the settings once without the password
(`!menü`, `Hector9000/open_settings`, `js/chatmenu.js`); they close themselves when nobody touches them. The clips are AI generated (Higgsfield), silent, H.264 854x480 so that a
Raspberry Pi 3 can play them: ingredients in slow motion (1, 2), grenadine in juice (3), inside the machine (4, 5), a hacker
bar at night (6) and a miniature world (7, 8). Other clips: same names, or change `SAVER_CLIPS`; keep the lower quarter calm
and dark for the line below.

Every other show is the schedule instead: the next five talks with time, room and title for 20 s (`js/talks.js`). The statistics
service of the backend fetches it and publishes `Hector9000/event/talks` (`event`, `at`, `talks` with `start`, `room`, `title`). Without
upcoming talks there are only clips. If the server has not confirmed the schedule for two hours, the page tells how old it is.

A quiet line over the clips tells how many drinks Hector has made (`Hector9000/event/facts` from the statistics service,
nothing without it) and shows the small donation code.

#### Maintenance page

`!wichtig 1`, `2` or `3` in the Matrix chat covers the whole display: a technician is on the way (`js/notice.js`,
`Hector9000/event/notice`, retained). The buttons "Support Level 1" to "3" only choose, "Enter" below them takes the page
away for everybody. A running drink is finished first. It locks nothing in the backend.

#### Empty bottles

If nothing comes out of a bottle, the backend publishes `Hector9000/event/bottles` (retained). Every drink that needs it is
under a red banner ("Leer") and cannot be ordered; a tap tells what is empty. After the bottle was changed: settings, "Flaschen & Wartung" /
"Bottles & service", "Aufgefüllt" / "Refilled" next to the bottle (`Hector9000/bottle_refilled`).

#### Cocktail wizard

"Du weißt nicht, was du trinken möchtest?" / "Don't know what you want to drink?" on the first page asks a few questions (sweet, sparkling, strong, caffeine, which
spirit) and then shows the three drinks that fit best (`js/wizard.js`). It asks only what makes a difference between the
drinks that can be made right now: with the usual bottles five questions with alcohol and three without. "Egal" / "Don't care"
skips one. It needs the ingredients in the answer to `Hector9000/get_drinks`; with an older backend there is no such button.
How an ingredient tastes is in `WIZARD_TASTE`: add new ingredients there.

#### Flavour profile, live glass and blue screen

Each recipe, including a custom cocktail, shows five bars for sweetness, acidity, bitterness, strength
and caffeine. These are estimates based on proportions, not measured concentrations. For a new
ingredient add its colour and intensity to `FLAVOURS` in `js/cocktail.js` and update `WIZARD_TASTE`.
An unknown ingredient makes the profile unavailable.

The glass fills in layers using the ml readings for each ingredient, including amounts before a
bottle change. The number below it compares the volume with the planned recipe. The percentage above
the glass covers the whole process including the arm. Refills and errors give priority to instructions.

After a random 10–40 successful drinks (inclusive) the kiosk shows a pretend GLASS_OVERFLOW for
five seconds instead of the usual result, then returns to the first guest question. Only a confirmed
`end` with `status: "ok"` counts. A new drink instantly replaces the joke. Each kiosk saves its own
countdown in localStorage. The simulator has a separate, temporary count. `Main.html?testing=blue`
forces the joke after every successful simulated order. Serve the repository over HTTP and open
`tests/cocktail.html` in a fresh Chrome profile to run the browser checks.

#### Turning the pages

The arrows at the sides and swiping to the left or right (`js/swipe.js`) turn the pages of the drinks. A swipe is a movement over 8 % of
the width of the display; anything shorter is a tap. Without alcohol a line at the bottom tells that these are all drinks without it, and that
the glass at the top left asks again. The second part is not shown to guests who said that they are under 18, or while alcohol is locked.

#### Language

The UI is German; the language button in the header opens a menu with German, "Einfache Sprache", English, Spanish, Italian, Dutch,
Turkish, Hindi, Latin and Esperanto, and the ones for fun. German and English texts are in the `TEXT` table in `js/hector9000.js` (and next to the code in the other
scripts), the other real ones in `js/languages.js`: add new ones in all of them (`tests/cocktail.html` checks that) and read them with `t("key")`, or put
`data-text="key"` on the element. The real ones are stored in the browser.
"Einfache Sprache" (`js/simple.js`) is German in short, easy sentences for guests; a text that is missing there, like most of the settings,
is the German one. Write a new guest text there as well if the German one is hard to read. Python, SQL, Terminal, Pirate, Bork (the Swedish chef), Quenya, Klingon and
Leetspeak are for fun (`js/nerds.js`) and have a dashed frame. All 20 are on one page over the whole display, for the first question
in another order for every guest, in the menu always in the same one. All but the last three also
change how the drinks are written in the menu (`gin_and_tonic()`); orders and statistics keep the real name. Biblical Hebrew and
ancient Greek (`js/mass.js`) run the order like a church service, with a German or English line below every old text; the
old texts were not checked by a scholar. Quenya uses the words that Tolkien left, but the sentences are our own and nobody has checked them. All ten end after
60 s without a touch, and what matters (age, errors, the red button, ingredients, the settings except in Leetspeak) stays in the
last real language (Leetspeak after Hindi is made from English). Ingredient names come from the backend; `INGREDIENTS` translates the ones it knows.

"Länderflaggen" in the settings (`js/flags.js`, off by default, also on `/admin`) puts flags behind the languages; those without a country
have colours of their own. It stays after a restart and an update. `Hector9000/set_flags` takes `1`, `0` or `?` and is answered on `/return`.

#### Back to normal when nobody is there

Five minutes after the last touch and the last drink (`js/away.js`) the page is German and Dark again, the LED modes "Idle" and "Off" go
back to "Theme", and blinking (with the bell) is on again. Not while a drink is made or waits for a bottle, while an outlet is
pumped or in Doom. The lock of the device, the lock of alcohol and the amounts stay; while the device is
locked the LED strip and the colours are left alone.

#### Live status and abort button

After a tap on "Bestellen" / "Order" the page asks for ice (`askIce()` in `js/guest.js`): "Ist schon Eis im Becher?" / "Is there
ice in your cup already?", if not "Möchtest du Eis?" / "Would you like ice?", and then to put it in now. The answer counts until the
next guest, and only the answer goes to the statistics. Then
"Möchtest du weitere sinnlose Fragen?" / "Would you like more pointless questions?" (`js/silly.js`), once per guest: "Ja" / "Yes" brings
two random ones and always the same last one, nothing is stored or sent. "Nein" / "No", the small "Alle Fragen überspringen" / "Skip all
questions" and 15 s without an answer go on to the cup. Then it asks "Steht ein Becher drunter?" / "Is there a cup under it?"; only "Ja" / "Yes"
starts the drink (without an answer the window closes after 60 s). From then on the window shows what the machine does right now ("Gin: 23 von 40 ml"), the
ingredients as a checklist, the overall progress and a big red button until the drink has ended.

- The red button works as soon as it is touched, without a question. It publishes `Hector9000/abort` (QoS 1) and repeats
  it every 500 ms until the machine confirms, at most 10 s from the first one that got out. Without a confirmation after
  5 s (at once if there is no connection) the UI says so and tells people to unplug the machine in an emergency. When the
  connection comes back the abort is sent again. Only the first 300 ms after the order are ignored: that would be the
  second tap of a double tap on "Order", which was in the same place.
- The red button never changes its place or size until the drink is over. If the window can be closed before that, the
  button for it is at the top, so that nobody who hammers on the red one closes the window.
- The steps come from `Hector9000/event/step`, the live ml from `Hector9000/Hardware/valve_dose/progress`, the real amounts
  for the cup size from `Hector9000/event/dose`. A backend that knows only `doseDrink/return` and `doseDrink/progress`
  still works: the UI then shows the progress without details, and an abort is never confirmed.
- The window closes itself after a result; a tap closes it earlier. If an ingredient is missing, it is named. If nothing is
  heard for 20 s after the order or for 120 s in the middle of a drink (20 s if the connection was lost meanwhile, because the
  end may have been missed), the UI shows an error that can be closed. The times are in `LIVE_MS`.
- "Spendenvorschlag" next to the percentage is a suggested donation with fixed prices (`DONATE` in `js/hector9000.js`): it
  starts at 1 €, counts up with the progress in steps of 10 cents and ends at 4 € for a drink with alcohol and at 2 € for one
  without, whatever is in it. What counts as alcohol is the same as for the lock of alcohol. If a drink ends with nothing in the
  glass there is no suggestion.
- Next to the ingredients there is a donation code of the c3RE e.V. (`media/donate.svg`, a link to
  https://pay.sumup.com/r/s/Q4KQ92YY), not while something is wrong or aborted. Together with the bell "Danke für deine
  Spende!" fills the page for 4 s (`js/thanks.js`; the signal is `Hector9000/Hardware/ping`, without it 1 s after the end of the
  drink; a tap closes it sooner), but not after an abort, an error or an empty
  glass. Then the window stays open for another 15 s so that people can scan the code. If it is closed before the thanks, or
  after the blue screen, they come on the way back to the first question. Other link: `tools/donate_qr.py`, and the text below the code in `Main.html`.
- If a bottle runs empty the machine stops (phase `refill`) and the window asks to change it: "Gewechselt, weiter" /
  "Changed, go on" pours the rest of this ingredient, "Ohne weiter" / "Go on without" leaves it out (`Hector9000/dose_resume`,
  `go` or `skip`). Without an answer the backend goes on without it after 150 s. The red button works meanwhile.
- Without an empty glass the drink does not start (phase `glass`): the window asks for one and goes on by itself when it is
  there. "Trotzdem mixen" / "Mix anyway" (`Hector9000/dose_resume`, `go`) starts at once. After 90 s the backend gives up. "Glas prüfen" /
  "Check glass" in the settings switches the check off (`Hector9000/set_glass_check`); the backend keeps it and tells it on `Hector9000/event/glass`.
- If the weight jumps while a drink is poured (cup taken, pushed, something put on it) the machine stops (phase `cup`) and the whole window
  asks "Steht der Becher richtig?" / "Is the cup in the right place?". "Ja, weiter" / "Yes, go on" (`Hector9000/dose_resume`, `go`) pours only
  what is still missing. Without an answer the backend ends the drink after 150 s. "Becher-Stopp" / "Cup stop" in the settings: 10, 20 or 40 g,
  or off (`Hector9000/set_cup_stop`).
- After a reload in the middle of a drink the window comes back with the next message of the machine, also with the live ml
  alone: then it says only "Wird gemischt …" until the next step. The same happens for a drink that was ordered somewhere
  else. It ends a running Doom game.
- Without a connection to the broker "Order" only says so; nothing is ordered.

#### Settings: bottles, bell and stop

The red "Stopp" / "Stop" ends cleaning and drying at once (`Hector9000/abort`) and closes all valves.

"Flaschen" / "Bottles" lists which ingredient belongs on position 1 to 12, in large letters for swapping bottles. The UI
asks the backend with `Hector9000/get_positions`, again every 5 s until there is an answer. After another ingredient was
connected: tap the name, then the new one (`Hector9000/set_position`); the menu follows at once. The lock next to a bottle
(`Hector9000/bottle_lock`) takes all drinks with it off, although it is not empty; nobody is told to change it. "Glocke" / "Bell" rings the bell
(`Hector9000/ring`, payload `manual`), at most once in 1.5 s.

#### Settings: lock the device

"Gerät sperren" / "Lock device" replaces the drinks with "Bitte später wiederkommen!" / "Please come back later!": nobody can
order on the touch screen. The same button in the settings unlocks it, or a moderator in the Matrix chat. It
survives reloads and reboots. Set a password for the settings (below), otherwise every guest can unlock it.

The backend keeps the state (`js/service.js`): the button sends `Hector9000/set_service`, and `Hector9000/event/service` tells
everybody `open`, `locked` or `off`; orders are refused by the backend as well. "Off" comes from the chat (`!aus`): locked, and
the display is black. A touch shows the locked page for 30 s, there "Gerät entsperren" switches Hector on again. With an older
backend the lock is only a setting of this page (`localStorage`), as it was before.

"Außer Betrieb melden" / "Report out of order" locks Hector and shows "Out of order atm, technician informed" instead (plus a line
in the language of the display). It sends `Hector9000/set_fault`; the backend tells the Matrix chat and adds `fault` to
`Hector9000/event/service`. The backend does the same by itself after a critical fault, and the chat has `!defekt`. "Wieder in Betrieb",
"Gerät entsperren" or `!entsperren` end it. Without a connection the page locks itself and tells the backend later. If the
controller is away for more than 60 s, the page shows the screen until it is back. No screen saver and no alarm meanwhile.

Whoever taps twice within 5 s on the locked display sets off an alarm (`js/alarm.js`): the whole LED strip flashes red once
(`Hector9000/LEDStrip/alarm`, payload `once`) and the bell rings, also with the strip or its blinking switched off. At most
once in 3 s, not while the machine works. The settings button, everything in the settings and the secret corner do not count.

Below that text stands the same in English (in German if the display is set to English).

While it is locked, a line at the bottom always shows a fact about what Hector has made, a new one every 8 s
(`js/closed.js`): the ones of the screen saver plus numbers from `Hector9000/get_stats`, asked again every 30 s. The screen saver
runs on the locked display as well and tells the same facts. Without the statistics service the line stays empty.

#### Settings: alcohol

"Alkohol sperren" / "Lock alcohol": guests go through everything as usual, but "Order" for a drink with alcohol only says that
there is none during the day and that they are welcome in the evening. Drinks without alcohol are made. Stored in the browser
like the lock of the device, and like that one it belongs to this page: the backend still accepts orders from other clients.

"Alkoholmengen" / "Alcohol amounts" lists the drinks with alcohol. Tap one, change its spirits with the arrows in steps of
5 ml (5 to 100 ml) and save. The backend keeps it (`Hector9000/set_alcohol`), also after a restart, and changes the other
ingredients so that the glass stays as full. (`js/recipes.js`)

#### Settings: own cocktails

"Eigene Cocktails" / "Own cocktails" makes new drinks without code (`js/owndrinks.js`): "New cocktail", type the name, set the
amounts with the arrows (5 ml steps, faster while the finger stays), save. Tap one in the list to change or delete it. Only
bottles that are connected are offered; at most 6 ingredients, 300 ml together and 100 ml of spirits. The backend keeps them
(`Hector9000/save_own_drink`, `Hector9000/delete_own_drink`) and sends the new drink list, so the drink is on the menu at once
and counts everywhere: question about alcohol, lock of alcohol, empty bottles, wizard and donation. The amounts of own
cocktails are changed here, they are not in the list "Alcohol amounts". Spirits are poured first, then the largest amount.

#### Settings: statistics

"Statistik" / "Statistics" shows drinks and litres today and in total, the last hour, yesterday, the five most popular drinks and
the five most used ingredients (both in total), the best day and how many drinks had alcohol. The statistics service of the backend
answers `Hector9000/get_stats`; the page asks again every 10 s while the window is open and says so if there is no answer, for
example from a backend that is too old. (`js/stats.js`) Below that: the worth of what was used and what is in stock (from the
prices that were entered; then the lists have three rows) and the expected donations (suggestion times drinks, not real income).

#### Settings: stock and shopping

"Bestand & Einkauf" / "Stock & shopping" shows for every ingredient what is left now, what was used on the last three days, what was
left last evening and what to buy for tomorrow. Tap an ingredient to enter a count, a purchase or only a price, or to take the last
entry back. The statistics service of the backend keeps and calculates all of it (`Hector9000/get_inventory`,
`Hector9000/save_inventory`; how: `docs/stats.md` there). (`js/stock.js`)

#### LED strip

"LED: …" in the settings switches the ambient LED mode (Theme, Random, Idle, Off). The lightning button in the header
switches blinking off: colours only drift, nothing flashes and the bell of the LED party stays silent (struck through =
no blinking). The UI publishes theme, LED mode and `calm` (retained, under `Hector9000/LEDStrip/`), touches (to end the
idle animation) and the colour of the selected drink (its id if the backend sends no colour); the LED server of the
Hector9000 backend does the rest (dosing progress, finish, cleaning).

#### Usage statistics

The UI tells the statistics of the backend what people do, as small JSON messages on `Hector9000/event/ui`, e.g.
`{"action": "order", "detail": "Kyjiw Mule", "seconds": 4.2}`. Actions: `start`, `wake`, `open`, `back`, `order`, `abort`,
`page`, `lang`, `theme`, `led`, `calm`, `settings`, `denied`, `bell`, `guest`, `saver`, `wizard`. A typed password is never sent, and nothing is sent
in `?testing` mode.

#### Doom easter egg

Picking the cocktail **Doom** starts Doom (Chocolate Doom as WebAssembly, free Freedoom
levels) on the touch screen; see [`doom/README.md`](doom/README.md) for controls, ways out,
licences (GPL-2.0 engine, BSD Freedoom data) and how the engine was built. `kiosk.sh`
serves the UI over `http://127.0.0.1`, so Chromium needs no special flag.

#### Wandering "order" button

After two drinks the "order" button of the next one wanders across the screen for 4 seconds and cannot be pressed, then it goes
back to its place and works (`js/wander.js`). There Hector asks "Are you drunk?"; both answers lead to a terrible, invented math problem with two solutions (`js/math.js`). Both are "Correct!", then the drink is back,
also after 15 seconds without an answer; nothing is stored. The formulas are SVG files in `media/math/`, drawn by `tools/math_svg.js` with [MathJax](https://www.mathjax.org/) (Apache 2.0). "Back" works all the time. The joke stays due until that third drink is made; then
the count starts again. Each kiosk counts in localStorage. `Main.html?testing=wander` shows it for every drink.

#### Joke cocktail "AfD"

Stands on the first page of the menu, for every guest (`js/joke.js`). Nothing stands below its name, so that nobody expects a real drink. A tap shows "No drinks for Nazis" across the whole screen for 4 seconds while the LED
strip blinks red (`Hector9000/LEDStrip/alarm`), then the page is back at its first question. Nothing is mixed or counted.
With blinking switched off (lightning button) the strip is steadily red.
Its box has a vomiting face in the corner (`media/vomit.png`, from [Twemoji](https://github.com/jdecked/twemoji), (c) Twitter, Inc. and other contributors, [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

#### Fullscreen on boot

    ./install.sh        # as the desktop user, not root

This creates `~/.config/autostart/hector9000-kiosk.desktop`, which starts
`kiosk.sh` after login (X11 and Wayland desktops of Raspberry Pi OS). `kiosk.sh`
waits until the Hector backend is initialised (MQTT websocket on port 9001
reachable, max. 120 s) and then starts Chromium in kiosk (fullscreen) mode.
If Chromium crashes it is restarted. An older `Hector9000WebUI.service` user
unit is removed by `install.sh`.

Start manually: `./kiosk.sh &` (or `./start.sh`).
Overrides: `HECTOR_MQTT_HOST`, `HECTOR_MQTT_WS_PORT`, `HECTOR_WAIT_TIMEOUT`,
`HECTOR_UI_PORT` (8765), `HECTOR_KIOSK_FLAGS` (e.g. `--disable-gpu`).

`kiosk.sh` starts a tiny local web server (Python `http.server`, bound to `127.0.0.1` only,
stopped together with the kiosk; if the port is taken it tries the next ten) and opens the UI
from there. That keeps Chromium's `file://` protections switched on, which is why
`--allow-file-access-from-files` is **not** used any more. Only if no server can be started
(no `python3`, all ports busy) `kiosk.sh` falls back to `file://` plus that flag and logs a
warning. Moving from `file://` to `http://127.0.0.1:<port>` resets the settings the UI keeps
in `localStorage` (colour theme, LED mode) once; they are stored per origin.

Drink and ingredient names from the backend are HTML-escaped before they are shown.

#### Settings: reboot

"Neustart" / "Reboot" in the settings needs two taps (the second within 4 s). It sends
`Hector9000/system/reboot`; the Hector9000 backend (`HectorController.py`)
reboots the Pi. Requires the backend from
[koljasagorski/Hector9000](https://github.com/koljasagorski/Hector9000)
with system actions.

#### Settings: install update

"Update einspielen" / "Install update" needs two taps as well. It sends `Hector9000/system/update`; the backend then runs its updater
at once instead of waiting for the timer. The rules stay the same: only versions with a green CI, not during a drink or
cleaning (see below for the timer), and back to the old version if something does not work. The window says what happens or why nothing happens. An update
restarts the display; afterwards the window comes back by itself with the result (retained message
`Hector9000/system/update/state`) and closes after a minute. While the update is
being installed and checked it cannot be closed (at most 6 minutes): nobody can order in between. Try it with `?testing`, or `?testing=busy`, `?testing=current` ...
Requires a backend with `hector-update-now.service`. (`js/update.js`)

The timer of the backend looks for a new version every minute and installs it as soon as no drink is being made. It asks on
`Hector9000/system/update/pause`; the page answers `free` or `busy` on `.../pause/return`. `busy` means: a drink is being made or its
donation code and thanks are still shown, a bottle is being pumped, or somebody has edited an own cocktail in the last minute. A guest who is still choosing is interrupted. With that answer the
page locks itself and shows the update window until the result is there. If the updater does not begin within 30 seconds or gives
up, the page opens again by itself.

#### Secret button: leave fullscreen

Tap the invisible area in the **top left corner 5 times within 3 seconds**
(also works on the loading screen). This sends `Hector9000/system/kioskExit`;
the backend creates `/tmp/hector9000-kiosk/exit` and stops the kiosk Chromium
(processes with `hector9000-kiosk-profile` in the command line), and `kiosk.sh`
does not restart it. Without the backend: `./kiosk.sh --exit`.
Needs a working MQTT connection; otherwise the UI says that it is still fullscreen.

### Password for the settings menu

Set `HECTOR_SETTINGS_SHA256` to the SHA-256 of a **lower case** password (letters and digits) and the gear button asks for it
with an on-screen keyboard. On the slim OS the value comes from `SETTINGS_SHA256=` in `/etc/hector9000/display.conf`. It keeps
guests out of the menu; it is not a security boundary (a short password is easily guessed from its hash). Never commit the value.

#### For Testing without MQTT-Server:

Open `Main.html?testing` – the UI uses built-in test data and sends nothing. "Order" plays a simulated drink in a few
seconds, the red button aborts it. `?testing=fail`: the second ingredient does not come, `?testing=silent`: the machine
never answers, `?testing=empty`: one bottle is empty,
`?testing=refill`: a bottle runs empty during the drink, `?testing=glass`: no glass, `?testing=full`: the last drink is still there,
`?testing=cup`: the cup is moved during the drink.

#### For Production/Testing with MQTT-Server:
```javascript
const host = %HOSTNAME%;
const port = %PORTNUMBER%;
```
Make sure your MQTT-Server has Websocket support and set the
port to the websocket port of your MQTT-Server.

To add Websocket support to the standart mosquitto MQTT-Server add:

    listener %PORTNUMBER%
    protocol websockets

to your mosquitto config file and then restart your MQTT-Server.

Note: with `allow_anonymous true` everyone who can reach the broker can send
these commands (including reboot). Restrict the broker if the network is not trusted.

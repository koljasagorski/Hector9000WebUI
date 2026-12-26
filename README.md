## **Hector9000WEBUI**

### Usage:

This frontend is tested and optimized only on a 800x480 Chromium browser. There could occur problems in other browsers / screen sizes.

    JS location: js/hector9000.js

#### Congress design (40C3 "Model Citizens")

The UI uses the [40C3 styleguide](https://events.ccc.de/congress/2026/infos/styleguide/)
(CC0): colours, the 40C3 logo and the fonts Jersey 10 (SIL OFL 1.1) and Hack (MIT),
bundled in `fonts/congress/` together with their licenses. All styling is in
`css/congress.css`.

- **Colour themes:** the palette button in the header (and "Color" in the settings)
  cycles through the styleguide themes: Dark, Light, Zero Day Pink, Rabbit Green,
  Teal, Autumn, Danger Yellow, Cute Lilac. The choice is stored in the browser
  (`localStorage`) and survives reloads and reboots.
- **Drinks:** alcoholic drinks are filled boxes with an `ALC` label,
  non-alcoholic drinks are outlined boxes.

#### With or without alcohol

Before every drink the page asks "with or without alcohol", and for alcohol "are you 18 or older"
(`js/guest.js`). Guests who say no see only drinks without alcohol. The question comes back after
every drink, after 60 s without a touch and with the glass button in the header. Drinks the
backend does not clearly mark as alcohol-free count as alcoholic. It is a question, not an age
check: nobody verifies the answer, the people at the bar still have to look.

#### Screen saver

Three minutes after Hector went idle (30 s without a touch) the clips in `media/saver/` run for
60 s, then the page is back for three minutes, and so on (`js/saver.js`). A touch ends them and
does nothing else. The clips are AI generated (Higgsfield), silent, H.264 854x480 so that a
Raspberry Pi 3 can play them. Other clips: same names, or change `SAVER_CLIPS`.

#### LED strip

"LED: …" in the settings switches the ambient LED mode (Theme, Random, Idle, Off).
The UI publishes the selected theme and LED mode (retained), touches (to end the
idle animation) and the selected drink; the LED server of the Hector9000 backend
does the rest (dosing progress, finish, cleaning).

#### Doom easter egg

Picking the cocktail **Doom** starts Doom (Chocolate Doom as WebAssembly, free Freedoom
levels) on the touch screen; see [`doom/README.md`](doom/README.md) for controls, ways out,
licences (GPL-2.0 engine, BSD Freedoom data) and how the engine was built. `kiosk.sh`
serves the UI over `http://127.0.0.1`, so Chromium needs no special flag.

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

"REBOOT" in the settings needs two taps (the second within 4 s). It sends
`Hector9000/system/reboot`; the Hector9000 backend (`HectorController.py`)
reboots the Pi. Requires the backend from
[koljasagorski/Hector9000](https://github.com/koljasagorski/Hector9000)
with system actions.

#### Secret button: leave fullscreen

Tap the invisible area in the **top left corner 5 times within 3 seconds**
(also works on the loading screen). This sends `Hector9000/system/kioskExit`;
the backend creates `/tmp/hector9000-kiosk/exit` and stops the kiosk Chromium
(processes with `hector9000-kiosk-profile` in the command line), and `kiosk.sh`
does not restart it. Without the backend: `./kiosk.sh --exit`.
Needs a working MQTT connection; otherwise the UI shows "Exit failed: no connection".

### Password for the settings menu

Set `HECTOR_SETTINGS_SHA256` to the SHA-256 of a **lower case** password (letters and digits) and the gear button asks for it
with an on-screen keyboard. On the slim OS the value comes from `SETTINGS_SHA256=` in `/etc/hector9000/display.conf`. It keeps
guests out of the menu; it is not a security boundary (a short password is easily guessed from its hash). Never commit the value.

#### For Testing without MQTT-Server:

Open `Main.html?testing` – the UI uses built-in test data.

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

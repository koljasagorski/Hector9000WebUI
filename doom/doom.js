// Doom easter egg for the Hector9000 kiosk (800x480 touch screen).
//
// Runs inside an <iframe> opened by Main.html when the cocktail "Doom" is picked.
// Engine: doom-wasm (Chocolate Doom compiled to WebAssembly, GPL-2.0), game data: Freedoom.
// See doom/README.md for sources, licences and how the engine was built.
//
// Talks to the parent page only through postMessage (source "hector-doom"):
//   hb        every few seconds while this page is alive
//   activity  somebody touched a button (keeps the LED strip awake)
//   exit      leave Doom, with reason and played seconds
//
// Loading uses plain XHR instead of Emscripten's own loader on purpose: the UI can
// be opened from file:// (a hand-opened Main.html, or the file:// fallback of kiosk.sh with the
// Chromium flag --allow-file-access-from-files), and Emscripten 3.1.64
// has a swapped-arguments bug in its file:// branch (new Promise((reject, resolve) => ...)),
// so wasm and WAD would never arrive. Doing it ourselves also gives a progress bar.

(function () {
    "use strict";

    var FILES = {wasm: "websockets-doom.wasm", wad: "freedoom1.wad", cfg: "default.cfg"};
    var GUESS_BYTES = {wasm: 5000000, wad: 28800000, cfg: 2000};   // until the browser tells the real size
    var LOAD_TIMEOUT_MS = 120000;   // from "files loaded" until the first picture
    var IDLE_MS = 120000;           // nobody touched anything: back to the drinks (?idle=ms for tests)
    var HEARTBEAT_MS = 5000;
    var MIN_HOLD_MS = 100;          // Doom polls keys once per tic; a shorter tap could vanish

    var params = new URLSearchParams(window.location.search);
    if (/^\d{3,7}$/.test(params.get("idle") || "")) IDLE_MS = parseInt(params.get("idle"), 10);
    var inFrame = window.parent !== window;
    var sound = params.has("sound");

    var canvas = document.getElementById("canvas");
    var loadingEl = document.getElementById("loading");
    var textEl = document.getElementById("loading-text");
    var fillEl = document.getElementById("loading-fill");
    var hintEl = document.getElementById("loading-hint");
    var padEl = document.getElementById("pad");

    // ?lang=en from the UI, German otherwise
    var TEXT = {
        de: {
            back: "Zurück zu den Drinks", menu: "Menü", stick: "Laufen und drehen", fire: "Feuer",
            use: "Öffnen / Bestätigen", open: "Öffnen", weapon: "Waffe",
            prevWeapon: "Vorherige Waffe", nextWeapon: "Nächste Waffe",
            loading: "Lade Dämonen … ", engine: "Starte Engine …", starting: "Spiel startet …",
            crashed: "Doom ist abgestürzt.", backSoon: "Zurück zu den Drinks …",
            noPicture: "Doom startet nicht.", tooSlow: "Zu wenig Speicher oder zu langsam.",
            noEngine: "Doom-Engine fehlt.", noEngineHint: "doom/websockets-doom.js konnte nicht geladen werden.",
            noFiles: "Doom konnte nicht geladen werden.",
            fileHint: " fehlt, oder Chromium läuft ohne --allow-file-access-from-files (nur nötig, wenn die Seite per file:// geöffnet wird)."
        },
        en: {
            back: "Back to the drinks", menu: "Menu", stick: "Walk and turn", fire: "Fire",
            use: "Open / confirm", open: "Open", weapon: "Weapon",
            prevWeapon: "Previous weapon", nextWeapon: "Next weapon",
            loading: "Loading demons … ", engine: "Starting engine …", starting: "Starting the game …",
            crashed: "Doom has crashed.", backSoon: "Back to the drinks …",
            noPicture: "Doom does not start.", tooSlow: "Not enough memory, or too slow.",
            noEngine: "The Doom engine is missing.", noEngineHint: "doom/websockets-doom.js could not be loaded.",
            noFiles: "Doom could not be loaded.",
            fileHint: " is missing, or Chromium runs without --allow-file-access-from-files (only needed if the page is opened by file://)."
        }
    };
    var lang = params.get("lang") === "en" ? "en" : "de";
    var T = TEXT[lang];

    function applyLanguage() {
        document.documentElement.lang = lang;
        document.querySelectorAll("[data-text]").forEach(function (e) { e.textContent = T[e.dataset.text]; });
        document.querySelectorAll("[data-label]").forEach(function (e) { e.setAttribute("aria-label", T[e.dataset.label]); });
    }

    var finished = false;
    var failed = false;
    var playingSince = 0;           // set when the first picture is there
    var lastInput = Date.now();
    var lastActivityPost = 0;
    var timers = [];

    // ---------------------------------------------------------------- parent

    function post(type, extra) {
        if (!inFrame) return;
        var msg = {source: "hector-doom", type: type};
        for (var k in extra) {
            if (Object.prototype.hasOwnProperty.call(extra, k)) msg[k] = extra[k];
        }
        try {
            window.parent.postMessage(msg, "*");   // file:// pages have opaque origins
        } catch (e) {
            // parent gone - nothing to tell
        }
    }

    function leave(reason) {
        if (finished) return;
        finished = true;
        timers.forEach(clearTimeout);
        timers.forEach(clearInterval);
        releaseAll();
        var seconds = playingSince ? Math.round((Date.now() - playingSince) / 1000) : 0;
        console.log("[doom] leave: " + reason + " after " + seconds + " s");
        post("exit", {reason: reason, seconds: seconds});
        if (!inFrame) {
            // opened on its own (development): nothing to return to
            document.body.style.opacity = "0.3";
        }
    }

    function touched() {
        var now = Date.now();
        lastInput = now;
        if (now - lastActivityPost > 8000) {
            lastActivityPost = now;
            post("activity");
        }
    }

    // ---------------------------------------------------------------- screens

    function setStatus(text, percent) {
        textEl.textContent = text;
        if (typeof percent === "number") {
            fillEl.style.width = Math.max(0, Math.min(100, percent)) + "%";
        }
    }

    function fail(message, hint) {
        if (finished || failed) return;
        failed = true;
        console.error("[doom] " + message);
        loadingEl.className = "failed";
        padEl.hidden = true;
        setStatus(message, 0);
        hintEl.textContent = hint || "";
        // somebody is standing in front of a dead screen - give the bar back after a moment
        timers.push(setTimeout(function () { leave("error"); }, 7000));
    }

    function showGame() {
        if (playingSince || finished) return;
        playingSince = Date.now();
        loadingEl.className = "gone";
        padEl.hidden = false;
        touched();
    }

    // ---------------------------------------------------------------- loading

    function download(name, onProgress) {
        var url = FILES[name];
        return new Promise(function (resolve, reject) {
            var xhr = new XMLHttpRequest();
            xhr.open("GET", url, true);
            xhr.responseType = "arraybuffer";
            xhr.onprogress = function (e) {
                onProgress(name, e.loaded, e.lengthComputable ? e.total : 0);
            };
            xhr.onload = function () {
                // file:// answers with status 0 in some browsers
                if ((xhr.status === 200 || xhr.status === 0) && xhr.response && xhr.response.byteLength > 0) {
                    onProgress(name, xhr.response.byteLength, xhr.response.byteLength);
                    resolve(xhr.response);
                } else {
                    reject(new Error(url + ": HTTP " + xhr.status));
                }
            };
            xhr.onerror = function () {
                reject(new Error(url + ": cannot be read"));
            };
            xhr.send(null);
        });
    }

    function downloadAll() {
        var loaded = {wasm: 0, wad: 0, cfg: 0};
        var total = {wasm: GUESS_BYTES.wasm, wad: GUESS_BYTES.wad, cfg: GUESS_BYTES.cfg};

        function progress(name, l, t) {
            if (failed) return;   // other downloads may still report after one has failed
            loaded[name] = l;
            if (t) total[name] = t;
            var sum = 0, done = 0;
            for (var k in total) {
                sum += total[k];
                done += loaded[k];
            }
            setStatus(T.loading + Math.round(100 * done / sum) + " %", 100 * done / sum);
        }

        return Promise.all([download("wasm", progress), download("wad", progress), download("cfg", progress)]);
    }

    // ---------------------------------------------------------------- engine

    function startEngine(wasm, wad, cfg) {
        setStatus(T.engine, 100);

        // no -warp: in this port it starts a broken network game (frags, "player left")
        var args = ["-iwad", FILES.wad, "-config", FILES.cfg, "-window", "-geometry", "640x480",
            "-nogui", "-nomouse"];
        if (!sound) args.push("-nosound");   // the bar is loud anyway, and the Pi has CPU to spare for the game
        // development only: ?args=-warp,1,1 replaces the whole list (comma separated)
        if (params.has("args")) args = params.get("args").split(",");

        window.Module = {
            wasmBinary: wasm,
            arguments: args,
            canvas: canvas,
            preRun: [function () {
                // canOwn = true: MEMFS keeps our buffer instead of copying 29 MB again
                window.Module.FS.createDataFile("/", FILES.wad, new Uint8Array(wad), true, false, true);
                window.Module.FS.createDataFile("/", FILES.cfg, new Uint8Array(cfg), true, true, true);
                wad = null;
                cfg = null;
            }],
            print: onEngineLine,
            printErr: onEngineLine,
            setStatus: function () {},
            onExit: function (code) {
                // "Quit Game" in the Doom menu or an engine error ends up here
                leave(code === 0 ? "quit" : "error");
            },
            onAbort: function (what) {
                console.error("[doom] abort: " + what);
                fail(T.crashed, T.backSoon);
            }
        };

        // if the picture never comes, do not leave the bar staring at a loading bar
        timers.push(setTimeout(function () {
            if (!playingSince) fail(T.noPicture, T.tooSlow);
        }, LOAD_TIMEOUT_MS));

        var script = document.createElement("script");
        script.src = "websockets-doom.js";
        script.onerror = function () {
            fail(T.noEngine, T.noEngineHint);
        };
        document.body.appendChild(script);
    }

    var engineUp = false;

    // The title screen shows demos. Walk through "New Game" like a player would, so the
    // cocktail takes people straight into the game: Esc, New Game, episode 1, skill 2.
    // Starts at skill "Hey, not too rough" - this is a bar, not a bunker.
    var START_KEYS = ["Escape", "Enter", "Enter", "ArrowUp", "Enter"];

    function autoStart() {
        if (finished) return;
        setStatus(T.starting, 100);
        var i = 0;
        (function next() {
            if (finished) return;
            if (i >= START_KEYS.length) {
                timers.push(setTimeout(showGame, 700));
                return;
            }
            var code = START_KEYS[i++];
            press(code);
            release(code);
            timers.push(setTimeout(next, 450));
        })();
    }

    function onEngineLine(text) {
        if (arguments.length > 1) text = Array.prototype.slice.call(arguments).join(" ");
        console.log("[doom] " + text);
        if (/Running emscripten_set_main_loop/.test(text) && !engineUp) {
            engineUp = true;
            window.Module.wasmBinary = null;   // the instance exists, free the copy
            timers.push(setTimeout(autoStart, 1200));
        }
    }

    // ---------------------------------------------------------------- keys

    // KeyboardEvent.code -> legacy values. The Emscripten SDL2 layer reads code and keyCode.
    var KEYS = {
        ArrowUp: {key: "ArrowUp", kc: 38},
        ArrowDown: {key: "ArrowDown", kc: 40},
        ArrowLeft: {key: "ArrowLeft", kc: 37},
        ArrowRight: {key: "ArrowRight", kc: 39},
        ControlLeft: {key: "Control", kc: 17},
        ShiftLeft: {key: "Shift", kc: 16},
        Space: {key: " ", kc: 32},
        Enter: {key: "Enter", kc: 13},
        Escape: {key: "Escape", kc: 27},
        KeyY: {key: "y", kc: 89},
        BracketLeft: {key: "[", kc: 219},
        BracketRight: {key: "]", kc: 221}
    };

    var down = {};        // code -> how many fingers hold it
    var downSince = {};

    function dispatchKey(type, code) {
        var info = KEYS[code];
        if (!info) return;
        var ev = new KeyboardEvent(type, {
            key: info.key, code: code, keyCode: info.kc, which: info.kc, bubbles: true, cancelable: true
        });
        document.dispatchEvent(ev);   // bubbles up to window, where SDL listens
    }

    function press(code) {
        if (!down[code]) {
            down[code] = 0;
            downSince[code] = Date.now();
            dispatchKey("keydown", code);
        }
        down[code]++;
    }

    function release(code) {
        if (!down[code]) return;
        down[code]--;
        if (down[code] > 0) return;
        var wait = Math.max(0, MIN_HOLD_MS - (Date.now() - downSince[code]));
        setTimeout(function () {
            if (!down[code]) {           // not pressed again in the meantime
                delete down[code];
                dispatchKey("keyup", code);
            }
        }, wait);
    }

    function releaseAll() {
        Object.keys(down).forEach(function (code) {
            delete down[code];
            dispatchKey("keyup", code);
        });
        dropStick();
    }

    // ---------------------------------------------------------------- stick (walk and turn)

    // Doom knows keys only, so the stick turns its deflection into keys and the way they are held:
    //   turning a little    Left/Right pressed again and again. The first tics of every press turn
    //                       slowly, that is Doom's own aiming aid - about 40 degrees per second
    //   turning             Left/Right held, 120 degrees per second
    //   far beyond the ring with Shift, 250 degrees per second
    // Walking straight runs (Shift); walking and turning at once walks, so that corners work.
    var stickEl = document.getElementById("stick");
    var baseEl = document.getElementById("stick-base");
    var knobEl = document.getElementById("stick-knob");
    var DEAD = 0.2;             // in radii of the ring
    var AIM = 0.6;
    var FAST = 1.35;
    var PULSE_ON_MS = 130;      // Doom's slow turning lasts 6 tics = 171 ms
    var PULSE_OFF_MS = 80;      // long enough to be seen by a Pi that draws 20 frames per second

    var stickPointer = null;
    var stickCenter = null;
    var stickKeys = [];
    var pulseKey = null;
    var pulseTimer = null;

    // x, y: deflection in radii, right and down are positive
    function steer(x, y) {
        var ax = Math.abs(x), ay = Math.abs(y), far = Math.sqrt(x * x + y * y);
        if (far < DEAD) return {hold: [], pulse: null};
        var walk = ay > 0.41 * ax ? (y < 0 ? "ArrowUp" : "ArrowDown") : null;    // 8 directions, 45 degrees each
        var turn = ax > 0.41 * ay ? (x < 0 ? "ArrowLeft" : "ArrowRight") : null;
        if (turn && !walk && ax < AIM) return {hold: [], pulse: turn};
        var hold = [];
        if (walk) hold.push(walk);
        if (turn) hold.push(turn);
        if (!turn || far > FAST) hold.push("ShiftLeft");
        return {hold: hold, pulse: null};
    }

    function holdKeys(keys) {
        var old = stickKeys;
        stickKeys = keys;
        old.forEach(function (code) { if (keys.indexOf(code) < 0) release(code); });
        keys.forEach(function (code) { if (old.indexOf(code) < 0) press(code); });
    }

    function pulse(code) {
        if (code === pulseKey) return;
        clearTimeout(pulseTimer);
        pulseKey = code;
        if (!code) return;
        (function on() {
            holdKeys([code]);
            pulseTimer = setTimeout(function () {
                holdKeys([]);
                pulseTimer = setTimeout(on, PULSE_OFF_MS);
            }, PULSE_ON_MS);
        })();
    }

    function moveStick(e) {
        if (e.pointerId !== stickPointer) return;
        var radius = baseEl.offsetWidth / 2;
        var x = (e.clientX - stickCenter.x) / radius, y = (e.clientY - stickCenter.y) / radius;
        var shown = Math.min(1, 1 / Math.max(0.001, Math.sqrt(x * x + y * y)));
        knobEl.style.transform = "translate(" + x * shown * radius * 0.7 + "px," + y * shown * radius * 0.7 + "px)";
        var keys = steer(x, y);
        pulse(keys.pulse);
        if (!keys.pulse) holdKeys(keys.hold);
        touched();
    }

    function startStick(e) {
        e.preventDefault();
        if (stickPointer !== null) return;
        stickPointer = e.pointerId;
        try {
            stickEl.setPointerCapture(e.pointerId);
        } catch (err) {
            // synthetic or already gone pointer - still works without capture
        }
        // on the ring: works like a cross of arrow buttons. Beside it: the ring comes to the thumb
        var box = stickEl.getBoundingClientRect(), ring = baseEl.getBoundingClientRect(), r = ring.width / 2;
        stickCenter = {x: ring.left + r, y: ring.top + r};
        if (Math.hypot(e.clientX - stickCenter.x, e.clientY - stickCenter.y) > r) {
            stickCenter.x = Math.max(box.left + r, Math.min(box.right - r, e.clientX));
            stickCenter.y = Math.max(box.top + r, Math.min(box.bottom - r, e.clientY));
        }
        baseEl.style.left = stickCenter.x - box.left + "px";
        baseEl.style.top = stickCenter.y - box.top + "px";
        stickEl.classList.add("down");
        moveStick(e);
    }

    function dropStick() {
        stickPointer = null;
        pulse(null);
        holdKeys([]);
        stickEl.classList.remove("down");
        baseEl.style.left = baseEl.style.top = knobEl.style.transform = "";
    }

    function endStick(e) {
        if (e.pointerId !== stickPointer) return;
        dropStick();
        touched();
    }

    // ---------------------------------------------------------------- buttons

    var activePointers = {};   // pointerId -> button

    function buttonKeys(btn) {
        var keys = btn.getAttribute("data-keys");
        return keys ? keys.split(",") : [];
    }

    function pointerDown(e) {
        var btn = e.currentTarget;
        e.preventDefault();
        touched();
        if (activePointers[e.pointerId]) return;
        activePointers[e.pointerId] = btn;
        try {
            btn.setPointerCapture(e.pointerId);
        } catch (err) {
            // synthetic or already gone pointer - still works without capture
        }
        btn.classList.add("down");
        buttonKeys(btn).forEach(press);
    }

    function pointerUp(e) {
        var btn = activePointers[e.pointerId];
        if (!btn) return;
        delete activePointers[e.pointerId];
        btn.classList.remove("down");
        buttonKeys(btn).forEach(release);
        touched();
        // "back" fires when the finger is lifted on the button, so a stray touch does not leave
        if (btn.getAttribute("data-action") === "back" && e.type === "pointerup") {
            var hit = document.elementFromPoint(e.clientX, e.clientY);
            if (hit === btn || btn.contains(hit)) leave("back");
        }
    }

    function wireButtons() {
        var buttons = document.querySelectorAll(".btn");
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener("pointerdown", pointerDown);
            buttons[i].addEventListener("pointerup", pointerUp);
            buttons[i].addEventListener("pointercancel", pointerUp);
            buttons[i].addEventListener("lostpointercapture", pointerUp);
        }
        stickEl.addEventListener("pointerdown", startStick);
        stickEl.addEventListener("pointermove", moveStick);
        ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
            stickEl.addEventListener(type, endStick);
        });
        document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
        // a real keyboard (development) counts as activity too
        document.addEventListener("keydown", function (e) { if (e.isTrusted) touched(); }, true);
        // never leave a key stuck down
        window.addEventListener("blur", releaseAll);
        window.addEventListener("pagehide", releaseAll);
    }

    // ---------------------------------------------------------------- start

    function main() {
        applyLanguage();
        wireButtons();
        post("hb");
        timers.push(setInterval(function () { post("hb"); }, HEARTBEAT_MS));
        timers.push(setInterval(function () {
            if (!finished && Date.now() - lastInput > IDLE_MS) leave("idle");
        }, 5000));

        window.addEventListener("error", function (e) {
            console.error("[doom] error: " + e.message);
        });

        setStatus(T.loading + "0 %", 0);
        downloadAll().then(function (r) {
            if (finished) return;
            startEngine(r[0], r[1], r[2]);
        }, function (err) {
            // a missing file and a Chromium without file access look the same from here
            var hint = String(err.message || "").split(":")[0];
            if (window.location.protocol === "file:") {
                hint += T.fileHint;
            }
            fail(T.noFiles, hint);
            console.error("[doom] " + err.message);
        });
    }

    main();
})();

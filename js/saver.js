// Screen saver: when nobody has used Hector for a while, silly AI generated clips of cocktail
// glasses run for a minute, then the page is back for three minutes, and so on. A touch ends it at
// once and does nothing else. Never while a drink is made, in Doom or with a window open.

const SAVER = {             // an object, so that tests can shorten the times
    firstS: 30 + 180,       // idle starts 30 s after the last touch, the clips three minutes later
    againS: 180,            // pause between two shows
    showS: 60
};
const SAVER_CLIPS = [1, 2, 3, 4, 5, 6].map(function (n) { return "media/saver/" + n + ".mp4"; });

var saver = null;           // {box, video, clips, errors, started} while the clips run
var saverEnded = 0;

function saverMayRun() {
    return started && MM_status === MM_State.CLOSED && !live && !doomOverlay;
}

function startSaver() {
    if (saver || !saverMayRun()) return;
    let box = document.createElement("div"), video = document.createElement("video");
    box.id = "saver";
    video.muted = true;
    video.playsInline = true;
    box.appendChild(video);
    document.body.appendChild(box);
    saver = {box: box, video: video, clips: [], errors: 0, started: Date.now()};
    video.onended = function () {
        if (saver) saver.errors = 0;
        nextClip();
    };
    video.onerror = clipFailed;
    box.onpointerdown = wakeSaver;
    uiEvent("saver");
    nextClip();
}

function nextClip() {
    if (!saver) return;
    if (!saver.clips.length) {   // all of them once in random order, then again
        saver.clips = SAVER_CLIPS.map(function (c) { return [Math.random(), c]; }).sort().map(function (c) { return c[1]; });
    }
    saver.video.src = saver.clips.pop();
    saver.video.play().catch(function (e) {
        if (e.name === "NotAllowedError") stopSaver();   // everything else: onerror, or the clip was changed
    });
}

function clipFailed() {
    if (!saver) return;
    saver.errors++;
    if (saver.errors >= SAVER_CLIPS.length) {
        stopSaver();             // nothing can be played: rather the normal page than a black one
    } else {
        nextClip();
    }
}

// The box goes away when the finger is up again, otherwise this tap would hit the page below.
function wakeSaver() {
    let box = saver && saver.box;
    if (!box) return;
    stopSaver(true);
    let away = function () { setTimeout(function () { box.remove(); }, 350); };
    window.addEventListener("pointerup", away, {once: true});
    window.addEventListener("pointercancel", away, {once: true});
    setTimeout(away, 3000);
}

function stopSaver(keepBox) {
    if (!saver) return;
    let old = saver;
    saver = null;
    saverEnded = Date.now();
    old.video.onended = old.video.onerror = null;
    old.video.removeAttribute("src");
    old.video.load();            // frees the decoder
    old.video.remove();
    if (keepBox) old.box.className = "woken"; else old.box.remove();
}

function saverTick() {
    if (saver) {
        if (secondsSince(saver.started) >= SAVER.showS || !saverMayRun()) stopSaver();
    } else if (secondsSince(lastTouch) >= SAVER.firstS && secondsSince(saverEnded) >= SAVER.againS) {
        startSaver();
    }
}

setInterval(saverTick, 1000);

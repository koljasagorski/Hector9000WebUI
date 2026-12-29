// "Thank you for your donation" in big letters over the whole page, once after every drink: together with
// the bell. Then the result window with the donation code is back until it closes. If it is closed sooner,
// or the blue screen was there instead, the text comes on the way to the first question.
// The signal is the order that moves the finger of the bell: the display gets it at the same moment as the
// machine. Other rings (settings, alarm, party) have no drink that has just ended. Without a ring the text
// comes a little later by itself.

Object.assign(TEXT.de, {thanks: "Danke für deine Spende!"});
Object.assign(TEXT.en, {thanks: "Thank you for your donation!"});
Object.assign(TEXT.es, {thanks: "¡Gracias por tu donación!"});
Object.assign(TEXT.it, {thanks: "Grazie per la tua donazione!"});
Object.assign(TEXT.nl, {thanks: "Bedankt voor je donatie!"});
Object.assign(TEXT.tr, {thanks: "Bağışın için teşekkürler!"});
Object.assign(TEXT.hi, {thanks: "आपके दान के लिए धन्यवाद!"});
Object.assign(TEXT.la, {thanks: "Gratias pro dono tuo!"});
Object.assign(TEXT.eo, {thanks: "Dankon pro via donaco!"});
Object.assign(TEXT.tlh, {thanks: "qatlho'!"});

const THANKS = {                // an object, so that tests can change the time
    strikeMs: 150,              // from the order to the first stroke: the finger has to swing out
    silentMs: 1000,             // no ring for so long after the end of the drink: without it
    bellMs: 3000,               // a ring later than this after the end is not for the drink
    showMs: 4000
};
var thanksOverlay = null;
var thanksTimer = null;
var thanksSince = 0;            // clock() when it came

// Only for a drink that is there: not after an abort, an error or an empty glass.
function deservesThanks() {
    return live.state === "done" || (live.state === "partial" && !glassEmpty());
}

// the blue screen comes first
function planThanks(ms) {
    clearTimeout(live.thanksTimer);
    if (deservesThanks() && !live.blue && !live.thanked) live.thanksTimer = setTimeout(showThanks, ms);
}

function bellArrived() {
    if (!live) return;
    if (!liveOver()) {
        live.bell = live.phase === "arm_in";    // on its way it may overtake the "end" of the drink
    } else if (!live.bell && clock() - live.overSince < THANKS.bellMs) {
        live.bell = true;
        planThanks(THANKS.strikeMs);
    }
}

function showThanks() {
    stopThanks();
    if (live) live.thanked = true;
    thanksOverlay = document.createElement("div");
    thanksOverlay.id = "thanks-overlay";
    thanksOverlay.innerHTML = textHtml("thanks");
    thanksOverlay.onclick = function () {
        if (clock() - thanksSince >= LIVE_MS.settle) stopThanks();   // not with the second tap of a double tap on "close"
    };
    document.body.appendChild(thanksOverlay);
    thanksSince = clock();
    thanksTimer = setTimeout(stopThanks, THANKS.showMs);
}

// also called when a drink starts
function stopThanks() {
    if (!thanksOverlay) return;
    clearTimeout(thanksTimer);
    thanksOverlay.remove();
    thanksOverlay = null;
    guestSince = clock();    // a tap meant for the text must not answer the question below
    if (live) live.tapped = clock();   // or close the donation code
    else resetTheme();   // the window is closed already: the next guest
}

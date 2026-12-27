// "Thank you for your donation" in big letters over the whole page, once after every drink: a second after
// the bell. Then the result window with the donation code is back until it closes. If it is closed sooner,
// or the blue screen was there instead, the text comes on the way to the first question.
// The controller rings right after the "end" of the drink, so that message is the signal. It also comes
// if the bell is silent.

Object.assign(TEXT.de, {thanks: "Danke für deine Spende!"});
Object.assign(TEXT.en, {thanks: "Thank you for your donation!"});
Object.assign(TEXT.es, {thanks: "¡Gracias por tu donación!"});
Object.assign(TEXT.it, {thanks: "Grazie per la tua donazione!"});
Object.assign(TEXT.nl, {thanks: "Bedankt voor je donatie!"});
Object.assign(TEXT.tr, {thanks: "Bağışın için teşekkürler!"});
Object.assign(TEXT.tlh, {thanks: "qatlho'!"});

const THANKS = {                // an object, so that tests can change the time
    afterMs: 1000,              // after the bell
    showMs: 4000
};
var thanksOverlay = null;
var thanksTimer = null;
var thanksSince = 0;            // clock() when it came

// Only for a drink that is there: not after an abort, an error or an empty glass.
function deservesThanks() {
    return live.state === "done" || (live.state === "partial" && !glassEmpty());
}

function showThanks() {
    stopThanks();
    if (live) live.thanked = true;
    thanksOverlay = document.createElement("div");
    thanksOverlay.id = "thanks-overlay";
    thanksOverlay.innerText = t("thanks");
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
    guestSince = Date.now();    // a tap meant for the text must not answer the question below
    if (live) live.tapped = clock();   // or close the donation code
}

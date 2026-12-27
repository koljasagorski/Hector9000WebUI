// "Thank you for your donation" in big letters over the whole page, once after every drink: when the result
// window closes, by itself or by a tap, and before the guest is back at the first question.

Object.assign(TEXT.de, {thanks: "Danke für deine Spende!"});
Object.assign(TEXT.en, {thanks: "Thank you for your donation!"});
Object.assign(TEXT.es, {thanks: "¡Gracias por tu donación!"});
Object.assign(TEXT.it, {thanks: "Grazie per la tua donazione!"});
Object.assign(TEXT.nl, {thanks: "Bedankt voor je donatie!"});
Object.assign(TEXT.tr, {thanks: "Bağışın için teşekkürler!"});
Object.assign(TEXT.tlh, {thanks: "qatlho'!"});

const THANKS = {                // an object, so that tests can change the time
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

// also called when a drink starts: the text would cover the red button
function stopThanks() {
    if (!thanksOverlay) return;
    clearTimeout(thanksTimer);
    thanksOverlay.remove();
    thanksOverlay = null;
    guestSince = Date.now();    // a tap meant for the text must not answer the question below
}

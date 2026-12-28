// "Calibrate the scale" in the settings: first nothing on it, then something whose weight is known.
// The machine works out the counts per gram and keeps them (Hector9000/scale_calibrate).

const TopicScale = "Hector9000/scale_calibrate";
const SCALE = {min: 100, max: 2000, start: 200, answerMs: 15000};

Object.assign(TEXT.de, {
    scale: "Waage eichen", scaleNew: "Waage eichen (fehlt)", scaleNext: "Weiter", scaleDo: "Eichen", scaleAgain: "Nochmal",
    scaleEmpty: "Nimm alles von der Waage. Auch den Becher.",
    scalePut: "Stell etwas drauf, dessen Gewicht du kennst. Wie schwer ist es?",
    scaleBusy: "Bitte nicht berühren …",
    scaleDone: "Fertig! Vorher zeigte die Waage {shown} g statt {grams} g.",
    scale_moving: "Die Waage wackelt oder antwortet nicht.",
    scale_weight: "Das passt nicht. Steht das Gewicht richtig drauf und stimmt die Zahl?",
    scale_offline: "Die Maschine antwortet nicht.", scale_order: "Bitte von vorn anfangen."
});
Object.assign(TEXT.en, {
    scale: "Calibrate scale", scaleNew: "Calibrate scale (missing)", scaleNext: "Next", scaleDo: "Calibrate", scaleAgain: "Again",
    scaleEmpty: "Take everything off the scale. The cup, too.",
    scalePut: "Put something on it whose weight you know. How heavy is it?",
    scaleBusy: "Please do not touch …",
    scaleDone: "Done! Before, the scale said {shown} g instead of {grams} g.",
    scale_moving: "The scale shakes or does not answer.",
    scale_weight: "That does not fit. Is the weight on the scale, and is the number right?",
    scale_offline: "The machine does not answer.", scale_order: "Please start again."
});

var scaleGrams = SCALE.start;
var scaleStep = "empty";        // empty, put, done, failed
var scaleAsked = null;          // what was sent last, as long as there is no answer
var scaleAnswer = {};
var scaleTimer = null;

function renderScaleButton() {
    document.getElementById("scale-but").className = typeof calibrated === "boolean" ? "CM_button" : "inv";
    document.getElementById("scale-label").innerText = t(calibrated ? "scale" : "scaleNew");
}

function openScale() {
    document.getElementById("mod-config").className = "inv";
    document.getElementById("mod-scale").className = "";
    document.getElementById("mainModal").classList.add("large");
    startScale();
}

function startScale() {
    clearTimeout(scaleTimer);
    scaleStep = "empty";
    scaleAsked = null;
    renderScale();
}

function closeScale() {
    clearTimeout(scaleTimer);
    scaleAsked = null;
    if (MM_status !== MM_State.RUNNING && MM_status !== MM_State.OPENING) return;
    document.getElementById("mod-scale").className = "inv";
    document.getElementById("mod-config").className = "";
    document.getElementById("mainModal").classList.remove("large");
}

function renderScale() {
    let text = scaleAsked ? t("scaleBusy") : scaleStep === "empty" ? t("scaleEmpty") : scaleStep === "put" ? t("scalePut")
        : scaleStep === "done" ? t("scaleDone").replace("{shown}", scaleAnswer.shown).replace("{grams}", scaleAnswer.grams)
        : t("scale_" + scaleAnswer.reason);
    document.getElementById("scale-text").innerText = text;
    document.getElementById("scale-set").className = scaleStep === "put" && !scaleAsked ? "" : "inv";
    document.getElementById("scale-grams").innerText = scaleGrams + " g";
    document.getElementById("scale-go").className = scaleAsked ? "inv" : "CM_button loud";
    document.getElementById("scale-go-label").innerText =
        t({empty: "scaleNext", put: "scaleDo", done: "close", failed: "scaleAgain"}[scaleStep]);
}

function changeScale(grams) {
    scaleGrams = Math.min(SCALE.max, Math.max(SCALE.min, scaleGrams + grams));
    renderScale();
}

function scaleGo() {
    if (scaleAsked) return;
    if (scaleStep === "done") return closeScale();
    if (scaleStep === "failed") return startScale();
    let order = scaleStep === "empty" ? "empty" : String(scaleGrams);
    if (!testing && !publish(TopicScale, order, false, 1)) {
        showToast(t("offline"), 3000);
        return;
    }
    scaleAsked = order;
    renderScale();
    clearTimeout(scaleTimer);
    scaleTimer = setTimeout(function () {
        scaleArrived(JSON.stringify(!testing ? {step: "failed", reason: "offline"}
            : order === "empty" ? {step: "empty"} : {step: "done", grams: Number(order), shown: Math.round(order * 0.56)}));
    }, testing ? 600 : SCALE.answerMs);
}

function scaleArrived(payload) {
    let answer = parseObject(payload);
    if (!answer || !scaleAsked) return;     // another display asked
    if (answer.step === "failed" && !TEXT.de["scale_" + answer.reason]) answer.reason = "offline";
    clearTimeout(scaleTimer);
    scaleAsked = null;
    scaleAnswer = answer;
    scaleStep = answer.step === "empty" ? "put" : answer.step === "done" ? "done" : "failed";
    renderScale();
}

// "Scale" in the settings: what it weighs right now, set that to zero (tare), and calibrate it: first nothing
// on it, then something whose weight is known. The machine works out the counts per gram and keeps them
// (Hector9000/scale_calibrate). The weight (and now and then what the sensor itself counts) is asked from
// the hardware service, one question after the other, only while this menu is open: every question is a
// line in its log, and hector-update takes that for work. Below the weight stands how old it is, so that a
// scale that says nothing is not taken for one that stands still.

const TopicScale = "Hector9000/scale_calibrate";
const TopicWeight = "Hector9000/Hardware/scale_readout";
const TopicRaw = "Hector9000/Hardware/scale_raw";
const TopicTare = "Hector9000/Hardware/scale_tare";
const SCALE = {min: 100, max: 2000, start: 200, answerMs: 15000, askMs: 500, silentMs: 4000, rawEvery: 4, openMs: 300000};

Object.assign(TEXT.de, {
    scale: "Waage", scaleNew: "Waage (nicht geeicht)", scaleTare: "Auf null (Tara)", scaleCal: "Waage eichen", scaleShown: "Gemessen: {shown} g.", scaleInfo: "Rohwert {raw} · vor {s} s", scaleSilent: "Keine Werte seit {s} s", scaleNext: "Weiter", scaleDo: "Eichen", scaleAgain: "Nochmal",
    scaleEmpty: "Nimm alles von der Waage. Auch den Becher.",
    scalePut: "Stell etwas drauf, dessen Gewicht du kennst. Wie schwer ist es?",
    scaleBusy: "Bitte nicht berühren …",
    scaleDone: "Fertig! Vorher zeigte die Waage {shown} g statt {grams} g.",
    scale_moving: "Die Waage wackelt oder antwortet nicht.",
    scale_weight: "Das passt nicht. Steht das Gewicht richtig drauf und stimmt die Zahl?",
    scale_offline: "Die Maschine antwortet nicht.", scale_order: "Bitte von vorn anfangen."
});
Object.assign(TEXT.en, {
    scale: "Scale", scaleNew: "Scale (not calibrated)", scaleTare: "Set to zero (tare)", scaleCal: "Calibrate scale", scaleShown: "Measured: {shown} g.", scaleInfo: "Raw {raw} · {s} s ago", scaleSilent: "No values for {s} s", scaleNext: "Next", scaleDo: "Calibrate", scaleAgain: "Again",
    scaleEmpty: "Take everything off the scale. The cup, too.",
    scalePut: "Put something on it whose weight you know. How heavy is it?",
    scaleBusy: "Please do not touch …",
    scaleDone: "Done! Before, the scale said {shown} g instead of {grams} g.",
    scale_moving: "The scale shakes or does not answer.",
    scale_weight: "That does not fit. Is the weight on the scale, and is the number right?",
    scale_offline: "The machine does not answer.", scale_order: "Please start again."
});

var scaleGrams = SCALE.start;
var scaleStep = "menu";         // menu, then the calibration: empty, put, done, failed
var scaleLive = null;           // timer of the questions for the weight
var scaleOpened = 0, scaleHeard = 0;
var scaleWaits = 0;             // clock() of the question that has no answer yet, 0 = none
var scaleCount = 0;             // questions so far
var scaleRaw = null, scaleWeight = null;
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
    scaleOpened = scaleHeard = clock();
    scaleWaits = scaleCount = 0;
    scaleRaw = null;
    clearInterval(scaleLive);
    scaleLive = setInterval(askWeight, SCALE.askMs);
    startScale("menu");
    showWeight(null);
    askWeight();
}

function startScale(step) {
    clearTimeout(scaleTimer);
    scaleStep = step;
    scaleAsked = null;
    renderScale();
}

function askWeight() {
    if (document.getElementById("mod-scale").className === "inv") {      // closed by somebody else (idle, a drink)
        clearInterval(scaleLive);
    } else if (clock() - scaleOpened > SCALE.openMs) {
        closeScale(true);
    } else {
        let silent = clock() - scaleHeard > SCALE.silentMs;
        if (silent) showWeight(null);
        showScaleInfo(silent);
        if (scaleWaits && clock() - scaleWaits < SCALE.silentMs) return;      // one after the other
        scaleWaits = clock();
        let raw = ++scaleCount % SCALE.rawEvery === 0;
        if (testing) {
            setTimeout(raw ? rawArrived : weightArrived, 200, String(raw ? 8412345 + Math.round(900 * Math.random()) : 212.4 + Math.random()));
        } else {
            publish(raw ? TopicRaw : TopicWeight, "true");
        }
    }
}

function showScaleInfo(silent) {
    let seconds = Math.round((clock() - scaleHeard) / 1000);
    document.getElementById("scale-info").innerText = silent ? t("scaleSilent").replace("{s}", seconds)
        : t("scaleInfo").replace("{raw}", scaleRaw === null ? "–" : Math.round(scaleRaw)).replace("{s}", seconds);
}

function rawArrived(payload) {
    let raw = Number(payload);
    scaleWaits = 0;
    scaleRaw = payload !== "" && Number.isFinite(raw) ? raw : null;     // "nan": it moves
    scaleHeard = clock();
    showScaleInfo(false);
}

function showWeight(grams) {
    scaleWeight = grams;
    document.getElementById("scale-live").innerText = (scaleStep === "menu" ? "" : t("scale") + ": ") + (grams === null ? "– g" : Math.round(grams) + " g");
}

function weightArrived(payload) {
    let grams = Number(payload);
    scaleHeard = clock();
    scaleWaits = 0;
    showScaleInfo(false);
    showWeight(payload !== "" && Number.isFinite(grams) ? grams : null);
}

function tareScale() {
    if (testing) return showWeight(0);
    if (!publish(TopicTare, "true")) showToast(t("offline"), 3000);
}

function closeScale(all) {
    clearTimeout(scaleTimer);
    scaleAsked = null;
    if (scaleStep !== "menu" && all !== true) return startScale("menu");
    clearInterval(scaleLive);
    if (MM_status !== MM_State.RUNNING && MM_status !== MM_State.OPENING) return;
    document.getElementById("mod-scale").className = "inv";
    document.getElementById("mod-config").className = "";
    document.getElementById("mainModal").classList.remove("large");
}

function renderScale() {
    let menu = scaleStep === "menu";
    document.getElementById("scale-title").innerText = t(menu ? "scale" : "scaleCal");
    document.getElementById("scale-live").className = menu ? "" : "small";
    showWeight(scaleWeight);
    document.getElementById("scale-tare").className = menu ? "CM_button" : "inv";
    let text = menu ? "" : scaleAsked ? t("scaleBusy") : scaleStep === "empty" ? t("scaleEmpty") : scaleStep === "put" ? t("scalePut")
        : scaleStep === "done" ? t("scaleDone").replace("{shown}", scaleAnswer.shown).replace("{grams}", scaleAnswer.grams)
        : t("scale_" + scaleAnswer.reason) + (typeof scaleAnswer.shown === "number" ? " " + t("scaleShown").replace("{shown}", scaleAnswer.shown) : "");
    document.getElementById("scale-text").innerText = text;
    document.getElementById("scale-set").className = scaleStep === "put" && !scaleAsked ? "" : "inv";
    document.getElementById("scale-grams").innerText = scaleGrams + " g";
    document.getElementById("scale-go").className = scaleAsked ? "inv" : "CM_button loud";
    document.getElementById("scale-go-label").innerText =
        t({menu: "scaleDo", empty: "scaleNext", put: "scaleDo", done: "close", failed: "scaleAgain"}[scaleStep]);
}

function changeScale(grams) {
    scaleGrams = Math.min(SCALE.max, Math.max(SCALE.min, scaleGrams + grams));
    renderScale();
}

function scaleGo() {
    if (scaleAsked) return;
    if (scaleStep === "done") return closeScale();
    if (scaleStep === "failed" || scaleStep === "menu") return startScale("empty");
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

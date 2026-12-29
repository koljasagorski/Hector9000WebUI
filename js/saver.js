// Screen saver: when nobody has used Hector for a while, calm AI generated clips of drinks
// run for 20 seconds, then the page is back for three minutes, and so on. A touch ends it at
// once and does nothing else. Every other show is the schedule of the congress instead (js/talks.js).
// A quiet line at the bottom tells what Hector has made so far, with the donation code next to it.
// Never while a drink is made, in Doom or with a window open.

const SAVER = {             // an object, so that tests can shorten the times
    firstS: 30 + 180,       // idle starts 30 s after the last touch, the clips three minutes later
    againS: 180,            // pause between two shows
    showS: 20               // two clips of ten seconds
};
Object.assign(TEXT.de, {
    factToday: "Heute schon {n} Drinks gemixt", factLiters: "Heute {n} Liter ausgeschenkt",
    factTotal: "Insgesamt {n} Drinks gemixt", factFavorite: "Am beliebtesten: {n}"
});
Object.assign(TEXT.en, {
    factToday: "{n} drinks mixed today", factLiters: "{n} litres poured today",
    factTotal: "{n} drinks mixed in total", factFavorite: "Most popular: {n}"
});
const FACT_S = 10;          // so long one fact stays: two in a show
const SAVER_CLIPS = [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return "media/saver/" + n + ".mp4"; });

var saver = null;           // {box, video or talks, fact, firstFact, errors, started} while it runs
var saverClips = [];        // still to come, kept from show to show so that every clip gets its turn
var saverNextFact = 0;      // the next show goes on with the facts here
var saverTalksNext = false; // clips and schedule take turns
var saverEnded = 0;

var facts = {};             // last Hector9000/event/facts of the statistics
var chatText = null;        // {text, until}: a line a moderator wrote in the Matrix chat (Hector9000/event/chat_text)

// The backend takes the line away again; "s" is only the limit if it never does. Counted from the arrival:
// the clock of the display may be wrong.
function chatTextArrived(payload) {
    let e = parseObject(payload);
    let seconds = e ? Math.min(Number(e.s) || 0, 3600) : 0;
    chatText = e && typeof e.text === "string" && e.text.trim() && seconds > 0 ?
        {text: e.text.trim().slice(0, 100), until: Date.now() + seconds * 1000} : null;
}

function chatLine() {
    if (chatText && Date.now() >= chatText.until) chatText = null;
    return chatText ? "💬 " + chatText.text : "";
}

function factsArrived(payload) {
    facts = parseObject(payload) || {};
}

// only what is worth telling: no "1 drinks today", nothing without the statistics service
function factTexts() {
    let number = function (n) { return n.toLocaleString(LANGUAGES.find(function (l) { return l.id === baseLang; }).locale, {maximumFractionDigits: 1}); };
    let texts = [];
    let add = function (key, value) { texts.push(t(key).replace("{n}", function () { return value; })); };
    if (facts.today > 1) add("factToday", number(facts.today));
    if (facts.today_ml >= 1500) add("factLiters", number(facts.today_ml / 1000));
    if (facts.total > 1 && facts.total !== facts.today) add("factTotal", number(facts.total));
    if (typeof facts.favorite === "string" && facts.favorite) add("factFavorite", facts.favorite);
    return texts.concat(closedFactTexts());   // more of them while the display is locked
}

function showFact() {
    let texts = factTexts();
    let n = saver.firstFact + Math.floor(secondsSince(saver.started) / FACT_S);
    // written by somebody in the chat: only innerText, never HTML
    saver.fact.innerText = chatLine() || (texts.length ? texts[n % texts.length] : "");
    saverNextFact = n + 1;
}

function saverMayRun() {
    return started && MM_status === MM_State.CLOSED && !live && !doomOverlay && !poweredOff && !broken();
}

function startSaver() {
    if (saver || !saverMayRun()) return;
    let withTalks = saverTalksNext && upcomingTalks().length > 0;   // nothing comes: clips again
    let box = document.createElement("div"), main = document.createElement(withTalks ? "div" : "video");
    box.id = "saver";
    if (withTalks) main.id = "saver-talks";
    box.appendChild(main);
    if (outOfService) {         // locked: whom to ask for a cocktail stays in sight
        let hint = document.createElement("div");
        hint.id = "saver-hint";
        renderClosedHint(hint);
        box.appendChild(hint);
        box.classList.add("locked");
    }
    let line = document.createElement("div"), fact = document.createElement("div"), donate = document.createElement("div");
    let code = document.createElement("img");
    line.id = "saver-line";
    fact.id = "saver-fact";
    donate.id = "saver-donate";
    donate.innerText = t("donate");
    code.src = "media/donate.svg";
    line.append(fact, donate, code);
    box.appendChild(line);
    document.body.appendChild(box);
    saver = {box: box, video: withTalks ? null : main, talks: withTalks ? main : null, fact: fact,
             firstFact: saverNextFact, errors: 0, started: Date.now()};
    saverTalksNext = !withTalks;
    box.onpointerdown = wakeSaver;
    uiEvent("saver");
    showFact();
    if (withTalks) {
        renderTalks(main);
        return;
    }
    main.muted = true;
    main.playsInline = true;
    main.onended = function () {
        if (!saver) return;
        saver.errors = 0;
        if (secondsSince(saver.started) >= SAVER.showS) stopSaver();   // no glimpse of a third clip
        else nextClip();
    };
    main.onerror = clipFailed;
    nextClip();
}

function nextClip() {
    if (!saver) return;
    if (!saverClips.length) {   // all of them once in random order, then again
        saverClips = SAVER_CLIPS.map(function (c) { return [Math.random(), c]; }).sort().map(function (c) { return c[1]; });
    }
    saver.video.src = saverClips.pop();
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
    if (old.video) {
        old.video.onended = old.video.onerror = null;
        old.video.removeAttribute("src");
        old.video.load();        // frees the decoder
        old.video.remove();
    }
    if (keepBox) old.box.classList.add("woken"); else old.box.remove();
}

function saverTick() {
    if (saver) {
        if (secondsSince(saver.started) >= SAVER.showS || !saverMayRun() || (saver.talks && !upcomingTalks().length)) {
            stopSaver();
            return;
        }
        showFact();
        if (saver.talks) renderTalks(saver.talks);
    } else if (secondsIdle() >= SAVER.firstS && secondsSince(saverEnded) >= SAVER.againS) {
        startSaver();
    }
}

setInterval(saverTick, 1000);

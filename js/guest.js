// Who is standing at the bar? Asked before every drink: which language, then with or without alcohol,
// for alcohol "are you 18". Until all are answered, and for guests under 18, only drinks without
// alcohol are on the page at all. This is a question, not an age check: nobody verifies the answer.
// The ice is asked after "order", see askIce() at the end.

Object.assign(TEXT.de, {
    guestTitle: "Mit oder ohne Alkohol", askAlcohol: "Was darf es sein?", withAlcohol: "Mit Alkohol",
    withoutAlcohol: "Ohne Alkohol", askAge: "Bist du 18 oder älter?", yes: "Ja", no: "Nein",
    askIce: "Ist schon Eis im Becher?", askWantIce: "Möchtest du Eis?", putIce: "Gib jetzt bitte Eis in den Becher", iceDone: "Fertig",
    heavyGlass: "Der Becher ist zu voll", lessGlass: "Der Drink passt nicht mehr hinein. Nimm bitte etwas heraus, dann geht es von selbst los.",
    freeOnly: "Hier sind alle Drinks ohne Alkohol.", freeChange: "Neu wählen: oben links"
});
Object.assign(TEXT.en, {
    guestTitle: "With or without alcohol", askAlcohol: "What would you like?", withAlcohol: "With alcohol",
    withoutAlcohol: "Without alcohol", askAge: "Are you 18 or older?", yes: "Yes", no: "No",
    askIce: "Is there ice in your cup already?", askWantIce: "Would you like ice?", putIce: "Please put ice into your cup now", iceDone: "Done",
    heavyGlass: "The cup is too full", lessGlass: "The drink no longer fits. Please take some out, then it starts by itself.",
    freeOnly: "These are all drinks without alcohol.", freeChange: "Choose again: top left"
});

const GUEST = {         // an object, so that tests can shorten the times
    awayS: 60,          // nobody touched the display for this long: the next guest is asked again
    tapMs: 400          // the second tap of a double tap must not answer the next question or open a drink
};
const GUEST_QUESTIONS = {
    alcohol: {text: "askAlcohol", loud: "withAlcohol", quiet: "withoutAlcohol"},
    age: {text: "askAge", loud: "yes", quiet: "no"},
    // a joke for pirates after their age: both answers go on, nothing is kept or counted; texts in js/nerds.js
    downloads: {text: "askDownloads", loud: "downloadsYes", quiet: "downloadsNo"}
};
// In the window of the drink, between "order" and "is there a cup under it". The machine has no ice. Who
// wants some puts it in before the drink: later it would lift the drink over the rim.
const ICE_QUESTIONS = {
    ice: {text: "askIce", loud: "yes", quiet: "no"},
    wantIce: {text: "askWantIce", loud: "yes", quiet: "no"},
    putIce: {text: "putIce", loud: "iceDone"}       // one button
};

const GUEST_FIRST = "language";  // its text is in Main.html, the same in every language

var guestQuestion = GUEST_FIRST; // null = answered
var guestAdult = false;          // true only after "with alcohol" and "yes"
var guestMinor = false;          // said "no" to the age: the menu does not tell how to answer again
var guestLanguages = [];         // all languages in the order of the first question
var guestRanks = {};             // drink id -> its random place in the menu of this guest
var guestSince = 0;              // clock() of the last change of the question; Date.now() can jump back, then no tap would count
var guestAll = null;             // the complete drink list as it came from the backend

// Another order for every guest, so that no language is always the first. Only a new question shuffles:
// the buttons must not move under a finger.
function shuffleLanguages() {
    guestLanguages = LANGUAGES.slice();
    for (let i = guestLanguages.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [guestLanguages[i], guestLanguages[j]] = [guestLanguages[j], guestLanguages[i]];
    }
}

// The menu, too: once per guest, so that a drink stays where it was while they look around, change their
// mind about alcohol, or a new list arrives. Doom is a game and stays behind the drinks.
function shuffleDrinks(drinks) {
    drinks.forEach(function (d) {
        if (!(d.id in guestRanks)) guestRanks[d.id] = isDoomDrink(d.name) ? 1 : Math.random();
    });
    drinks.sort(function (a, b) { return guestRanks[a.id] - guestRanks[b.id]; });
}

// Called by generateButtons(): leaves only the drinks this guest may see. A drink without a clear
// "no alcohol" from the backend counts as alcoholic.
function guestDrinks(json) {
    guestAll = guestAll || JSON.stringify(json);
    if (!guestAdult) {
        json.drinks = json.drinks.filter(function (d) { return d.alcohol === false; });
    }
    shuffleDrinks(json.drinks);
}

// drinks: a new list from the backend, otherwise the same one for another guest
function guestRedraw(drinks) {
    let list = drinks || guestAll;
    if (!list) return;       // no list yet, generateButtons() comes later
    if (drinks) guestAll = null;
    displays.forEach(function (id) { document.getElementById(id).remove(); });
    displays = [];
    displaystate = 0;
    generateButtons(list);
}

function guestBlocks() {
    return guestQuestion !== null || clock() - guestSince < GUEST.tapMs;
}

function guestText(id, question, key) {
    let part = document.getElementById(id);
    part.dataset.text = key;    // applyLanguage() keeps it up to date
    part.dataset.own = question + "_" + key;
    fillText(part);
}

function guestShow(question) {
    guestQuestion = question;
    guestSince = clock();
    document.body.classList.toggle("asking", question !== null);
    document.body.classList.toggle("free", !guestAdult);
    document.body.classList.toggle("minor", guestMinor);
    document.body.classList.toggle("asking-lang", question === "language");
    if (!question) return;
    if (question === "language") {
        shuffleLanguages();
        guestRanks = {};         // the menu is drawn again after the last answer
        fillLanguages("guestLanguage");
        return;
    }
    let q = GUEST_QUESTIONS[question];
    [["guest-text", q.text], ["guest-loud", q.loud], ["guest-quiet", q.quiet]].forEach(function (e) { guestText(e[0], question, e[1]); });
    renderRite();
}

// the next guest: forget the answers and ask from the beginning
function askGuest(question) {
    let redraw = guestAdult;
    guestAdult = guestMinor = iceAnswered = false;
    closeWizard();
    guestShow(question || GUEST_FIRST);
    if (redraw) guestRedraw();
}

// the glass button in the header: the same guest changes their mind, the language is known
function guestButton() {
    if (MM_status === MM_State.CLOSED) askGuest("alcohol");
}

function guestLanguage(id) {
    if (guestQuestion !== "language" || clock() - guestSince < GUEST.tapMs) return;
    changeLanguage(id, true);
    guestShow("alcohol");
}

function guestAnswer(loud) {
    if (!GUEST_QUESTIONS[guestQuestion] || clock() - guestSince < GUEST.tapMs) return;
    if (guestQuestion === "alcohol" && loud) {
        guestShow("age");
        return;
    }
    if (guestQuestion === "downloads") {
        if (loud) publish(TopicLED + "police", "1");   // blue and white for a moment
        guestShow(null);
        return;
    }
    let age = guestQuestion === "age";
    guestAdult = age && loud;
    guestMinor = age && !loud;
    uiEvent("guest", guestAdult ? "alcohol" : "free");
    guestRedraw();
    guestShow(age && lang === "pirate" ? "downloads" : null);
}

//--------- The ice, after "order" ---------------

var iceQuestion = null;     // null = not asked right now
var iceSince = 0;           // clock() of the last question
var iceAnswered = false;    // this guest told it already, looked at another drink and orders again
var iceThen = null;         // what comes after the last answer

// Nobody answers: guestTick() closes the window, as for the cup.
function askIce(then) {
    if (iceAnswered) {
        then();
        return;
    }
    iceThen = then;
    iceShow("ice");
    document.getElementById("mod-drink").className = "inv";
    document.getElementById("mod-ice").className = "";
}

function iceShow(question) {
    iceQuestion = question;
    iceSince = clock();
    let q = ICE_QUESTIONS[question];
    guestText("ice-text", question, q.text);
    guestText("ice-loud", question, q.loud);
    if (q.quiet) guestText("ice-quiet", question, q.quiet);
    document.getElementById("ice-no").className = q.quiet ? "CM_button" : "inv";
    renderRite();
}

function iceAnswer(loud) {
    if (!iceQuestion || DM_status !== DM_State.RUNNING || live || clock() - iceSince < GUEST.tapMs) return;
    let next = {ice: loud ? null : "wantIce", wantIce: loud ? "putIce" : null, putIce: null}[iceQuestion];
    if (next) {
        iceShow(next);
        return;
    }
    uiEvent("ice", iceQuestion === "wantIce" ? "none" : iceQuestion === "ice" ? "had" : "added");
    iceQuestion = null;
    iceAnswered = true;
    document.getElementById("mod-ice").className = "inv";
    iceThen();
}

function iceBack() {
    if (clock() - iceSince >= GUEST.tapMs) closeDrinkModal();
}

// somebody left without ordering
function guestTick() {
    if (secondsIdle() < GUEST.awayS || live || doomOverlay) return;
    if (MM_status === MM_State.RUNNING && DM_status !== DM_State.CLOSED) {
        closeDrinkModal();
    } else if (MM_status === MM_State.CLOSED && guestQuestion !== GUEST_FIRST) {
        askGuest();
    }
}

document.addEventListener("DOMContentLoaded", function () {
    guestShow(GUEST_FIRST);
    setInterval(guestTick, 1000);
});

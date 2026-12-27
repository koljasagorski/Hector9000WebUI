// Who is standing at the bar? Asked before every drink: with or without alcohol, and for alcohol
// "are you 18". Until both are answered, and for guests under 18, only drinks without alcohol are
// on the page at all. This is a question, not an age check: nobody verifies the answer.

Object.assign(TEXT.de, {
    guestTitle: "Mit oder ohne Alkohol", askAlcohol: "Was darf es sein?", withAlcohol: "Mit Alkohol",
    withoutAlcohol: "Ohne Alkohol", askAge: "Bist du 18 oder älter?", yes: "Ja", no: "Nein"
});
Object.assign(TEXT.en, {
    guestTitle: "With or without alcohol", askAlcohol: "What would you like?", withAlcohol: "With alcohol",
    withoutAlcohol: "Without alcohol", askAge: "Are you 18 or older?", yes: "Yes", no: "No"
});

const GUEST = {         // an object, so that tests can shorten the times
    awayS: 60,          // nobody touched the display for this long: the next guest is asked again
    tapMs: 400          // the second tap of a double tap must not answer the next question or open a drink
};
const GUEST_QUESTIONS = {
    alcohol: {text: "askAlcohol", loud: "withAlcohol", quiet: "withoutAlcohol"},
    age: {text: "askAge", loud: "yes", quiet: "no"}
};

var guestQuestion = "alcohol";   // null = answered
var guestAdult = false;          // true only after "with alcohol" and "yes"
var guestSince = 0;              // last change of the question
var guestAll = null;             // the complete drink list as it came from the backend

// Called by generateButtons(): leaves only the drinks this guest may see. A drink without a clear
// "no alcohol" from the backend counts as alcoholic.
function guestDrinks(json) {
    guestAll = guestAll || JSON.stringify(json);
    if (!guestAdult) {
        json.drinks = json.drinks.filter(function (d) { return d.alcohol === false; });
    }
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
    return guestQuestion !== null || Date.now() - guestSince < GUEST.tapMs;
}

function guestShow(question) {
    guestQuestion = question;
    guestSince = Date.now();
    document.body.classList.toggle("asking", question !== null);
    if (!question) return;
    let q = GUEST_QUESTIONS[question];
    [["guest-text", q.text], ["guest-loud", q.loud], ["guest-quiet", q.quiet]].forEach(function (e) {
        document.getElementById(e[0]).dataset.text = e[1];   // applyLanguage() keeps it up to date
        document.getElementById(e[0]).innerText = t(e[1]);
    });
}

// the next guest: forget the answers and ask from the beginning
function askGuest() {
    let redraw = guestAdult;
    guestAdult = false;
    closeWizard();
    guestShow("alcohol");
    if (redraw) guestRedraw();
}

function guestButton() {
    if (MM_status === MM_State.CLOSED) askGuest();
}

function guestAnswer(loud) {
    if (!guestQuestion || Date.now() - guestSince < GUEST.tapMs) return;
    if (guestQuestion === "alcohol" && loud) {
        guestShow("age");
        return;
    }
    guestAdult = guestQuestion === "age" && loud;
    uiEvent("guest", guestAdult ? "alcohol" : "free");
    guestRedraw();
    guestShow(null);
}

// somebody left without ordering
function guestTick() {
    if (secondsSince(lastTouch) < GUEST.awayS || live || doomOverlay) return;
    if (MM_status === MM_State.RUNNING && DM_status !== DM_State.CLOSED) {
        closeDrinkModal();
    } else if (MM_status === MM_State.CLOSED && guestQuestion !== "alcohol") {
        askGuest();
    }
}

document.addEventListener("DOMContentLoaded", function () {
    guestShow("alcohol");
    setInterval(guestTick, 1000);
});

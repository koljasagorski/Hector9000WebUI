// Cocktail wizard: a few questions for guests who do not know what they want, then the three drinks
// that fit best. It knows a drink only by its ingredients (get_drinks of the backend; without them
// there is no wizard) and asks only what makes a difference between the drinks that can be made
// right now for this guest. With or without alcohol was already asked by js/guest.js.

Object.assign(TEXT.de, {
    wizard: "Du weißt nicht, was du trinken möchtest?", wizardOf: "Frage {n} von {all}", wizardAny: "Egal", wizardBack: "Zurück",
    wizardMenu: "Alle Getränke", wizardAgain: "Nochmal", wizardResult: "Das passt zu dir", wizardBest: "Passt am besten",
    wizSweet: "Magst du es süß?", wizSweetYes: "Gern süß", wizSweetNo: "Lieber herb",
    wizFizzy: "Soll es prickeln?", wizFizzyYes: "Mit Sprudel", wizFizzyNo: "Ohne Sprudel",
    wizStrong: "Wie stark darf es sein?", wizStrongYes: "Kräftig", wizStrongNo: "Leicht",
    wizAwake: "Soll es wach machen?", wizAwakeYes: "Ja, mit Koffein", wizAwakeNo: "Ohne Koffein",
    wizSpirit: "Was soll drin sein?"
});
Object.assign(TEXT.en, {
    wizard: "Don't know what you want to drink?", wizardOf: "Question {n} of {all}", wizardAny: "Don't care", wizardBack: "Back",
    wizardMenu: "All drinks", wizardAgain: "Again", wizardResult: "Made for you", wizardBest: "Best match",
    wizSweet: "Do you like it sweet?", wizSweetYes: "Sweet", wizSweetNo: "Rather not",
    wizFizzy: "Should it sparkle?", wizFizzyYes: "Sparkling", wizFizzyNo: "Still",
    wizStrong: "How strong?", wizStrongYes: "Strong", wizStrongNo: "Light",
    wizAwake: "Should it wake you up?", wizAwakeYes: "Yes, caffeine", wizAwakeNo: "No caffeine",
    wizSpirit: "What should be in it?"
});

// How an ingredient tastes, by its code in the backend. sweet: about the sugar in g per 100 ml, less
// for bitter ones, below zero for sour ones. Only a rough guide to sort the drinks, change it freely.
const WIZARD_TASTE = {
    gin: {sweet: 0}, rum: {sweet: 0}, vodka: {sweet: 0}, tequila: {sweet: 0}, cachaca: {sweet: 0},
    coin: {sweet: 25}, mmix: {sweet: 10},
    tonic: {sweet: 3, fizzy: true}, gga: {sweet: 8, fizzy: true}, gibe: {sweet: 9, fizzy: true},
    coke: {sweet: 10, fizzy: true, awake: true}, mate: {sweet: 4, fizzy: true, awake: true},
    oj: {sweet: 9}, pine: {sweet: 12}, mango: {sweet: 13},
    lemon: {sweet: -20}, lime: {sweet: -20}, lms: {sweet: -20},
    gren: {sweet: 65}, raspberry: {sweet: 65}, cocos: {sweet: 60}
};
const WIZARD_ID = "wizard";
const WIZARD_SHOW = 3;          // so many drinks at the end
const WIZARD_DIFFERENCE = 0.3;  // a question is worth asking if the drinks differ at least this much (0 to 1)
const WIZARD_SPIRITS = 5;       // no more answers than fit on the page
// Every question has a value from 0 (the "no" answer) to 1 (the "yes" answer) for every drink.
const WIZARD_QUESTIONS = [
    {id: "sweet", text: "wizSweet", yes: "wizSweetYes", no: "wizSweetNo", weight: 1},
    {id: "fizzy", text: "wizFizzy", yes: "wizFizzyYes", no: "wizFizzyNo", weight: 1},
    {id: "strong", text: "wizStrong", yes: "wizStrongYes", no: "wizStrongNo", weight: 1},
    {id: "awake", text: "wizAwake", yes: "wizAwakeYes", no: "wizAwakeNo", weight: 2}
];

var wizardDrinks = [];     // the drinks this guest may see, with their ingredients
var wizard = null;         // {questions, answers, best, since} while it is open; best: the result

// Called by generateButtons() with the drinks of this guest.
function addWizard(json) {
    wizardDrinks = json.drinks.filter(function (d) {
        return d.id !== SURPRISE_ID && !isDoomDrink(d.name) && Array.isArray(d.ingredients) && d.ingredients.length;
    });
    if (wizardDrinks.length > WIZARD_SHOW) {
        json.drinks.unshift({name: t("wizard"), id: WIZARD_ID, alcohol: false});
    }
}

function between(value, from, to) {
    return Math.max(0, Math.min(1, (value - from) / (to - from)));
}

function wizardValues(drink) {
    let all = 0, known = 0, sugar = 0, spirit = 0, fizzy = false, awake = false;
    drink.ingredients.forEach(function (i) {
        let ml = Number(i.ml) || 0;
        let taste = Object.prototype.hasOwnProperty.call(WIZARD_TASTE, i.code) ? WIZARD_TASTE[i.code] : null;
        all += ml;
        if (i.alcohol) spirit += ml;
        if (!taste) return;
        known += ml;
        sugar += ml * taste.sweet;
        fizzy = fizzy || !!taste.fizzy;
        awake = awake || !!taste.awake;
    });
    return {
        sweet: known ? between(sugar / known, 2, 10) : 0.5,
        fizzy: fizzy ? 1 : 0,
        strong: all ? between(spirit / all, 0.08, 0.25) : 0,
        awake: awake ? 1 : 0
    };
}

function wizardHas(drink, code) {
    return drink.ingredients.some(function (i) { return i.code === code; });
}

// Whoever asked for alcohol gets alcohol, as with the surprise. The others have only drinks without it.
function wizardAvailable() {
    let drinks = wizardDrinks.filter(function (d) { return !missingFor(d.id).length; });
    let strong = drinks.filter(function (d) { return d.alcohol; });
    return strong.length ? strong : drinks;
}

function wizardQuestions(drinks) {
    let values = drinks.map(wizardValues);
    let questions = WIZARD_QUESTIONS.filter(function (q) {
        let v = values.map(function (e) { return e[q.id]; });
        return Math.max.apply(null, v) - Math.min.apply(null, v) >= WIZARD_DIFFERENCE;
    }).map(function (q) {
        return Object.assign({options: [{text: q.yes, wish: 1}, {text: q.no, wish: 0}]}, q);
    });
    let spirits = {};
    drinks.forEach(function (d) {
        d.ingredients.forEach(function (i) {
            if (!i.alcohol) return;
            spirits[i.code] = spirits[i.code] || {name: i.name, wish: i.code, drinks: 0};
            spirits[i.code].drinks++;
        });
    });
    spirits = Object.values(spirits).sort(function (a, b) { return b.drinks - a.drinks; }).slice(0, WIZARD_SPIRITS);
    if (spirits.length > 1) questions.push({id: "spirit", text: "wizSpirit", options: spirits, weight: 2});
    return questions;
}

// The drinks in the order in which they fit, equal ones in random order.
function wizardRank(drinks, questions, answers) {
    return drinks.map(function (d) {
        let values = wizardValues(d), score = 0;
        questions.forEach(function (q, i) {
            let wish = answers[i];
            if (wish === null) return;   // does not matter
            score += q.weight * (q.id === "spirit" ? (wizardHas(d, wish) ? 1 : 0) : 1 - Math.abs(wish - values[q.id]));
        });
        return {drink: d, score: score, luck: Math.random()};
    }).sort(function (a, b) {
        return Math.abs(b.score - a.score) > 1e-9 ? b.score - a.score : a.luck - b.luck;
    }).map(function (e) { return e.drink; });
}

function startWizard() {
    let drinks = wizardAvailable();
    if (!drinks.length) {
        showToast(t("allEmpty"), 3000);
        return;
    }
    wizard = {questions: wizardQuestions(drinks), answers: [], best: null, since: Date.now()};
    uiEvent("wizard", "start");
    wizardNext();
}

function closeWizard() {
    wizard = null;
    guestSince = Date.now();     // the second tap of a double tap must not open the drink below
    renderWizard();
}

// the second tap of a double tap is no answer to the next question
function wizardTooFast() {
    return !wizard || MM_status !== MM_State.CLOSED || Date.now() - wizard.since < GUEST.tapMs;
}

function wizardNext() {
    wizard.since = Date.now();
    wizard.best = null;
    if (wizard.answers.length >= wizard.questions.length) {
        wizard.best = wizardRank(wizardAvailable(), wizard.questions, wizard.answers).slice(0, WIZARD_SHOW);
        uiEvent("wizard", "result");
    }
    renderWizard();
}

// index of the answer, null = does not matter
function wizardAnswer(index) {
    if (wizardTooFast() || wizard.best) return;
    wizard.answers.push(index === null ? null : wizard.questions[wizard.answers.length].options[index].wish);
    wizardNext();
}

function wizardBack() {
    if (wizardTooFast()) return;
    if (!wizard.answers.length) {
        closeWizard();
        return;
    }
    wizard.answers.pop();
    wizardNext();
}

function wizardRestart() {
    if (!wizardTooFast()) startWizard();
}

function wizardLeave() {
    if (!wizardTooFast()) closeWizard();
}

// "back" in the drink window leads here again
function wizardOpen(button) {
    if (!wizardTooFast()) openDrinkModal(button);
}

function wizardCard(drink, i) {
    return '<div class="wizard-drink' + (drink.alcohol ? " alc" : "") + '" onclick="wizardOpen(this)" d_id="' + escapeHtml(drink.id) +
        '" d_color="' + escapeHtml(drink.color) + '" d_name="' + escapeHtml(drink.name) + '">' +
        '<div class="wizard-best">' + (i === 0 ? escapeHtml(t("wizardBest")) : "") + "</div>" +
        '<div class="wizard-name">' + escapeHtml(drink.name) + "</div>" +
        '<div class="wizard-ingredients">' + drink.ingredients.map(function (e) { return escapeHtml(ingredientName(e.name)); }).join(", ") + "</div></div>";
}

function renderWizard() {
    document.body.classList.toggle("wizard", !!wizard);
    if (!wizard) return;
    let set = function (id, html) { document.getElementById(id).innerHTML = html; };
    let button = function (key, action) {
        return '<div onclick="' + action + '">' + escapeHtml(t(key)) + "</div>";
    };
    let choices = document.getElementById("wizard-choices");
    if (wizard.best) {
        set("wizard-step", "");
        set("wizard-text", escapeHtml(t("wizardResult")));
        choices.className = "result";
        choices.innerHTML = wizard.best.map(wizardCard).join("");
        set("wizard-buttons", button("wizardBack", "wizardBack()") + button("wizardAgain", "wizardRestart()") + button("wizardMenu", "wizardLeave()"));
        return;
    }
    let n = wizard.answers.length, q = wizard.questions[n];
    set("wizard-step", escapeHtml(t("wizardOf").replace("{n}", n + 1).replace("{all}", wizard.questions.length)));
    set("wizard-text", escapeHtml(t(q.text)));
    choices.className = q.options.length === 4 ? "many four" : q.options.length > 4 ? "many" : "";
    choices.innerHTML = q.options.map(function (o, i) {
        return '<div onclick="wizardAnswer(' + i + ')">' + escapeHtml(o.text ? t(o.text) : ingredientName(o.name)) + "</div>";
    }).join("");
    set("wizard-buttons", button("wizardBack", "wizardBack()") + button("wizardAny", "wizardAnswer(null)"));
}

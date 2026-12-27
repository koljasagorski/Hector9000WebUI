// New drinks without code: name, ingredients and amounts in the settings. The machine keeps them
// (Hector9000/save_own_drink) and sends the new drink list, so they are on the menu at once and count
// everywhere: question about alcohol, lock of alcohol, empty bottles, wizard, surprise, donation.

Object.assign(TEXT.de, {
    own: "Eigene Cocktails", ownNew: "Neuer Cocktail", ownNone: "Noch keine eigenen Cocktails", ownName: "Name des Cocktails",
    ownSum: "Zusammen {n} von höchstens {max} ml", ownFull: "Mehr passt nicht ins Glas: höchstens {max} ml",
    ownStrong: "Höchstens {max} ml Alkohol pro Glas", ownMany: "Höchstens {max} Zutaten", ownGone: "Zutat fehlt",
    ownTaken: "Diesen Namen gibt es schon", ownEnough: "Höchstens {max} eigene Cocktails", ownEmpty: "Erst Zutaten wählen",
    ownDelete: "Löschen", ownSure: "Wirklich löschen?", ownDeleted: "Gelöscht", space: "Leerzeichen"
});
Object.assign(TEXT.en, {
    own: "Own cocktails", ownNew: "New cocktail", ownNone: "No own cocktails yet", ownName: "Name of the cocktail",
    ownSum: "{n} of at most {max} ml together", ownFull: "No more fits into the glass: at most {max} ml",
    ownStrong: "At most {max} ml of alcohol per glass", ownMany: "At most {max} ingredients", ownGone: "ingredient missing",
    ownTaken: "This name exists already", ownEnough: "At most {max} own cocktails", ownEmpty: "Choose ingredients first",
    ownDelete: "Delete", ownSure: "Really delete?", ownDeleted: "Deleted", space: "Space"
});

const OWN_MS = {answer: 5000, hold: 450, repeat: 80, sure: 4000};    // answer: as in js/recipes.js; hold, repeat: arrows
const OWN_STEP = 5;                 // ml
const OWN_KEYS = ["1234567890ß", "qwertzuiopü", "asdfghjklöä", "yxcvbnm-&'."];
var ownData = null;                 // the last answer: {drinks, ingredients, limits}
var ownDraft = null;                // {id, name, ml: {code: ml}, before, busy, sure} while one is changed
var ownTyping = null;               // {text, shift} while the name is typed
var ownTimer = null, ownHold = null, ownSureTimer = null;

function ownVisible() {
    return document.getElementById("mod-own").className !== "inv";
}

function openOwn() {
    document.getElementById("mod-config").className = "inv";
    document.getElementById("mod-own").className = "";
    document.getElementById("mainModal").classList.add("large");
    ownData = ownDraft = ownTyping = null;
    renderOwn("askBottles");
    askOwn();
}

// "back": from the name to the amounts, from there to the list, from there to the settings
function ownBack() {
    if (ownDraft && ownDraft.busy) return;
    if (ownTyping && ownDraft.name) {
        ownTyping = null;
    } else if (ownDraft) {
        ownDraft = ownTyping = null;
    } else {
        clearTimeout(ownTimer);
        if (MM_status !== MM_State.RUNNING && MM_status !== MM_State.OPENING) return;
        document.getElementById("mod-own").className = "inv";
        document.getElementById("mod-config").className = "";
        document.getElementById("mainModal").classList.remove("large");
        return;
    }
    renderOwn();
}

// a tap next to the window must not throw away what somebody just typed
function ownUnsaved() {
    return ownVisible() && !!ownDraft;
}

function askOwn() {
    clearTimeout(ownTimer);
    if (!ownVisible()) return;
    if (testing) {
        testOwn("get", null, ownArrived);
    } else if (!publish(TopicOwnDrinks, "true")) {
        renderOwn("offline");
    }
    ownTimer = setTimeout(function () {
        if (!ownDraft) renderOwn("noBottles");
        askOwn();
    }, OWN_MS.answer);
}

function ownArrived(payload) {
    let answer = parseObject(payload);
    if (!ownVisible() || ownDraft || !answer || !Array.isArray(answer.drinks) || !Array.isArray(answer.ingredients) || !answer.limits) return;
    clearTimeout(ownTimer);
    ownData = answer;
    renderOwn();
}

//--------- Name ---------------

function typeOwnName() {
    if (ownDraft.busy) return;
    ownTyping = {text: ownDraft.name, shift: !ownDraft.name};
    renderOwn();
}

// a key of the on-screen or of a real keyboard
function ownKey(key) {
    if (!ownTyping) return;
    if (key === "Enter") {
        ownNameDone();
        return;
    } else if (key === "Escape") {
        ownBack();
        return;
    } else if (key === "Shift") {
        ownTyping.shift = !ownTyping.shift;
    } else if (key === "Backspace") {
        ownTyping.text = ownTyping.text.slice(0, -1);
        ownTyping.shift = !ownTyping.text;
    } else if (key.length === 1 && ownTyping.text.length < ownData.limits.name && !(key === " " && /(^| )$/.test(ownTyping.text))) {
        ownTyping.text += ownTyping.shift && key !== "ß" ? key.toUpperCase() : key;
        ownTyping.shift = key === " ";      // names of cocktails: every word begins with a capital letter
    }
    renderOwnName();
}

function ownNameDone() {
    let name = ownTyping.text.trim();
    if (!name) return;
    if (isDoomDrink(name)) {        // that one is the game
        showToast(t("ownTaken"), 3000);
        return;
    }
    ownDraft.name = name;
    ownTyping = null;
    renderOwn();
}

function buildOwnKeys() {
    let keys = document.getElementById("own-keys");
    if (keys.childElementCount) return;
    let addKey = function (row, label, key, cls) {
        let e = document.createElement("div");
        e.className = "CM_button " + (cls || "");
        if (label) e.innerText = label; else e.dataset.key = key;
        e.onclick = function () { ownKey(key); };
        row.appendChild(e);
    };
    OWN_KEYS.concat("").forEach(function (chars, i) {
        let row = document.createElement("div");
        row.className = "lock-row";
        chars.split("").forEach(function (c) { addKey(row, null, c); });
        if (i === OWN_KEYS.length) {
            addKey(row, "⇧", "Shift", "wide own-shift");
            addKey(row, t("space"), " ", "space");
            addKey(row, t("del"), "Backspace", "wide");
        }
        keys.appendChild(row);
    });
}

function renderOwnName() {
    document.getElementById("own-input").innerText = ownTyping.text;
    document.querySelectorAll("#own-keys [data-key]").forEach(function (e) {
        e.innerText = ownTyping.shift && e.dataset.key !== "ß" ? e.dataset.key.toUpperCase() : e.dataset.key;
    });
    document.querySelector(".own-shift").classList.toggle("loud", ownTyping.shift);
    document.getElementById("own-ok").classList.toggle("end", !ownTyping.text.trim());
}

//--------- Ingredients and amounts ---------------

function ownState(draft) {
    return JSON.stringify([draft.name, ownItems(draft)]);
}

function newOwn() {
    if (ownData.drinks.length >= ownData.limits.drinks) {
        showToast(t("ownEnough").replace("{max}", ownData.limits.drinks), 3000);
        return;
    }
    ownDraft = {id: null, name: "", ml: {}, busy: false, sure: false};
    ownDraft.before = ownState(ownDraft);
    typeOwnName();
}

function editOwn(index) {
    let drink = ownData.drinks[index];
    ownDraft = {id: drink.id, name: drink.name, ml: {}, busy: false, sure: false};
    ownDraft.before = JSON.stringify([drink.name, drink.ingredients.map(function (i) { return {code: i.code, ml: i.ml}; })]);
    drink.ingredients.forEach(function (i) { ownDraft.ml[i.code] = i.ml; });
    renderOwn();
}

// What goes into the glass, in this order: spirits first, then the most first. Only connected bottles.
function ownItems(draft) {
    return ownData.ingredients.filter(function (i) { return draft.ml[i.code] > 0; }).sort(function (a, b) {
        return (b.alcohol ? 1 : 0) - (a.alcohol ? 1 : 0) || draft.ml[b.code] - draft.ml[a.code];
    }).map(function (i) { return {code: i.code, ml: draft.ml[i.code]}; });
}

function ownTotal(onlyAlcohol) {
    return ownData.ingredients.reduce(function (sum, i) { return sum + (onlyAlcohol && !i.alcohol ? 0 : ownDraft.ml[i.code] || 0); }, 0);
}

// why there cannot be more of this, null if there can
function ownLimit(item) {
    let max = ownData.limits;
    if (!ownDraft.ml[item.code] && ownItems(ownDraft).length >= max.ingredients) return t("ownMany").replace("{max}", max.ingredients);
    if (item.alcohol && ownTotal(true) + OWN_STEP > max.alcohol_ml) return t("ownStrong").replace("{max}", max.alcohol_ml);
    if (ownTotal() + OWN_STEP > max.max_ml) return t("ownFull").replace("{max}", max.max_ml);
    return null;
}

function changeOwn(index, up, held) {
    if (!ownDraft || ownDraft.busy) return false;
    let item = ownData.ingredients[index], ml = ownDraft.ml[item.code] || 0, limit = up ? ownLimit(item) : null;
    if (limit || (!up && !ml)) {
        if (limit && !held) showToast(limit, 3000);
        return false;
    }
    ownDraft.ml[item.code] = Math.max(0, ml + (up ? OWN_STEP : -OWN_STEP));
    renderOwnAmounts();
    return true;
}

// one step on touch, more while the finger stays
function holdOwn(index, up) {
    releaseOwn();
    if (!changeOwn(index, up)) return;
    ownHold = setTimeout(function () {
        ownHold = setInterval(function () { if (!changeOwn(index, up, true)) releaseOwn(); }, OWN_MS.repeat);
    }, OWN_MS.hold);
}

function releaseOwn() {
    clearTimeout(ownHold);      // the same list of numbers as setInterval
    ownHold = null;
}
["pointerup", "pointercancel", "blur"].forEach(function (e) { window.addEventListener(e, releaseOwn, true); });

function renderOwnAmounts() {
    let changed = ownState(ownDraft) !== ownDraft.before;
    ownData.ingredients.forEach(function (item, i) {
        let row = document.getElementById("own-list").children[i], ml = ownDraft.ml[item.code] || 0;
        row.classList.toggle("in", ml > 0);
        row.querySelector(".amount-ml").innerText = ml ? ml + " ml" : "–";
        row.querySelector(".own-less").classList.toggle("end", !ml);
        row.querySelector(".own-more").classList.toggle("end", !!ownLimit(item));
    });
    document.getElementById("own-sum").innerText = t("ownSum").replace("{n}", ownTotal()).replace("{max}", ownData.limits.max_ml);
    document.getElementById("own-save").classList.toggle("end", ownDraft.busy || !changed || !ownItems(ownDraft).length);
}

//--------- Save and delete ---------------

// sends it, or says why not; the answer comes to ownSaved()
function orderOwn(topic, what, order) {
    if (live || machineBusy) {      // the machine would answer only after the drink
        showToast(t("pumpBusy"), 3000);
        return;
    }
    if (!testing && !publish(topic, JSON.stringify(order), false, 1)) {
        showToast(t("offline"), 3000);
        return;
    }
    ownDraft.busy = what;
    clearTimeout(ownTimer);
    ownTimer = setTimeout(function () { ownFailed(t("notSaved") + ". " + t("noBottles")); }, OWN_MS.answer);
    if (testing) testOwn(what, order, function (payload) { ownSaved(what, payload); });
    renderOwn();
}

function saveOwn() {
    if (!ownDraft || ownDraft.busy) return;
    let items = ownItems(ownDraft);
    if (!items.length) {
        showToast(t("ownEmpty"), 3000);
        return;
    }
    if (ownState(ownDraft) === ownDraft.before) return;
    let order = {name: ownDraft.name, ingredients: items};
    if (ownDraft.id !== null) order.id = ownDraft.id;
    orderOwn(TopicOwnSave, "save", order);
}

function deleteOwn() {
    if (!ownDraft || ownDraft.busy) return;
    clearTimeout(ownSureTimer);
    if (!ownDraft.sure) {
        let draft = ownDraft;
        draft.sure = true;
        ownSureTimer = setTimeout(function () {
            draft.sure = false;
            if (draft === ownDraft && !ownTyping) renderOwn();
        }, OWN_MS.sure);
        renderOwn();
        return;
    }
    ownDraft.sure = false;
    orderOwn(TopicOwnDelete, "delete", {id: ownDraft.id});
}

function ownFailed(text) {
    clearTimeout(ownTimer);
    if (!ownDraft) return;
    ownDraft.busy = false;
    showToast(text, 4000);
    renderOwn();
}

function ownSaved(what, payload) {
    let answer = parseObject(payload);
    if (!answer || !ownDraft || ownDraft.busy !== what) return;
    if (!answer.ok) {
        ownFailed(answer.reason === "taken" ? t("ownTaken") : answer.reason === "full" ? t("ownEnough").replace("{max}", ownData.limits.drinks) : t("notSaved"));
        return;
    }
    ownDraft = null;
    showToast(t(what === "save" ? "saved" : "ownDeleted"));
    if (!ownVisible()) return;
    renderOwn("askBottles");
    askOwn();           // shows what the machine really has
}

//--------- Drawing ---------------

function ownRow(drink, index) {
    return '<div class="recipe' + (drink.available ? "" : " end") + '" onclick="editOwn(' + index + ')"><div class="recipe-name">' + escapeHtml(drink.name) +
        '</div><div class="recipe-ml">' + escapeHtml(drink.available ? drink.ingredients.reduce(function (sum, i) { return sum + i.ml; }, 0) + " ml" : t("ownGone")) + "</div></div>";
}

function ownAmountRow(item, index) {
    let arrow = function (up) {
        return '<div class="amount-but ' + (up ? "own-more" : "own-less") + '" onpointerdown="holdOwn(' + index + ", " + up + ')" oncontextmenu="return false"><i class="fas fa-caret-' + (up ? "up" : "down") + '"></i></div>';
    };
    return '<div class="amount"><div class="amount-name">' + escapeHtml(ingredientName(item.name)) + "</div>" + arrow(false) + '<div class="amount-ml"></div>' + arrow(true) + "</div>";
}

function renderOwn(note) {
    let element = function (id) { return document.getElementById(id); };
    let show = function (id, on, cls) { element(id).className = on ? cls || "" : "inv"; };
    releaseOwn();
    if (!ownDraft && !note && !ownData.drinks.length) note = "ownNone";
    element("own-title").innerText = ownTyping ? t("ownName") : ownDraft ? ownDraft.name : t("own");
    show("own-rename", ownDraft && !ownTyping, "fas fa-pen");
    element("own-head").onclick = ownDraft && !ownTyping ? typeOwnName : null;
    show("own-sum", ownDraft && !ownTyping);
    show("own-note", note && !ownDraft);
    element("own-note").innerText = note ? t(note) : "";
    show("own-list", !ownTyping && (ownDraft || !note), ownDraft ? "edit" : "");
    show("own-type", ownTyping);
    show("own-ok", ownTyping, "CM_button loud");
    show("own-new", !ownDraft && ownData && (!note || note === "ownNone"), "CM_button loud");
    show("own-delete", ownDraft && !ownTyping && ownDraft.id !== null, "CM_button" + (ownDraft && ownDraft.sure ? " armed" : ""));
    element("own-delete-text").innerText = t(ownDraft && ownDraft.sure ? "ownSure" : "ownDelete");
    show("own-save", ownDraft && !ownTyping, "CM_button loud");
    if (ownTyping) {
        buildOwnKeys();
        renderOwnName();
    } else if (ownDraft) {
        element("own-list").innerHTML = ownData.ingredients.map(ownAmountRow).join("");
        renderOwnAmounts();
    } else {
        element("own-list").innerHTML = note ? "" : ownData.drinks.map(ownRow).join("");
    }
}

//--------- The machine for ?testing ---------------

function testOwn(what, order, answer) {
    if (testCase === "silent") return;
    let bottles = [];
    testDrinks.forEach(function (d) {
        d.ingredients.forEach(function (i) {
            if (!bottles.some(function (b) { return b.code === i.code; })) bottles.push({code: i.code, name: i.name, alcohol: i.alcohol});
        });
    });
    let reply = {ok: true, id: null, reason: null};
    if (what === "get") {
        reply = {drinks: testDrinks.filter(function (d) { return d.own; }).map(function (d) { return Object.assign({available: true}, d); }),
            ingredients: bottles, limits: {drinks: 40, name: 24, ingredients: 6, min_ml: 5, max_ml: 300, alcohol_ml: 100}};
    } else if (what === "delete") {
        testDrinks = testDrinks.filter(function (d) { return d.id !== order.id; });
    } else if (testDrinks.some(function (d) { return d.id !== order.id && d.name.toLowerCase() === order.name.toLowerCase(); })) {
        reply = {ok: false, id: null, reason: "taken"};
    } else {
        let items = order.ingredients.map(function (i) {
            return Object.assign({ml: i.ml, recipe_ml: i.ml}, bottles.find(function (b) { return b.code === i.code; }));
        });
        let drink = {id: order.id || Date.now(), name: order.name, own: true, color: "#ff3070", ingredients: items,
            alcohol: items.some(function (i) { return i.alcohol; })};
        testDrinks = testDrinks.filter(function (d) { return d.id !== order.id; }).concat(drink);
    }
    setTimeout(function () {
        if (what !== "get" && reply.ok) DrinkSubscriber(JSON.stringify({drinks: testDrinks}));
        answer(JSON.stringify(reply));
    }, 200);
}

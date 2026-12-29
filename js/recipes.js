// Two things in the settings about alcohol:
// - "no alcohol right now": everything goes on as usual, but "order" for a drink with alcohol only
//   says that there is none before the evening. Stored in the browser like the lock of the device.
// - how much of its spirits every drink gets. The machine keeps it (Hector9000/set_alcohol).

Object.assign(TEXT.de, {
    lockAlcohol: "Alkohol sperren", unlockAlcohol: "Alkohol freigeben",
    alcoholLocked: "Alkohol ist gesperrt", alcoholUnlocked: "Alkohol ist wieder frei", sorry: "Es tut mir leid!",
    noAlcoholNow: "Tagsüber können wir keine alkoholischen Getränke rausgeben. Komm gerne heute Abend wieder!",
    amounts: "Alkoholmengen", amountsNone: "Keine Cocktails mit Alkohol", asRecipe: "Rezept: {n} ml", save: "Speichern", saved: "Gespeichert",
    notSaved: "Nicht gespeichert"
});
Object.assign(TEXT.en, {
    lockAlcohol: "Lock alcohol", unlockAlcohol: "Unlock alcohol",
    alcoholLocked: "Alcohol is locked", alcoholUnlocked: "Alcohol is unlocked", sorry: "I am sorry!",
    noAlcoholNow: "We cannot serve alcoholic drinks during the day. Please come back this evening!",
    amounts: "Alcohol amounts", amountsNone: "No drinks with alcohol", asRecipe: "Recipe: {n} ml", save: "Save", saved: "Saved",
    notSaved: "Not saved"
});

//--------- No alcohol right now ---------------

const NO_ALCOHOL_KEY = "hector9000.noalcohol";
var noAlcohol = readSetting(NO_ALCOHOL_KEY) === "1";

function applyNoAlcohol(on) {
    noAlcohol = on;
    document.body.classList.toggle("no-alcohol", on);   // then the menu does not send guests back to the question
    document.getElementById("alcohol-but").classList.toggle("armed", on);
    document.getElementById("alcohol-label").innerText = t(on ? "unlockAlcohol" : "lockAlcohol");
}

function toggleNoAlcohol() {
    applyNoAlcohol(!noAlcohol);
    saveSetting(NO_ALCOHOL_KEY, noAlcohol ? "1" : "0");
    showToast(t(noAlcohol ? "alcoholLocked" : "alcoholUnlocked"), 3000);
    publish(TopicNoAlcohol + "/return", noAlcohol ? "1" : "0", false, 1);      // the web interface shows it
}

// The Matrix chat of the backend locks and unlocks alcohol as well: "1" or "0", "?" only asks. The answer is
// what counts now, so the chat tells nothing that did not happen.
const TopicNoAlcohol = "Hector9000/set_no_alcohol";

function noAlcoholAsked(payload) {
    if (!["1", "0", "?"].includes(payload)) return;
    if (payload !== "?" && (payload === "1") !== noAlcohol) toggleNoAlcohol();
    publish(TopicNoAlcohol + "/return", noAlcohol ? "1" : "0", false, 1);
}

// As in js/guest.js a drink without a clear "no alcohol" counts as alcoholic. undefined: not in the list.
function drinkAlcohol(id) {
    let drink = guestAll && JSON.parse(guestAll).drinks.find(function (d) { return String(d.id) === String(id); });
    return drink ? drink.alcohol !== false : undefined;
}

// Called by "order". True: this drink is not made now, the window says why.
function refuseAlcohol(id) {
    if (!noAlcohol || drinkAlcohol(id) === false) return false;
    ["mod-drink", "mod-ice", "mod-silly", "mod-cup"].forEach(function (id) { document.getElementById(id).className = "inv"; });   // locked in between
    document.getElementById("mod-sorry").className = "";
    return true;
}

//--------- How much alcohol is in a drink ---------------

const AMOUNT = {step: 5, min: 5, max: 100};     // ml, min and max as in the backend
const RECIPES_MS = 5000;                        // no answer for so long: ask again, or not saved
var recipes = [];                               // drinks with alcohol, as the machine makes them
var recipe = null;                              // {drink, ml: {code: ml}, saving} while one is changed
var recipesTimer = null;

function recipesVisible() {
    return document.getElementById("mod-recipes").className !== "inv";
}

function openRecipes() {
    document.getElementById("mod-config").className = "inv";
    document.getElementById("mod-recipes").className = "";
    document.getElementById("mainModal").classList.add("large");
    recipes = [];
    recipe = null;
    renderRecipes("askBottles");
    askRecipes();
}

function closeRecipes() {
    if (recipe) {       // back to the list, nothing is saved
        if (recipe.saving) return;
        recipe = null;
        renderRecipes();
        return;
    }
    clearTimeout(recipesTimer);
    if (MM_status !== MM_State.RUNNING && MM_status !== MM_State.OPENING) return;
    document.getElementById("mod-recipes").className = "inv";
    document.getElementById("mod-config").className = "";
    document.getElementById("mainModal").classList.remove("large");
}

function askRecipes() {
    clearTimeout(recipesTimer);
    if (!recipesVisible()) return;
    if (testing) {
        setTimeout(function () { if (testCase !== "silent") recipesArrived(JSON.stringify({drinks: testDrinks})); }, 200);
    } else if (!publish(TopicDrinkList, "true")) {
        renderRecipes("offline");
    }
    recipesTimer = setTimeout(function () {
        renderRecipes("noBottles");
        askRecipes();
    }, RECIPES_MS);
}

// every answer to get_drinks; only of interest while the list is open
function recipesArrived(payload) {
    let answer = parseObject(payload);
    if (!recipesVisible() || recipe || !answer || !Array.isArray(answer.drinks)) return;
    clearTimeout(recipesTimer);
    recipes = answer.drinks.filter(function (d) { return !d.own && spiritsOf(d).length; });   // own ones: js/owndrinks.js
    renderRecipes(recipes.length ? null : "amountsNone");
}

function spiritsOf(drink) {
    return Array.isArray(drink.ingredients) ? drink.ingredients.filter(function (i) { return i.alcohol; }) : [];
}

function editRecipe(index) {
    recipe = {drink: recipes[index], ml: {}, saving: false};
    spiritsOf(recipe.drink).forEach(function (i) { recipe.ml[i.code] = i.ml; });
    renderRecipes();
}

// to the next multiple of the step, with a stop at the amount of the recipe if that lies between (36 ml)
function changeAmount(index, up) {
    if (!recipe || recipe.saving) return;
    let item = spiritsOf(recipe.drink)[index], code = item.code, from = recipe.ml[code], real = item.recipe_ml;
    let ml = from;
    ml = up ? (Math.floor(ml / AMOUNT.step) + 1) * AMOUNT.step : (Math.ceil(ml / AMOUNT.step) - 1) * AMOUNT.step;
    if (real && (up ? from < real && real < ml : ml < real && real < from)) ml = real;
    recipe.ml[code] = Math.max(AMOUNT.min, Math.min(AMOUNT.max, ml));
    renderRecipes();
}

function amountChanged() {
    return spiritsOf(recipe.drink).some(function (i) { return recipe.ml[i.code] !== i.ml; });
}

function saveRecipe() {
    if (!recipe || recipe.saving || !amountChanged()) return;
    if (live || machineBusy) {      // the machine would answer only after the drink
        showToast(t("pumpBusy"), 3000);
        return;
    }
    let ml = {};
    spiritsOf(recipe.drink).forEach(function (i) { if (recipe.ml[i.code] !== i.ml) ml[i.code] = recipe.ml[i.code]; });
    let order = JSON.stringify({name: recipe.drink.name, ml: ml});
    if (!testing && !publish(TopicAlcohol, order, false, 1)) {
        showToast(t("offline"), 3000);
        return;
    }
    recipe.saving = true;
    clearTimeout(recipesTimer);
    recipesTimer = setTimeout(function () { amountNotSaved("noBottles"); }, RECIPES_MS);
    if (testing && testCase !== "silent") setTimeout(function () { amountSaved(JSON.stringify({name: recipe.drink.name, ok: true, ml: ml})); }, 200);
    renderRecipes();
}

function amountNotSaved(reason) {
    clearTimeout(recipesTimer);
    if (!recipe) return;
    recipe.saving = false;
    showToast(t("notSaved") + (reason ? ". " + t(reason) : ""), 4000);
    renderRecipes();
}

function amountSaved(payload) {
    let answer = parseObject(payload);
    if (!answer) return;
    if (answer.ok) rememberAmounts(answer);
    if (!recipe || !recipe.saving || (answer.ok && answer.name !== recipe.drink.name)) return;
    if (!answer.ok) {
        amountNotSaved();
        return;
    }
    recipe = null;
    showToast(t("saved"));
    renderRecipes("askBottles");
    askRecipes();       // shows what the machine really has
}

// The wizard judges the drinks by the amounts, so the lists of this page need the new ones too.
function rememberAmounts(answer) {
    let all = guestAll ? JSON.parse(guestAll) : {drinks: []};
    [all.drinks, wizardDrinks, testDrinks].forEach(function (list) {
        list.filter(function (d) { return d.name === answer.name; }).forEach(function (d) {
            spiritsOf(d).forEach(function (i) { if (answer.ml[i.code] !== undefined) i.ml = answer.ml[i.code]; });
        });
    });
    if (guestAll) guestAll = JSON.stringify(all);
}

function recipeRow(drink, index) {
    return '<div class="recipe" onclick="editRecipe(' + index + ')"><div class="recipe-name">' + escapeHtml(drink.name) + '</div><div class="recipe-ml">' +
        spiritsOf(drink).map(function (i) { return escapeHtml(i.ml) + " ml"; }).join(" + ") + "</div></div>";
}

function amountRow(item, index) {
    let ml = recipe.ml[item.code];
    return '<div class="amount"><div class="amount-name">' + escapeHtml(ingredientName(item.name)) +
        (item.recipe_ml ? '<div class="amount-recipe">' + escapeHtml(t("asRecipe").replace("{n}", item.recipe_ml)) + "</div>" : "") + "</div>" +
        '<div class="amount-but' + (ml <= AMOUNT.min ? " end" : "") + '" onclick="changeAmount(' + index + ', false)"><i class="fas fa-caret-down"></i></div>' +
        '<div class="amount-ml">' + escapeHtml(ml) + " ml</div>" +
        '<div class="amount-but' + (ml >= AMOUNT.max ? " end" : "") + '" onclick="changeAmount(' + index + ', true)"><i class="fas fa-caret-up"></i></div></div>';
}

function renderRecipes(note) {
    let list = document.getElementById("recipe-list"), save = document.getElementById("recipe-save");
    document.getElementById("recipe-title").innerText = recipe ? recipe.drink.name : t("amounts");
    document.getElementById("recipe-note").innerText = note ? t(note) : "";
    document.getElementById("recipe-note").className = note ? "" : "inv";
    list.className = note ? "inv" : recipe ? "edit" : "";
    list.innerHTML = recipe ? spiritsOf(recipe.drink).map(amountRow).join("") : recipes.map(recipeRow).join("");
    save.className = recipe ? "CM_button loud" + (recipe.saving || !amountChanged() ? " end" : "") : "inv";
}

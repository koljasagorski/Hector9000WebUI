// Locked in the settings ("Please come back later!"): a line at the bottom tells all the time what Hector
// has made so far, one fact after the other. It uses the facts of the screen saver (js/saver.js) and more
// numbers of the statistics service, asked again and again as long as the display is locked. The screen
// saver tells the same ones meanwhile, so there is always a fact at the bottom.
// Above it, and on top of the screen saver, stands where guests find the team.

Object.assign(TEXT.de, {
    factHour: "{n} Drinks in der letzten Stunde", factYesterday: "Gestern {n} Drinks gemixt",
    factTotalLiters: "Insgesamt {n} Liter ausgeschenkt", factIngredient: "Am meisten verbraucht: {name}, {n}",
    closedAsk: "Du möchtest einen Cocktail?", closedWhere: "Sprich uns an, direkt hier hinter dem Barroboter."
});
Object.assign(TEXT.en, {
    factHour: "{n} drinks in the last hour", factYesterday: "{n} drinks mixed yesterday",
    factTotalLiters: "{n} litres poured in total", factIngredient: "Most used: {name}, {n}",
    closedAsk: "Would you like a cocktail?", closedWhere: "Talk to us, right here behind the bar robot."
});

const CLOSED_FACTS = {      // an object, so that tests can shorten the times
    factMs: 8000,           // so long one fact stays
    askMs: 30000,           // new numbers so often
    oldMs: 120000           // no answer for so long: these numbers are no longer current
};
var closedStats = null;     // last answer to Hector9000/get_stats while locked
var closedStatsAt = 0;      // clock() of that answer
var closedAsked = null;     // clock() of the last question
var closedFact = 0;         // which fact is shown
var closedFactAt = 0;       // clock() when it came

function closedStatsArrived(payload) {
    if (!outOfService) return;
    let answer = parseObject(payload);
    if (!answer || !Array.isArray(answer.drinks) || !Array.isArray(answer.ingredients)) return;
    closedStats = answer;
    closedStatsAt = clock();
    facts = Object.assign({}, facts, {today: answer.today, today_ml: answer.today_ml, total: answer.total});
}

// for factTexts() in js/saver.js: what the service told beyond its regular facts
function closedFactTexts() {
    let s = closedStats;
    if (!outOfService || !s || !(s.total > 1) || clock() - closedStatsAt > CLOSED_FACTS.oldMs) return [];
    let texts = [];
    if (s.last_hour > 1) texts.push(t("factHour").replace("{n}", statsNumber(s.last_hour)));
    if (typeof s.since_last_s === "number") {
        texts.push(t("statLast").replace("{n}", statsSince(s.since_last_s + (clock() - closedStatsAt) / 1000)));
    }
    if (s.yesterday > 1) texts.push(t("factYesterday").replace("{n}", statsNumber(s.yesterday)));
    if (s.total_ml >= 1500 && s.total !== s.today) texts.push(t("factTotalLiters").replace("{n}", statsNumber(s.total_ml / 1000)));
    let most = s.ingredients[0];
    if (most) {
        texts.push(t("factIngredient").replace("{name}", function () { return ingredientName(most.name); }).replace("{n}", statsLiters(most.ml)));
    }
    if (s.best_day && s.best_day.count > 1) texts.push(statsBestDay(s.best_day));
    if (s.alcoholic > 0) texts.push(t("statAlcohol").replace("{n}", statsNumber(Math.round(100 * s.alcoholic / s.total))));
    return texts;
}

function askClosedStats() {
    closedAsked = clock();
    if (testing) {
        if (testCase !== "silent") closedStatsArrived(testStats);
    } else {
        publish(TopicStats, "true");
    }
}

// Whom to ask for a cocktail, in the language of the display and in English (German below English):
// nobody chooses a language on a locked display. Also for the screen saver.
function renderClosedHint(box) {
    let second = baseLang === "en" ? "de" : "en";
    let add = function (name, text) {
        let e = document.createElement("div");
        e.className = name;
        e.innerText = text;
        box.appendChild(e);
        return e;
    };
    box.innerHTML = "";
    box.classList.add("closed-hint");
    add("hint-ask", t("closedAsk"));
    add("hint-where", t("closedWhere"));
    add("hint-club", "c3RE e.V.");
    add("hint-second", TEXT[second].closedAsk + " " + TEXT[second].closedWhere).lang = second;
}

function closedTick() {
    if (!outOfService) {
        closedStats = closedAsked = null;   // asked at once when it is locked again
        return;
    }
    let now = clock();
    if (started && (closedAsked === null || now - closedAsked >= CLOSED_FACTS.askMs)) askClosedStats();
    if (now - closedFactAt >= CLOSED_FACTS.factMs) {
        closedFact++;
        closedFactAt = now;
    }
    let texts = factTexts(), text = texts.length ? texts[closedFact % texts.length] : "";
    let line = document.getElementById("closed-fact");
    if (line.innerText !== text) line.innerText = text;
}

setInterval(closedTick, 1000);

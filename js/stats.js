// "Statistics" in the settings: what Hector has made so far. The statistics service of the backend
// answers Hector9000/get_stats; the numbers are asked again while the window is open.

Object.assign(TEXT.de, {
    stats: "Statistik", statToday: "Heute", statHour: "Letzte Stunde", statYesterday: "Gestern", statTotal: "Insgesamt",
    statDrinks: "Beliebteste Cocktails", statIngredients: "Meist verbraucht", statNone: "Noch keine Drinks gemixt",
    statSilent: "Keine Antwort vom Statistikdienst", statBest: "Rekordtag {date}: {n}", statAlcohol: "Mit Alkohol: {n} %",
    statLast: "Letzter Drink vor {n}"
});
Object.assign(TEXT.en, {
    stats: "Statistics", statToday: "Today", statHour: "Last hour", statYesterday: "Yesterday", statTotal: "In total",
    statDrinks: "Most popular drinks", statIngredients: "Most used", statNone: "No drinks mixed yet",
    statSilent: "The statistics service does not answer", statBest: "Best day {date}: {n}", statAlcohol: "With alcohol: {n} %",
    statLast: "Last drink {n} ago"
});

const TopicStats = "Hector9000/get_stats";
const STATS = {             // an object, so that tests can shorten the times
    againMs: 10000,         // new numbers so often
    retryMs: 5000           // no answer for so long: say so and ask again
};
const testStats = JSON.stringify({
    today: 84, today_ml: 15960, yesterday: 131, last_hour: 12, since_last_s: 260, total: 512, total_ml: 97300, alcoholic: 338,
    best_day: {date: "2026-12-26", count: 131},
    money: {income_cents: 170000, income_today_cents: 27800, used_cents: 43148, used_today_cents: 9800, stock_cents: 26138, unpriced: ["Gin", "Lemon Juice"], priced: 7},
    drinks: [["Kyjiw Mule", 118], ["Tschunk", 97], ["Gin & Tonic", 74], ["Tequila Sunrise", 51], ["Virgin Sunrise", 38]].map(function (d) { return {name: d[0], count: d[1]}; }),
    ingredients: [["Ginger Ale", 24300], ["Orange Juice", 21800], ["Mate", 14900], ["Tonic Water", 9100], ["Vodka", 8200]].map(function (i) { return {name: i[0], ml: i[1]}; })
});
var statsTimer = null;

function statsVisible() {
    return document.getElementById("mod-stats").className !== "inv";
}

function openStats() {
    document.getElementById("mod-config").className = "inv";
    document.getElementById("mod-stats").className = "";
    document.getElementById("mainModal").classList.add("large");
    statsNote("askBottles");
    askStats();
}

function closeStats() {
    clearTimeout(statsTimer);
    if (MM_status !== MM_State.RUNNING && MM_status !== MM_State.OPENING) return;
    document.getElementById("mod-stats").className = "inv";
    document.getElementById("mod-config").className = "";
    document.getElementById("mainModal").classList.remove("large");
}

// instead of the numbers: old ones must not look like current ones
function statsNote(key) {
    document.getElementById("stats-note").innerText = key ? t(key) : "";
    document.getElementById("stats-note").className = key ? "" : "inv";
    document.getElementById("stats-body").className = key ? "inv" : "";
}

function askStats() {
    clearTimeout(statsTimer);
    if (!statsVisible()) return;
    let sent = true;
    if (testing) {
        setTimeout(function () { if (testCase !== "silent") statsArrived(testStats); }, 200);
    } else {
        sent = publish(TopicStats, "true");
        if (!sent) statsNote("offline");
    }
    statsTimer = setTimeout(function () {
        if (sent) statsNote("statSilent");
        askStats();
    }, STATS.retryMs);
}

function statsArrived(payload) {
    let answer = parseObject(payload);
    if (!statsVisible() || !answer || !Array.isArray(answer.drinks) || !Array.isArray(answer.ingredients)) return;
    clearTimeout(statsTimer);
    statsTimer = setTimeout(askStats, STATS.againMs);
    if (!answer.total) {
        statsNote("statNone");
        return;
    }
    renderStats(answer);
    statsNote(null);
}

function statsLocale() {
    return LANGUAGES.find(function (l) { return l.id === baseLang; }).locale;
}

function statsNumber(n) {
    return (Number(n) || 0).toLocaleString(statsLocale(), {maximumFractionDigits: 1});
}

function statsLiters(ml) {
    return statsNumber((Number(ml) || 0) / 1000) + " l";
}

function statsSince(seconds) {
    let minutes = Math.floor(seconds / 60);
    return minutes < 1 ? "< 1 min" : minutes < 60 ? minutes + " min" : minutes < 48 * 60 ? Math.floor(minutes / 60) + " h" : statsNumber(Math.floor(minutes / 1440)) + " d";
}

function statsBestDay(best) {
    let date = new Date(best.date + "T12:00:00").toLocaleDateString(statsLocale(), {day: "numeric", month: "numeric"});
    return t("statBest").replace("{date}", date).replace("{n}", statsNumber(best.count));
}

function statsTile(key, count, ml) {
    return '<div class="stats-tile"><div>' + escapeHtml(t(key)) + '</div><div class="stats-count">' + escapeHtml(statsNumber(count)) +
        "</div><div>" + (ml === undefined ? "" : escapeHtml(statsLiters(ml))) + "</div></div>";
}

// rows: [name, value, text]; the bars compare with the first (largest) one
function statsRanking(key, rows) {
    return '<div class="stats-ranking"><h2>' + escapeHtml(t(key)) + "</h2>" + rows.map(function (r) {
        let percent = Math.max(1, Math.min(100, 100 * r[1] / (rows[0][1] || 1)));
        return '<div class="stats-row"><div class="stats-name">' + escapeHtml(r[0]) + '</div><div class="stats-value">' + escapeHtml(r[2]) +
            '</div><div class="stats-bar" style="width: ' + percent.toFixed(1) + '%"></div></div>';
    }).join("") + "</div>";
}

function renderStats(s) {
    document.getElementById("stats-tiles").innerHTML = statsTile("statToday", s.today, s.today_ml) + statsTile("statHour", s.last_hour) +
        statsTile("statYesterday", s.yesterday) + statsTile("statTotal", s.total, s.total_ml);
    let money = stockMoney(s.money), rows = money.length ? 3 : 5;      // js/stock.js; its lines need the room of two rows
    document.getElementById("stats-rankings").innerHTML =
        statsRanking("statDrinks", s.drinks.slice(0, rows).map(function (d) { return [d.name, d.count, statsNumber(d.count)]; })) +
        statsRanking("statIngredients", s.ingredients.slice(0, rows).map(function (i) { return [ingredientName(i.name), i.ml, statsLiters(i.ml)]; }));
    let more = [];
    if (typeof s.since_last_s === "number") more.push(t("statLast").replace("{n}", statsSince(s.since_last_s)));
    if (s.best_day) more.push(statsBestDay(s.best_day));
    more.push(t("statAlcohol").replace("{n}", statsNumber(Math.round(100 * s.alcoholic / s.total))));
    let lines = function (id, texts) { document.getElementById(id).innerHTML = texts.map(function (m) { return "<div>" + escapeHtml(m) + "</div>"; }).join(""); };
    lines("stats-more", more);
    lines("stats-money", money);
}

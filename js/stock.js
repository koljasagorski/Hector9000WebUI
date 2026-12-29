// "Stock & shopping" in the settings: what is there, what was used on each day, what to buy for tomorrow, and new
// entries (count, purchase, price). The statistics service of the backend keeps and calculates all of it
// (docs/stats.md there); this page only shows its table. Loaded before simple.js, which copies the German texts.

const STOCK_TEXT = {
    de: {
        stock: "Bestand & Einkauf", d_stock: "Bestand und Einkaufsliste ansehen, Nachkauf eintragen", stockItem: "Zutat", stockRest: "Rest",
        stockUsed: "Verbrauch", stockEvening: "Rest abends", stockBuy: "Einkauf für", stockCount: "Ist-Bestand", stockBought: "Nachkauf", stockPrice: "Nur Preis",
        stockPacks: "Packungen", stockSize: "Liter je Packung", stockEuro: "Preis je Packung in €", stockUndo: "Rückgängig", stockSaved: "{name}: jetzt {n} l",
        stockWrong: "Nicht gespeichert, bitte die Zahlen prüfen", stockNoAnswer: "Keine Antwort, bitte noch einmal speichern", stockAll: "Alles zählen, auch offene Packungen (halbe: 0,5)",
        stockAdds: "Kommt zum Bestand dazu", stockEnough: "reicht", stockMissing: "Bestand fehlt", stockNoPrice: "Preis fehlt", stockRecount: "nachzählen",
        statWorth: "Warenwert: {n}, heute {d}, auf Lager {s}", statIncome: "Erwartete Spenden: {n}, heute {d}", statNoPrice: "Ohne Preis: {names}"
    },
    en: {
        stock: "Stock & shopping", d_stock: "See the stock and the shopping list, enter purchases", stockItem: "Ingredient", stockRest: "Left",
        stockUsed: "Used", stockEvening: "Left, evening", stockBuy: "Buy for", stockCount: "Count", stockBought: "Purchase", stockPrice: "Price only",
        stockPacks: "Packages", stockSize: "Litres per package", stockEuro: "Price per package in €", stockUndo: "Undo", stockSaved: "{name}: now {n} l",
        stockWrong: "Not saved, please check the numbers", stockNoAnswer: "No answer, please save again", stockAll: "Count everything, open packages too (half: 0.5)",
        stockAdds: "Is added to the stock", stockEnough: "enough", stockMissing: "no count yet", stockNoPrice: "no price", stockRecount: "count again",
        statWorth: "Worth of goods: {n}, today {d}, in stock {s}", statIncome: "Expected donations: {n}, today {d}", statNoPrice: "Without a price: {names}"
    },
    es: {
        stock: "Existencias y compras", d_stock: "Ver existencias y lista de la compra, anotar compras", stockItem: "Ingrediente", stockRest: "Quedan",
        stockUsed: "Consumo", stockEvening: "Por la noche", stockBuy: "Comprar para", stockCount: "Recuento", stockBought: "Compra", stockPrice: "Solo precio",
        stockPacks: "Envases", stockSize: "Litros por envase", stockEuro: "Precio por envase en €", stockUndo: "Deshacer", stockSaved: "{name}: ahora {n} l",
        stockWrong: "No guardado, revisa los números", stockNoAnswer: "Sin respuesta, guarda otra vez", stockAll: "Cuenta todo, también los envases abiertos (medio: 0,5)",
        stockAdds: "Se suma a las existencias", stockEnough: "basta", stockMissing: "sin recuento", stockNoPrice: "sin precio", stockRecount: "volver a contar",
        statWorth: "Valor consumido: {n}, hoy {d}, en existencias {s}", statIncome: "Donaciones esperadas: {n}, hoy {d}", statNoPrice: "Sin precio: {names}"
    },
    it: {
        stock: "Scorte e spesa", d_stock: "Vedi le scorte e la lista della spesa, inserisci acquisti", stockItem: "Ingrediente", stockRest: "Resto",
        stockUsed: "Consumo", stockEvening: "Resto la sera", stockBuy: "Spesa per", stockCount: "Conteggio", stockBought: "Acquisto", stockPrice: "Solo prezzo",
        stockPacks: "Confezioni", stockSize: "Litri per confezione", stockEuro: "Prezzo per confezione in €", stockUndo: "Annulla", stockSaved: "{name}: ora {n} l",
        stockWrong: "Non salvato, controlla i numeri", stockNoAnswer: "Nessuna risposta, salva di nuovo", stockAll: "Conta tutto, anche le confezioni aperte (mezza: 0,5)",
        stockAdds: "Si aggiunge alle scorte", stockEnough: "basta", stockMissing: "da contare", stockNoPrice: "senza prezzo", stockRecount: "ricontare",
        statWorth: "Valore consumato: {n}, oggi {d}, in magazzino {s}", statIncome: "Donazioni previste: {n}, oggi {d}", statNoPrice: "Senza prezzo: {names}"
    },
    nl: {
        stock: "Voorraad & inkoop", d_stock: "Voorraad en boodschappenlijst bekijken, inkoop invoeren", stockItem: "Ingrediënt", stockRest: "Over",
        stockUsed: "Verbruik", stockEvening: "Over, avond", stockBuy: "Kopen voor", stockCount: "Telling", stockBought: "Inkoop", stockPrice: "Alleen prijs",
        stockPacks: "Verpakkingen", stockSize: "Liter per verpakking", stockEuro: "Prijs per verpakking in €", stockUndo: "Ongedaan", stockSaved: "{name}: nu {n} l",
        stockWrong: "Niet opgeslagen, controleer de getallen", stockNoAnswer: "Geen antwoord, sla nog eens op", stockAll: "Tel alles, ook open verpakkingen (half: 0,5)",
        stockAdds: "Komt bij de voorraad", stockEnough: "genoeg", stockMissing: "niet geteld", stockNoPrice: "geen prijs", stockRecount: "opnieuw tellen",
        statWorth: "Waarde verbruikt: {n}, vandaag {d}, op voorraad {s}", statIncome: "Verwachte donaties: {n}, vandaag {d}", statNoPrice: "Zonder prijs: {names}"
    },
    tr: {
        stock: "Stok ve alışveriş", d_stock: "Stoku ve alışveriş listesini gör, alımları gir", stockItem: "Malzeme", stockRest: "Kalan",
        stockUsed: "Tüketim", stockEvening: "Akşam kalan", stockBuy: "Alınacak", stockCount: "Sayım", stockBought: "Alım", stockPrice: "Yalnız fiyat",
        stockPacks: "Paket sayısı", stockSize: "Paket başına litre", stockEuro: "Paket fiyatı (€)", stockUndo: "Geri al", stockSaved: "{name}: şimdi {n} l",
        stockWrong: "Kaydedilmedi, sayıları kontrol et", stockNoAnswer: "Yanıt yok, tekrar kaydet", stockAll: "Hepsini say, açık paketleri de (yarım: 0,5)",
        stockAdds: "Stoka eklenir", stockEnough: "yeterli", stockMissing: "sayılmadı", stockNoPrice: "fiyat yok", stockRecount: "yeniden say",
        statWorth: "Tüketilen malın değeri: {n}, bugün {d}, stokta {s}", statIncome: "Beklenen bağış: {n}, bugün {d}", statNoPrice: "Fiyatsız: {names}"
    },
    hi: {
        stock: "स्टॉक और ख़रीदारी", d_stock: "स्टॉक और ख़रीदारी की सूची देखें, ख़रीद दर्ज करें", stockItem: "सामग्री", stockRest: "बाक़ी",
        stockUsed: "खपत", stockEvening: "शाम को बाक़ी", stockBuy: "ख़रीदें", stockCount: "गिनती", stockBought: "ख़रीद", stockPrice: "केवल दाम",
        stockPacks: "पैकेट", stockSize: "प्रति पैकेट लीटर", stockEuro: "प्रति पैकेट दाम €", stockUndo: "वापस लें", stockSaved: "{name}: अब {n} l",
        stockWrong: "सहेजा नहीं गया, संख्याएँ जाँचें", stockNoAnswer: "कोई जवाब नहीं, फिर से सहेजें", stockAll: "सब गिनें, खुले पैकेट भी (आधा: 0.5)",
        stockAdds: "स्टॉक में जुड़ता है", stockEnough: "काफ़ी है", stockMissing: "गिनती नहीं", stockNoPrice: "दाम नहीं", stockRecount: "फिर गिनें",
        statWorth: "खपत का मूल्य: {n}, आज {d}, स्टॉक में {s}", statIncome: "अपेक्षित दान: {n}, आज {d}", statNoPrice: "बिना दाम: {names}"
    },
    la: {
        stock: "Copia et emptio", d_stock: "Copiam et indicem emendorum vide, empta inscribe", stockItem: "Res", stockRest: "Restat",
        stockUsed: "Consumptum", stockEvening: "Vesperi restat", stockBuy: "Emenda in", stockCount: "Numeratio", stockBought: "Emptio", stockPrice: "Pretium solum",
        stockPacks: "Fasces", stockSize: "Litra in fasce", stockEuro: "Pretium fascis in €", stockUndo: "Revoca", stockSaved: "{name}: nunc {n} l",
        stockWrong: "Non servatum, numeros inspice", stockNoAnswer: "Nullum responsum, iterum serva", stockAll: "Omnia numera, etiam aperta (dimidium: 0,5)",
        stockAdds: "Copiae additur", stockEnough: "sufficit", stockMissing: "non numeratum", stockNoPrice: "sine pretio", stockRecount: "iterum numera",
        statWorth: "Pretium consumptorum: {n}, hodie {d}, in copia {s}", statIncome: "Dona exspectata: {n}, hodie {d}", statNoPrice: "Sine pretio: {names}"
    },
    eo: {
        stock: "Provizo kaj aĉetoj", d_stock: "Vidu la provizon kaj aĉetliston, enigu aĉetojn", stockItem: "Ingredienco", stockRest: "Restas",
        stockUsed: "Uzo", stockEvening: "Vespere restas", stockBuy: "Aĉetu por", stockCount: "Kalkulo", stockBought: "Aĉeto", stockPrice: "Nur prezo",
        stockPacks: "Pakoj", stockSize: "Litroj en pako", stockEuro: "Prezo de pako en €", stockUndo: "Malfari", stockSaved: "{name}: nun {n} l",
        stockWrong: "Ne konservita, kontrolu la nombrojn", stockNoAnswer: "Neniu respondo, konservu denove", stockAll: "Kalkulu ĉion, ankaŭ malfermitajn pakojn (duono: 0,5)",
        stockAdds: "Aldoniĝas al la provizo", stockEnough: "sufiĉas", stockMissing: "ne kalkulita", stockNoPrice: "sen prezo", stockRecount: "rekalkulu",
        statWorth: "Valoro uzita: {n}, hodiaŭ {d}, en provizo {s}", statIncome: "Atendataj donacoj: {n}, hodiaŭ {d}", statNoPrice: "Sen prezo: {names}"
    }
};
Object.keys(STOCK_TEXT).forEach(function (id) {
    Object.assign(TEXT[id], STOCK_TEXT[id]);
});

const TopicStock = "Hector9000/get_inventory";
const TopicStockSave = "Hector9000/save_inventory";
const STOCK_MS = {againMs: 30000, answerMs: 5000};     // an object, so that tests can shorten the times
const STOCK_KINDS = {count: "stockCount", buy: "stockBought", price: "stockPrice"};
const STOCK_FIELDS = {packs: "stockPacks", size: "stockSize", euro: "stockEuro"};
var stockTable = null;
var stockEntry = null;      // {code, kind, packs, size, euro, field, fresh, typed, ref, sent}
var stockTimer = null, stockSaveTimer = null;

function stockVisible() {
    return document.getElementById("mod-stock").className !== "inv";
}

function openStock() {
    document.getElementById("mod-config").className = "inv";
    document.getElementById("mod-stock").className = "";
    document.getElementById("mainModal").classList.add("large");
    stockTable = stockEntry = null;      // old numbers must not look like current ones
    renderStock("askBottles");
    askStock();
}

function stockBack() {
    if (stockEntry) {
        endStockEntry();
        return;
    }
    clearTimeout(stockTimer);
    if (MM_status !== MM_State.RUNNING && MM_status !== MM_State.OPENING) return;
    document.getElementById("mod-stock").className = "inv";
    document.getElementById("mod-config").className = "";
    document.getElementById("mainModal").classList.remove("large");
}

function endStockEntry() {
    clearTimeout(stockSaveTimer);
    stockEntry = null;
    renderStock();
}

// a tap next to the window or an update must not throw away what somebody just typed
function stockUnsaved() {
    return stockVisible() && !!stockEntry && stockEntry.typed;
}

function askStock() {
    clearTimeout(stockTimer);
    if (!stockVisible()) return;
    let sent = true;
    if (testing) {
        setTimeout(function () { if (testCase !== "silent") stockArrived(JSON.stringify(testStock())); }, 200);
    } else {
        sent = publish(TopicStock, "true");
    }
    stockTimer = setTimeout(function () {
        stockTable = null;
        if (!stockEntry) renderStock(sent ? "statSilent" : "offline");
        askStock();
    }, STOCK_MS.answerMs);
}

function stockArrived(payload) {
    let answer = parseObject(payload);
    if (!stockVisible() || !answer || !Array.isArray(answer.rows) || !Array.isArray(answer.days)) return;
    clearTimeout(stockTimer);
    stockTimer = setTimeout(askStock, STOCK_MS.againMs);
    stockTable = answer;
    if (!stockEntry) renderStock();
}

//--------- The table ---------------

function stockLiters(ml) {
    return typeof ml !== "number" ? "–" : (ml / 1000).toLocaleString(statsLocale(), {minimumFractionDigits: 2, maximumFractionDigits: 2});
}

function stockEuros(cents) {
    return typeof cents !== "number" ? "–" : (cents / 100).toLocaleString(statsLocale(), {minimumFractionDigits: 2, maximumFractionDigits: 2}) + "\u00a0€";
}

function stockDay(iso) {
    return new Date(iso + "T12:00:00").toLocaleDateString(statsLocale(), {day: "numeric", month: "numeric"});
}

function stockTime(seconds) {
    return new Date(seconds * 1000).toLocaleString(statsLocale(), {day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin"}).replace(",", "");
}

function stockCell(text, cls) {
    return "<div" + (cls ? ' class="' + cls + '"' : "") + ">" + escapeHtml(text) + "</div>";
}

function stockShopping(row) {
    if (row.stock_ml === null) return stockCell(t("stockMissing"), "stock-warn");
    if (row.recount) return stockCell(t("stockRecount"), "stock-warn");
    if (row.buy_packs) return stockCell(row.buy_packs + " × " + stockLiters(row.pack_ml) + " l", "stock-buy");
    return stockCell(t(row.cents === null ? "stockNoPrice" : "stockEnough"), row.cents === null ? "stock-warn" : "");
}

function renderStock(note) {
    let table = stockTable, entry = !!stockEntry;
    document.getElementById("stock-note").innerText = note ? t(note) : "";
    document.getElementById("stock-note").className = note && !entry ? "" : "inv";
    document.getElementById("stock-list").className = entry || note || !table ? "inv" : "";
    document.getElementById("stock-entry").className = entry ? "" : "inv";
    document.getElementById("stock-save").className = entry ? "CM_button loud" : "inv";
    if (entry) {
        renderStockEntry();
        return;
    }
    document.getElementById("stock-undo").className = "inv";
    document.getElementById("stock-title").innerText = t("stock");
    if (note || !table) return;
    let days = table.days, today = days.length - 1, list = document.getElementById("stock-list"), top = list.scrollTop;
    let head = function (key, when) { return "<div>" + escapeHtml(t(key)) + "<br>" + escapeHtml(when) + "</div>"; };
    let shown = [today - 2, today - 1, today].filter(function (i) { return i >= 0; });
    list.innerHTML = '<div class="stock-row stock-head">' + stockCell(t("stockItem")) + head("stockRest", stockTime(table.at)) +
        shown.map(function (i) { return head("stockUsed", stockDay(days[i])); }).join("") + (today > 0 ? head("stockEvening", stockDay(days[today - 1])) : "") +
        head("stockBuy", stockDay(table.tomorrow)) + "</div>" + table.rows.map(function (row) {
            return '<div class="stock-row" data-code="' + escapeHtml(row.code) + '">' + stockCell(ingredientName(row.name), "stock-name") + stockCell(stockLiters(row.stock_ml)) +
                shown.map(function (i) { return stockCell(stockLiters(row.used_ml[i])); }).join("") + (today > 0 ? stockCell(stockLiters(row.evening_ml[today - 1])) : "") +
                stockShopping(row) + "</div>";
        }).join("");
    list.scrollTop = top;
    list.querySelectorAll("[data-code]").forEach(function (e) {
        e.onclick = function () { editStock(e.dataset.code); };
    });
}

//--------- A new entry ---------------

function stockRow(code) {
    return stockTable && stockTable.rows.find(function (r) { return r.code === code; });
}

function stockSign() {      // the decimal sign of the language
    return (0.5).toLocaleString(statsLocale()).includes(",") ? "," : ".";
}

function editStock(code) {
    let row = stockRow(code);
    if (!row) return;
    stockEntry = {
        code: code, name: row.name, last: row.last, kind: row.stock_ml === null ? "count" : "buy", packs: "", field: "packs", fresh: true, typed: false, sent: "", ref: "",
        size: row.pack_ml ? String(row.pack_ml / 1000).replace(".", stockSign()) : "",
        euro: typeof row.cents === "number" ? (row.cents / 100).toFixed(2).replace(".", stockSign()) : ""
    };
    renderStock();
}

function stockNumber(text) {
    return text === "" ? null : Number(text.replace(",", "."));
}

function setStockKind(kind) {
    stockEntry.kind = kind;
    setStockField(kind === "price" ? "euro" : "packs");
}

function setStockField(field) {
    stockEntry.field = field;
    stockEntry.fresh = true;        // the first digit replaces what is there
    renderStock();
}

function stockKey(key) {
    let e = stockEntry, text = e.fresh && key !== "⌫" ? "" : e[e.field];
    if (key === "⌫") text = text.slice(0, -1);
    else if (key !== stockSign()) text = text === "0" ? key : text + key;
    else if (!text.includes(key)) text = (text || "0") + key;
    if (!/^\d{0,4}([.,]\d{0,3})?$/.test(text)) return;
    e[e.field] = text;
    e.fresh = false;
    e.typed = true;
    renderStock();
}

function renderStockEntry() {
    let e = stockEntry, button = function (text, cls, data) { return '<div class="CM_button ' + cls + '" ' + data + ">" + escapeHtml(text) + "</div>"; };
    document.getElementById("stock-title").innerText = ingredientName(e.name);
    document.getElementById("stock-kinds").innerHTML = Object.keys(STOCK_KINDS).map(function (k) { return button(t(STOCK_KINDS[k]), k === e.kind ? "loud" : "", 'data-kind="' + k + '"'); }).join("");
    document.getElementById("stock-fields").innerHTML = Object.keys(STOCK_FIELDS).filter(function (f) { return f !== "packs" || e.kind !== "price"; }).map(function (f) {
        return '<div class="stock-field' + (f === e.field ? " now" : "") + '" data-field="' + f + '">' + stockCell(t(STOCK_FIELDS[f])) + stockCell(e[f], "stock-value") + "</div>";
    }).join("");
    let sum = e.kind === "price" ? null : stockNumber(e.packs) * stockNumber(e.size) * 1000;
    document.getElementById("stock-hint").innerText = e.kind === "price" ? "" : t(e.kind === "count" ? "stockAll" : "stockAdds") + (sum ? ": " + stockLiters(sum) + " l" : "");
    document.getElementById("stock-keys").innerHTML = ["1", "2", "3", "4", "5", "6", "7", "8", "9", stockSign(), "0", "⌫"].map(function (k) { return button(k, "", 'data-key="' + k + '"'); }).join("");
    let on = function (name, what) {
        document.querySelectorAll("#stock-entry [data-" + name + "]").forEach(function (b) { b.onclick = function () { what(b.dataset[name]); }; });
    };
    on("kind", setStockKind);
    on("field", setStockField);
    on("key", stockKey);
    // says what it takes back, and is gone once something is typed: nobody hits it instead of "Save"
    document.getElementById("stock-undo").className = e.last && !e.typed ? "CM_button" : "inv";
    if (e.last) document.getElementById("stock-undo-text").innerText = t("stockUndo") + ": " + t(STOCK_KINDS[e.last.kind]) + (e.last.packs ? " " + statsNumber(e.last.packs) + " ×" : "");
}

// The same entry sent again has the same ref: the backend counts it once.
function sendStock(data) {
    let text = JSON.stringify(data);
    if (text !== stockEntry.sent) {
        stockEntry.sent = text;
        stockEntry.ref = Date.now() + "-" + Math.random().toString(36).slice(2);
    }
    data.ref = stockEntry.ref;
    clearTimeout(stockSaveTimer);
    if (testing) {
        setTimeout(function () { stockSaved(JSON.stringify(testStockSave(data))); }, 200);
    } else if (!publish(TopicStockSave, JSON.stringify(data))) {      // QoS 0: nothing is saved long after somebody gave up
        showToast(t("offline"), 3000);
        return;
    }
    stockSaveTimer = setTimeout(function () { showToast(t("stockNoAnswer"), 4000); }, STOCK_MS.answerMs);
}

function saveStock() {
    let e = stockEntry, packs = stockNumber(e.packs), size = stockNumber(e.size), euro = stockNumber(e.euro);
    if (!size || (e.kind === "price" ? euro === null : packs === null || (e.kind === "buy" && !packs))) {
        showToast(t("stockWrong"), 3000);
        return;
    }
    let data = {code: e.code, kind: e.kind, pack_ml: Math.round(size * 1000)};
    if (e.kind !== "price") data.packs = packs;
    if (euro !== null) data.price = euro;
    sendStock(data);
}

function undoStock() {
    if (stockEntry.last) sendStock({undo: stockEntry.code, id: stockEntry.last.id});
}

function stockSaved(payload) {
    let answer = parseObject(payload);
    if (!answer || !stockEntry || answer.ref !== stockEntry.ref) return;     // of another display, or somebody has left
    clearTimeout(stockSaveTimer);
    if (!answer.ok) {
        showToast(t("stockWrong"), 3000);
        return;
    }
    showToast(t("stockSaved").replace("{name}", ingredientName(answer.name)).replace("{n}", stockLiters(answer.stock_ml)), 3000);
    stockEntry = null;
    renderStock();
    askStock();
}

//--------- Worth and expected donations in the statistics (js/stats.js) ---------------

function stockMoney(money) {
    if (!money || typeof money !== "object") return [];      // an old backend, or the calculation failed
    let lines = [t("statIncome").replace("{n}", stockEuros(money.income_cents)).replace("{d}", stockEuros(money.income_today_cents))];
    if (money.priced) lines.unshift(t("statWorth").replace("{n}", stockEuros(money.used_cents)).replace("{d}", stockEuros(money.used_today_cents)).replace("{s}", stockEuros(money.stock_cents)));
    if (Array.isArray(money.unpriced) && money.unpriced.length) lines.push(t("statNoPrice").replace("{names}", money.unpriced.map(ingredientName).join(", ")));
    return lines;
}

//--------- ?testing ---------------

var testStockRows = [["rum", "Rum", 4200, 700, 999, 770], ["vodka", "Vodka", 900, 700, 849, 980], ["gin", "Gin", 2800, 700, null, 210], ["tequila", "Tequila", 2100, 700, 1299, 410],
    ["lemon", "Lemon Juice", null, null, null, 190], ["orange", "Orange Juice", 3100, 1000, 199, 1580], ["ginger", "Ginger Ale", 1200, 1000, 149, 2260],
    ["mate", "Mate", 10000, 500, 109, 3790], ["tonic", "Tonic Water", 12000, 1000, 129, 610]].map(function (r) {
    return {code: r[0], name: r[1], stock_ml: r[2], pack_ml: r[3], cents: r[4], used: r[5], last: r[2] === null ? null : {id: 1, kind: "count", packs: 6}};
});

function testStock() {
    return {
        at: 1798527180, days: ["2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29"], tomorrow: "2026-12-30",
        rows: testStockRows.map(function (r) {
            let need = r.stock_ml === null ? null : Math.max(0, 2 * r.used - r.stock_ml);
            return Object.assign({
                used_ml: [r.used, r.used * 0.9, r.used, r.used * 0.1], evening_ml: [null, null, r.stock_ml === null ? null : r.stock_ml + r.used * 0.1, r.stock_ml],
                recount: false, need_ml: need, buy_packs: need ? Math.ceil(need / r.pack_ml) : 0
            }, r);
        })
    };
}

function testStockSave(data) {
    let row = testStockRows.find(function (r) { return r.code === (data.code || data.undo); }), ml = Math.round(data.packs * data.pack_ml);
    if (data.undo) row.stock_ml = row.last = null;
    else {
        if (data.kind !== "price") row.stock_ml = data.kind === "buy" ? row.stock_ml + ml : ml;
        if (data.price !== undefined) row.cents = Math.round(data.price * 100);
        row.pack_ml = data.pack_ml;
        row.last = {id: 2, kind: data.kind, packs: data.packs};
    }
    return {ok: true, code: row.code, name: row.name, stock_ml: row.stock_ml, ref: data.ref};
}

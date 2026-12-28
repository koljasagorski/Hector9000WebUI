// Display only. The recipe and all dosing decisions stay with the controller.
Object.assign(TEXT.de, {
    tasteTitle: "Geschmacksprofil", sweetness: "Süße", acidity: "Säure", bitter: "Bitterkeit",
    strength: "Stärke", caffeine: "Koffein", noProfile: "Profil unbekannt",
    blueMessage: "Dein Cocktail ist fertig. Hector muss sich kurz sammeln."
});
Object.assign(TEXT.en, {
    tasteTitle: "Flavour profile", sweetness: "Sweetness", acidity: "Acidity", bitter: "Bitterness",
    strength: "Strength", caffeine: "Caffeine", noProfile: "Profile unknown",
    blueMessage: "Your cocktail is ready. Hector needs a moment to recover."
});
Object.assign(TEXT.es, {
    tasteTitle: "Perfil de sabor", sweetness: "Dulzor", acidity: "Acidez", bitter: "Amargor",
    strength: "Alcohol", caffeine: "Cafeína", noProfile: "Perfil desconocido",
    blueMessage: "Tu cóctel está listo. Hector necesita un momento para recuperarse."
});
Object.assign(TEXT.it, {
    tasteTitle: "Profilo del gusto", sweetness: "Dolcezza", acidity: "Acidità", bitter: "Amarezza",
    strength: "Alcol", caffeine: "Caffeina", noProfile: "Profilo sconosciuto",
    blueMessage: "Il tuo cocktail è pronto. Hector ha bisogno di un attimo per riprendersi."
});
Object.assign(TEXT.nl, {
    tasteTitle: "Smaakprofiel", sweetness: "Zoet", acidity: "Zuur", bitter: "Bitter",
    strength: "Sterkte", caffeine: "Cafeïne", noProfile: "Profiel onbekend",
    blueMessage: "Je cocktail is klaar. Hector moet even bijkomen."
});
Object.assign(TEXT.tr, {
    tasteTitle: "Tat profili", sweetness: "Tatlılık", acidity: "Ekşilik", bitter: "Acılık",
    strength: "Sertlik", caffeine: "Kafein", noProfile: "Profil bilinmiyor",
    blueMessage: "Kokteylin hazır. Hector'un biraz toparlanması gerekiyor."
});
Object.assign(TEXT.hi, {
    tasteTitle: "स्वाद प्रोफ़ाइल", sweetness: "मिठास", acidity: "खटास", bitter: "कड़वाहट",
    strength: "अल्कोहल", caffeine: "कैफ़ीन", noProfile: "स्वाद अज्ञात",
    blueMessage: "आपका कॉकटेल तैयार है। Hector को सँभलने में थोड़ा समय लगेगा।"
});
Object.assign(TEXT.la, {
    tasteTitle: "Index saporum", sweetness: "Dulcedo", acidity: "Acor", bitter: "Amaritudo",
    strength: "Vis", caffeine: "Coffeinum", noProfile: "Sapor ignotus",
    blueMessage: "Potio tua parata est. Hector se paulum colligere debet."
});
Object.assign(TEXT.eo, {
    tasteTitle: "Gustoprofilo", sweetness: "Dolĉeco", acidity: "Acideco", bitter: "Amareco",
    strength: "Forteco", caffeine: "Kafeino", noProfile: "Gusto nekonata",
    blueMessage: "Via koktelo pretas. Hector bezonas momenton por reveni al si."
});

// Relative intensity, not lab values. Concentrated juice can flavour a whole glass.
// Sweetness and caffeinated mixers use the same ingredient information as the wizard.
const FLAVOURS = {
    gin: {color: "#99e5ef", bitter: 0.6}, rum: {color: "#da883e"}, vodka: {color: "#d9eeff"},
    tequila: {color: "#ffd579", bitter: 0.3}, cachaca: {color: "#ffeec2"},
    coin: {color: "#ec9635", bitter: 0.4}, mmix: {color: "#c5e85e", acidity: 1.5},
    tonic: {color: "#93c5fc", bitter: 1.2}, gga: {color: "#f7c665", acidity: 0.15},
    gibe: {color: "#ebac4d", acidity: 0.3}, coke: {color: "#85432d", acidity: 0.25, bitter: 0.2},
    mate: {color: "#ce8e29", bitter: 0.7, acidity: 0.15},
    oj: {color: "#ff9418", acidity: 0.4}, pine: {color: "#ffd241", acidity: 0.5},
    mango: {color: "#ffb320", acidity: 0.25}, lemon: {color: "#ffe959", acidity: 5},
    lime: {color: "#aeec58", acidity: 5}, lms: {color: "#aeec58", acidity: 5},
    gren: {color: "#ff315e"}, raspberry: {color: "#df347c", acidity: 0.35}, cocos: {color: "#fff1d2"}
};

function flavourCode(item) {
    if (Object.prototype.hasOwnProperty.call(FLAVOURS, item.code)) return item.code;
    // Older detail messages have names only.
    let name = String(item.name || "").trim().toLowerCase();
    let match = INGREDIENT_NAMES.find(function (names) { return names.includes(name); });
    return match && match[0];
}

function tasteProfile(items) {
    let total = 0, levels = {sweetness: 0, acidity: 0, bitter: 0, strength: 0, caffeine: 0};
    for (let item of items) {
        let code = flavourCode(item), taste = WIZARD_TASTE[code], flavour = FLAVOURS[code];
        let ml = Number(item.ml);
        if (!taste || !flavour || !Number.isFinite(ml) || ml <= 0) return null;
        total += ml;
        levels.sweetness += ml * taste.sweet / 15;
        levels.acidity += ml * (flavour.acidity || 0);
        levels.bitter += ml * (flavour.bitter || 0);
        if (item.alcohol) levels.strength += ml / 0.4;
        if (taste.awake) levels.caffeine += ml;
    }
    if (!total) return null;
    for (let key of Object.keys(levels)) {
        levels[key] = Math.ceil(5 * between(levels[key] / total, 0, 1));
    }
    return levels;
}

function showTaste(detail) {
    let drink = wizardDrinks.find(function (d) { return String(d.id) === String(detail.id); });
    let items = detail.ingredients.map(function (i, index) {
        let entry = drink && drink.ingredients[index];
        let known = entry && entry.name === i.name ? entry : i;
        let code = flavourCode(known);
        let alcohol = known.alcohol === undefined ? ["gin", "rum", "vodka", "tequila", "coin", "cachaca", "mmix"].includes(code) : known.alcohol;
        return {code: code, ml: i.ammount, alcohol: alcohol};
    });
    let profile = tasteProfile(items);
    let rows = document.getElementById("taste-rows");
    rows.textContent = "";
    document.getElementById("taste").className = "";
    if (!profile) {
        rows.textContent = t("noProfile");
        return;
    }
    Object.keys(profile).forEach(function (key) {
        let row = document.createElement("div");
        row.innerHTML = '<span data-text="' + key + '">' + escapeHtml(t(key)) + '</span>' +
            '<meter min="0" max="5" value="' + profile[key] + '" aria-label="' + escapeHtml(t(key)) + '"></meter>';
        rows.appendChild(row);
    });
}

// One SVG rectangle per ingredient. Move and scale the same nodes between readings so
// the liquid rises smoothly. Each new colour starts where the previous pour ended.
function renderGlass() {
    let box = document.getElementById("glass"), layers = document.getElementById("liquids");
    let stream = document.getElementById("pour-stream");
    let amounts = live.items.map(pouredMl);
    let visible = live.items.length && live.items.length <= 6 && live.items.every(function (item, i) {
        return item.ml > 0 && amounts[i] !== null;
    }) && ["wait", "run", "done", "partial"].includes(live.state) && !LIVE_WAITS.includes(live.phase);
    box.className = visible ? "" : "inv";
    if (!visible) return;

    if (live.glassItems !== live.items) {
        layers.textContent = "";
        live.glassItems = live.items;
        live.items.forEach(function () {
            let rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            rect.setAttribute("width", "124");
            rect.setAttribute("height", "120");
            layers.appendChild(rect);
        });
    }
    let target = live.items.reduce(function (sum, i) { return sum + Number(i.ml); }, 0);
    let total = amounts.reduce(function (a, b) { return a + b; }, 0);
    let scale = 1 / Math.max(target, total), top = 164;
    stream.setAttribute("stroke", "none");
    live.items.forEach(function (item, i) {
        let flavour = FLAVOURS[flavourCode(item)];
        let color = flavour ? flavour.color : "var(--accent)";
        let ratio = amounts[i] * scale;
        top -= 120 * ratio;
        let rect = layers.children[i];
        rect.setAttribute("fill", color);
        rect.style.transform = "translateY(" + top + "px) scaleY(" + ratio + ")";
        if (live.phase === "pour" && item.state === "run" && connected()) {
            stream.setAttribute("stroke", color);
            stream.style.transform = "scaleY(" + top / 164 + ")";
        }
    });
    document.getElementById("glass-total").textContent = total + " / " + target + " ml";
}

// Countdown per kiosk, independent of the simulator. Keep working without browser storage.
const BLUE_KEY = "hector9000.blueRemaining";
function blueInterval() {
    return 10 + Math.floor(Math.random() * 31);
}
var blueRemaining = testing ? 0 : Number(readSetting(BLUE_KEY));
if (!Number.isInteger(blueRemaining) || blueRemaining < 1 || blueRemaining > 40) blueRemaining = blueInterval();

function countForBlueScreen() {
    let show = --blueRemaining === 0 || testCase === "blue";
    if (show) {
        blueRemaining = blueInterval();
        document.getElementById("bluescreen").className = "";
    }
    if (!testing) saveSetting(BLUE_KEY, String(blueRemaining));
    return show;
}

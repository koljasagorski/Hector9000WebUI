const DM_State = {
    'CLOSED': 0,
    'OPENING': 1,
    'LOADING': 2,
    'RUNNING': 3,
    'DOSING': 5,
    'CLOSING': 6
};

const MM_State = {
    'CLOSED': 0,
    'OPENING': 1,
    'RUNNING': 2,
    'CLOSING': 4,
};

var started = false;
var DM_status = DM_State.CLOSED;
var MM_status = MM_State.CLOSED;

var displays = [];
var displaystate = 0;
var mqtt;

const host = "localhost";
const port = 9001;


const TopicDrinkList = "Hector9000/get_drinks";
const TopicIngredients = "Hector9000/get_ingredientsForDrink";
const TopicDose = "Hector9000/doseDrink";
const TopicClean = "Hector9000/cleanMe";
const TopicDry = "Hector9000/dryMe";
const TopicOpenAllValves = "Hector9000/openAllValves";
const TopicCloseAllValves = "Hector9000/closeAllValves";
const TopicReboot = "Hector9000/system/reboot";
const TopicKioskExit = "Hector9000/system/kioskExit";
const TopicLED = "Hector9000/LEDStrip/";
const TopicAbort = "Hector9000/abort";
const TopicStep = "Hector9000/event/step";
const TopicPlan = "Hector9000/event/dose";
const TopicPour = "Hector9000/Hardware/valve_dose/progress";
const TopicBell = "Hector9000/Hardware/ping";   // moves the finger of the bell
const TopicPositions = "Hector9000/get_positions";
const TopicBottles = "Hector9000/event/bottles";
const TopicRefilled = "Hector9000/bottle_refilled";
const TopicBottleLock = "Hector9000/bottle_lock";
const TopicBottleEmpty = "Hector9000/bottle_empty";
const TopicSetPosition = "Hector9000/set_position";
const TopicAlcohol = "Hector9000/set_alcohol";
const TopicOwnDrinks = "Hector9000/get_own_drinks";
const TopicOwnSave = "Hector9000/save_own_drink";
const TopicOwnDelete = "Hector9000/delete_own_drink";
const TopicFacts = "Hector9000/event/facts";
const TopicGlass = "Hector9000/event/glass";
const TopicGlassCheck = "Hector9000/set_glass_check";
const TopicCupStop = "Hector9000/set_cup_stop";
const TopicTalks = "Hector9000/event/talks";
const TopicChatText = "Hector9000/event/chat_text";
const TopicResume = "Hector9000/dose_resume";
const TopicPump = "Hector9000/pumpValve";
const TopicRing = "Hector9000/ring";
const TopicUiEvent = "Hector9000/event/ui";

//--------- Testing start ---------------

// Open Main.html?testing to run without MQTT server (uses the test data below). Orders play a
// simulated drink; ?testing=fail: one ingredient does not come, ?testing=silent: no answer at all
const testing = new URLSearchParams(window.location.search).has("testing");
const testCase = new URLSearchParams(window.location.search).get("testing");

// name, colour, ingredients: the menu of the machine
var testDrinks = [
    ["Extra Schuss Mate", "#FFC000", {mate: 50}], ["Kyjiw Mule", "#80FF20", {vodka: 46, lemon: 12, gga: 121}],
    ["Gin & Tonic", "#60A0FF", {gin: 41, tonic: 155}], ["Screwdriver", "#FF7000", {vodka: 46, oj: 127}],
    ["Virgin Sunrise", "#FF5010", {oj: 157, gren: 15}], ["Tequila Sunrise", "#FF2000", {tequila: 49, oj: 106, gren: 21}],
    ["Tschunk", "#FF9000", {rum: 27, mate: 145}], ["Caipirinha", "#20FF20", {rum: 41, gga: 132}],
    ["Gin and Sin", "#FF2050", {gin: 32, lemon: 27, gren: 14, oj: 108}], ["Horny Bull", "#FFD800", {tequila: 46, oj: 127}],
    ["Monkey Gland", "#FF5A46", {gin: 27, oj: 122, gren: 29}], ["Margarita", "#B0FF30", {tequila: 18, lemon: 35, oj: 125}],
    ["Shirley Temple", "#FF1080", {gga: 142, gren: 33}], ["Raspberry Zero", "#FF0060", {oj: 139, lemon: 20, gren: 17}],
    ["Raspberry Pi", "#E0004D", {oj: 126, lemon: 20, gren: 17, vodka: 15}],
    ["Vodka Mate", "#FFB400", {vodka: 30, mate: 145}], ["Gin Buck", "#00FFB0", {gin: 41, lemon: 14, gga: 121}],
    ["TNT", "#0060FF", {tequila: 41, lemon: 8, tonic: 147}], ["Virgin Mule", "#A0FF80", {lemon: 20, gga: 155}],
    ["Virgin Tschunk", "#FFE040", {lemon: 15, mate: 160}], ["Sunny Tonic", "#FFA030", {oj: 80, tonic: 100}]
].map(function (d, i) {
    let names = {gren: "Grenadine", rum: "Rum", vodka: "Vodka", gin: "Gin", tequila: "Tequila", lemon: "Lemon Juice",
        tonic: "Tonic Water", mate: "Mate", gga: "Ginger Ale", oj: "Orange Juice"};
    let ingredients = Object.keys(d[2]).map(function (code) {
        return {code: code, name: names[code], ml: d[2][code], recipe_ml: d[2][code], alcohol: ["rum", "vodka", "gin", "tequila"].includes(code)};
    });
    return {name: d[0], id: i + 1, alcohol: ingredients.some(function (e) { return e.alcohol; }), color: d[1], ingredients: ingredients};
});

// the answer to get_ingredientsForDrink
function testDrink(id) {
    let drink = testDrinks.find(function (d) { return String(d.id) === id; });
    return JSON.stringify({id: drink.id, name: drink.name, ingredients: drink.ingredients.map(function (i) { return {code: i.code, name: i.name, ammount: i.ml}; })});
}

var testPositions = '{"positions": [' + ["Grenadine", "Rum", "Vodka", "Gin", "Tequila", "",
    "Lemon Juice", "Tonic Water", "Mate", "Ginger Ale", "", "Orange Juice"].map(function (name, i) {
    return JSON.stringify({position: i + 1, code: name.toLowerCase(), name: name, alcohol: i > 0 && i < 5});
}).filter(function (p) { return p.indexOf('"name":""') < 0; }).join(",") + '], "choices": ' + JSON.stringify(
    ["Cointreau", "Lime Juice", "Cachaca", "Coke", "Cocos", "Margarita Mix", "Pineapple Juice", "Raspberry", "Mango Juice", "Limettensaft", "Lime", "Ginger Beer"]
        .map(function (name) { return {code: name.toLowerCase(), name: name, alcohol: false}; })) + "}";

function testSetPosition(order) {
    let all = JSON.parse(testPositions), old = all.positions.find(function (p) { return p.position === order.position; });
    let now = all.choices.find(function (c) { return c.code === order.code; });
    all.positions = all.positions.filter(function (p) { return p !== old; }).concat(now ? Object.assign({position: order.position}, now) : []);
    all.choices = all.choices.filter(function (c) { return c !== now; }).concat(old || []);
    testPositions = JSON.stringify(all);
    swapPosition = null;
    positionSet('{"ok":true}');
    bottlesArrived(testPositions);
}

//--------- Testing end ---------------

//--------- Language ---------------
// German is the default, the button in the header opens the menu. Elements with data-text /
// data-title get their text from here; everything else asks t(). More languages: js/languages.js.

// fun: not remembered, and gone when the guest is gone
const SIMPLE = "de-simple";   // German in short, easy sentences, js/simple.js; the id is also a valid lang attribute
const LANGUAGES = [
    {id: "de", locale: "de-DE"}, {id: SIMPLE, locale: "de-DE"}, {id: "en", locale: "en-GB"}, {id: "es", locale: "es-ES"}, {id: "it", locale: "it-IT"},
    {id: "nl", locale: "nl-NL"}, {id: "tr", locale: "tr-TR"},
    {id: "hi", locale: "hi-IN-u-hc-h23"}, {id: "la", locale: "it-IT"},   // browsers know no Latin: numbers and dates as in Italian
    {id: "eo", locale: "de-DE"},                                         // and maybe no Esperanto
    {id: "python", fun: true}, {id: "sql", fun: true}, {id: "terminal", fun: true}, {id: "pirate", fun: true}, {id: "bork", fun: true}, {id: "qya", fun: true},   // js/nerds.js
    {id: "hbo", fun: true}, {id: "grc", fun: true},                      // js/mass.js
    {id: "tlh", fun: true}, {id: "leet", fun: true}
];

const TEXT = {
    de: {
        langName: "Deutsch", langTitle: "Sprache wechseln",
        loading: "Lade Getränke", ingredients: "Zutaten", back: "Zurück zur Auswahl", order: "Bestellen",
        password: "Kennwort", wrongPassword: "Falsches Kennwort", cancel: "Abbruch", del: "Entf",
        settings: "Einstellungen", dry: "Trocknen", clean: "Reinigen", stopAll: "Stopp", stopSent: "Stopp gesendet",
        closeValves: "Alle Ventile schließen", openValves: "Alle Ventile öffnen",
        color: "Farbe", themeTitle: "Farbschema wechseln", reload: "Neu laden", close: "Schließen",
        reboot: "Neustart", rebootConfirm: "Nochmal tippen: Neustart", rebooting: "Neustart läuft …",
        rebootOffline: "Kein Neustart: keine Verbindung", rebootFailed: "Neustart fehlgeschlagen",
        rebootMissing: "Es gab keinen Neustart",
        leaving: "Vollbild wird beendet …", exitOffline: "Vollbild bleibt: keine Verbindung",
        exitFailed: "Vollbild lässt sich nicht beenden",
        led_theme: "Farbschema", led_random: "Zufall", led_idle: "Ruhe", led_off: "Aus",
        calmTitle: "LED-Blinken an/aus", calmOn: "LED-Blinken aus", calmOff: "LED-Blinken an",
        offline: "Keine Verbindung zur Maschine",
        waiting: "Warte auf die Maschine …", mixing: "Wird gemischt …", armOut: "Arm fährt aus", armIn: "Arm fährt zurück",
        of: "von", missing: "fehlt", itsMissing: "Es fehlt", nextOne: "Zutat",
        done: "Fertig!", cheers: "Zum Wohl!", partial: "Fertig, aber nicht vollständig", failed: "Das hat nicht geklappt",
        abort: "Abbrechen", abortAgain: "Nochmal abbrechen", aborting: "Wird abgebrochen …",
        aborted: "Abgebrochen", takeGlass: "Bitte das Glas wegnehmen.", abortLate: "Der Abbruch kam zu spät.",
        notConfirmed: "Die Maschine bestätigt den Abbruch nicht!", unplug: "Im Notfall sofort den Netzstecker ziehen!",
        noAnswer: "Die Maschine antwortet nicht", startsLate: "Das Getränk kann noch verspätet starten.",
        silent: "Die Maschine meldet sich nicht mehr",
        cost: "Spendenvorschlag", donate: "Spende bar oder digital",
        bottles: "Flaschen & Wartung", pump: "Pumpen", pumpHint: "Erst ein Gefäß unter den Auslass stellen!", whichBottle: "Was kommt auf Platz {n}?",
        pumpBusy: "Die Maschine arbeitet gerade", pumpFailed: "Der Auslass lässt sich nicht pumpen", bell: "Glocke", toSettings: "Zurück", empty: "leer",
        bottleEmpty: "Flasche leer", changeBottle: "Bitte dem Team Bescheid geben: Flasche wechseln, dann weiter.",
        goOn: "Gewechselt, weiter", goWithout: "Ohne weiter", goingOn: "Geht weiter …",
        refilled: "Aufgefüllt", isEmpty: "Gerade aus. Leer:", goneNote: "Zutat fehlt", emptyBanner: "Leer", allEmpty: "Gerade ist nichts verfügbar",
        askBottles: "Frage die Maschine …", noBottles: "Keine Antwort. Vielleicht arbeitet die Maschine gerade.",
        closedTitle: "Gerade geschlossen", closedText: "Bitte später wiederkommen!",
        lockDevice: "Gerät sperren", unlockDevice: "Gerät entsperren",
        deviceLocked: "Gerät ist gesperrt", deviceUnlocked: "Gerät ist wieder frei",
        faultText: "Hector ist gerade außer Betrieb. Die Technik weiß Bescheid.",
        faultReport: "Außer Betrieb melden", faultOver: "Wieder in Betrieb",
        noGlass: "Kein Glas erkannt", putGlass: "Bitte ein leeres Glas hinstellen, dann geht es von selbst los.",
        oldGlass: "Der letzte Drink steht noch da", swapGlass: "Bitte wegnehmen und ein leeres Glas hinstellen.",
        liftGlass: "Steht schon eins da? Kurz hochheben.", mixAnyway: "Trotzdem mixen", glassOn: "Glas prüfen: an", glassOff: "Glas prüfen: aus",
        askCup: "Steht ein Becher drunter?",
        cupRight: "Steht der Becher richtig?", cupMoved: "Ich habe angehalten. Bitte den Becher unter den Auslass stellen.",
        cupGo: "Ja, weiter", cupStop: "Becher-Stopp: {n}", cupStopOff: "Becher-Stopp: aus"
    },
    en: {
        langName: "English", langTitle: "Change language",
        loading: "Loading drinks", ingredients: "Ingredients", back: "Back to drinks", order: "Order",
        password: "Password", wrongPassword: "Wrong password", cancel: "Cancel", del: "Del",
        settings: "Settings", dry: "Dry", clean: "Clean", stopAll: "Stop", stopSent: "Stop sent",
        closeValves: "Close all valves", openValves: "Open all valves",
        color: "Colour", themeTitle: "Change colours", reload: "Reload", close: "Close",
        reboot: "Reboot", rebootConfirm: "Tap again to reboot", rebooting: "Rebooting …",
        rebootOffline: "No reboot: not connected", rebootFailed: "Reboot failed",
        rebootMissing: "Reboot did not happen",
        leaving: "Leaving fullscreen …", exitOffline: "Still fullscreen: not connected",
        exitFailed: "Cannot leave fullscreen",
        led_theme: "Theme", led_random: "Random", led_idle: "Idle", led_off: "Off",
        calmTitle: "LED blinking on/off", calmOn: "LED blinking off", calmOff: "LED blinking on",
        offline: "Not connected to the machine",
        waiting: "Waiting for the machine …", mixing: "Mixing …", armOut: "Arm moves out", armIn: "Arm moves back",
        of: "of", missing: "missing", itsMissing: "Missing", nextOne: "Ingredient",
        done: "Done!", cheers: "Cheers!", partial: "Done, but not complete", failed: "That did not work",
        abort: "Stop", abortAgain: "Stop again", aborting: "Stopping …",
        aborted: "Stopped", takeGlass: "Please take the glass away.", abortLate: "The stop came too late.",
        notConfirmed: "The machine does not confirm the stop!", unplug: "In an emergency unplug the machine now!",
        noAnswer: "The machine does not answer", startsLate: "The drink may still start later.",
        silent: "The machine went silent",
        cost: "Suggested donation", donate: "Donate: cash or digital",
        bottles: "Bottles & service", pump: "Pump", pumpHint: "Put a container under the outlet first!", whichBottle: "What goes on position {n}?",
        pumpBusy: "The machine is busy", pumpFailed: "This outlet cannot be pumped", bell: "Bell", toSettings: "Back", empty: "empty",
        bottleEmpty: "Bottle empty", changeBottle: "Please tell the team: change the bottle, then go on.",
        goOn: "Changed, go on", goWithout: "Go on without", goingOn: "Going on …",
        refilled: "Refilled", isEmpty: "Not available. Empty:", goneNote: "Ingredient missing", emptyBanner: "Empty", allEmpty: "Nothing is available right now",
        askBottles: "Asking the machine …", noBottles: "No answer. The machine may be busy.",
        closedTitle: "Closed right now", closedText: "Please come back later!",
        lockDevice: "Lock device", unlockDevice: "Unlock device",
        deviceLocked: "Device is locked", deviceUnlocked: "Device is unlocked",
        faultText: "Hector is out of order at the moment. The technician has been informed.",
        faultReport: "Report out of order", faultOver: "Back in service",
        noGlass: "No glass found", putGlass: "Please put an empty glass there, then it starts by itself.",
        oldGlass: "The last drink is still there", swapGlass: "Please take it away and put an empty glass there.",
        liftGlass: "Already there? Lift it for a moment.", mixAnyway: "Mix anyway", glassOn: "Check glass: on", glassOff: "Check glass: off",
        askCup: "Is there a cup under it?",
        cupRight: "Is the cup in the right place?", cupMoved: "I have stopped. Please put the cup under the outlet.",
        cupGo: "Yes, go on", cupStop: "Cup stop: {n}", cupStopOff: "Cup stop: off"
    }
};
// Ingredient names come from the backend database, in German or in English; name: what it says there, if that is
// neither. Others stay as they are (Cointreau, Ginger Ale).
const INGREDIENTS = [
    {de: "Orangensaft", en: "Orange Juice", es: "Zumo de naranja", it: "Succo d'arancia", nl: "Sinaasappelsap", tr: "Portakal suyu", hi: "संतरे का जूस", la: "Sucus aurantii", eo: "Oranĝa suko"},
    {de: "Ananassaft", en: "Pineapple Juice", es: "Zumo de piña", it: "Succo d'ananas", nl: "Ananassap", tr: "Ananas suyu", hi: "अनानास का जूस", la: "Sucus ananasae", eo: "Ananasa suko"},
    {de: "Mangosaft", en: "Mango Juice", es: "Zumo de mango", it: "Succo di mango", nl: "Mangosap", tr: "Mango suyu", hi: "आम का जूस", la: "Sucus mangi", eo: "Manga suko"},
    {de: "Limettensaft", en: "Lime Juice", es: "Zumo de lima", it: "Succo di lime", nl: "Limoensap", tr: "Misket limonu suyu", hi: "लाइम का जूस", la: "Sucus limettae", eo: "Limea suko"},
    {de: "Zitronensaft", en: "Lemon Juice", es: "Zumo de limón", it: "Succo di limone", nl: "Citroensap", tr: "Limon suyu", hi: "नींबू का जूस", la: "Sucus limonis", eo: "Citrona suko"},
    {de: "Limette", en: "Lime", es: "Lima", it: "Lime", nl: "Limoen", tr: "Misket limonu", hi: "लाइम", la: "Limetta", eo: "Limeo"}, {de: "Himbeere", en: "Raspberry", es: "Frambuesa", it: "Lampone", nl: "Framboos", tr: "Ahududu", hi: "रास्पबेरी", la: "Rubum Idaeum", eo: "Frambo"},
    {name: "Cocos", de: "Kokos", en: "Coconut", es: "Coco", it: "Cocco", nl: "Kokos", tr: "Hindistan cevizi", hi: "नारियल", la: "Cocos", eo: "Kokoso"}, {de: "Rum", en: "Rum", es: "Ron", it: "Rum", nl: "Rum", tr: "Rom", hi: "रम", la: "Rhomium", eo: "Rumo"},
    {de: "Gin", en: "Gin", es: "Ginebra", it: "Gin", nl: "Gin", tr: "Cin", hi: "जिन", la: "Gin", eo: "Ĝino"}, {de: "Tonic Water", en: "Tonic Water", es: "Tónica", it: "Acqua tonica", nl: "Tonic", tr: "Tonik", hi: "टॉनिक वॉटर", la: "Aqua tonica", eo: "Tonika akvo"},
    {de: "Grenadine", en: "Grenadine", es: "Granadina", it: "Granatina", nl: "Grenadine", tr: "Grenadin", hi: "ग्रेनाडीन", la: "Granatina", eo: "Grenadino"},
    {de: "Wodka", en: "Vodka", es: "Vodka", it: "Vodka", nl: "Wodka", tr: "Votka", hi: "वोडका", la: "Vodka", eo: "Vodko"},
    {de: "Tequila", en: "Tequila", es: "Tequila", it: "Tequila", nl: "Tequila", tr: "Tekila", hi: "टकीला", la: "Tequila", eo: "Tekilo"},
    {name: "Cachaca", de: "Cachaça", en: "Cachaça", es: "Cachaza", it: "Cachaça", nl: "Cachaça", tr: "Cachaça", hi: "कशासा", la: "Cachaça", eo: "Kaĉaco"},
    {name: "Coke", de: "Cola", en: "Cola", es: "Cola", it: "Cola", nl: "Cola", tr: "Kola", hi: "कोला", la: "Cola", eo: "Kolao"}
];
// What the ingredients are called in the backend, lower case. The code comes first.
const INGREDIENT_NAMES = [
    ["gin"],
    ["rum"],
    ["vodka", "wodka"],
    ["tequila"],
    ["coin", "cointreau"],
    ["cachaca", "cachaça"],
    ["mmix", "margarita mix"],
    ["tonic", "tonic water"],
    ["gga", "ginger ale"],
    ["gibe", "ginger beer"],
    ["coke", "cola"],
    ["mate", "club-mate"],
    ["oj", "orange juice", "orangensaft", "o-saft"],
    ["pine", "pineapple juice", "ananassaft"],
    ["mango", "mango juice", "mangosaft"],
    ["lemon", "lemon juice", "zitronensaft"],
    ["lms", "lime", "lime juice", "limettensaft", "limette"],
    ["gren", "grenadine"],
    ["raspberry", "himbeere"],
    ["cocos", "kokos"],
    ["wasser", "water"]
];
const LANG_KEY = "hector9000.lang";
var baseLang = (LANGUAGES.find(function (l) { return !l.fun && l.id === readSetting(LANG_KEY); }) || LANGUAGES[0]).id;   // the last real one
var lang = baseLang;

// for everything that exists only in German and English
function germanBase() {
    return baseLang === "de" || baseLang === SIMPLE;
}

function readSetting(key) {
    try {
        return window.localStorage.getItem(key);
    } catch (e) {
        return null;   // storage not available
    }
}

function saveSetting(key, value) {
    try {
        window.localStorage.setItem(key, value);
    } catch (e) {
        // just isn't remembered
    }
}

function t(key) {
    if (TEXT[lang][key] !== undefined) return funText(lang, key);
    let text = TEXT[baseLang][key];
    return lang === "leet" ? leet(key, text) : text;
}

function ingredientName(name) {
    let known = INGREDIENTS.find(function (i) { return i.name === name || i.de === name || i.en === name; });
    return known ? known[baseLang] : name;
}

// first: a new guest answers the very first question. Nobody knows yet what they read besides a language for
// fun, and the last real language is the one of the guest before them: German, as after a pause.
function applyLanguage(id, first) {
    if (guestQuestion === "downloads" && id !== "pirate") guestShow(null);   // only pirates are asked that
    lang = id;
    let fun = LANGUAGES.find(function (l) { return l.id === id; }).fun;
    if (fun && first) baseLang = LANGUAGES[0].id;
    // The texts for fun exist in German and English, what they leave out must not be in a third language.
    // Klingon is one of its own, Leetspeak is made from any language with Latin letters.
    if (fun && !germanBase() && (id === "leet" ? baseLang === "hi" : id !== "tlh")) baseLang = "en";
    if (!fun) {
        baseLang = id;
        saveSetting(LANG_KEY, id);
    }
    document.documentElement.lang = fun && lang !== "tlh" ? baseLang : lang;
    document.documentElement.classList.toggle("fun", !!fun);
    document.documentElement.classList.toggle("code", NERD_CODE.includes(lang));
    document.documentElement.classList.toggle("mass", lang in MASS_LANGS);
    document.querySelectorAll("[data-text]").forEach(fillText);
    renderRite();
    document.querySelectorAll("[data-title]").forEach(function (e) { e.title = t(e.dataset.title); });
    document.querySelectorAll("[data-ingredients]").forEach(function (e) { e.innerText = ingredientList(JSON.parse(e.dataset.ingredients)); });
    document.querySelectorAll("[data-drink]").forEach(function (e) { e.innerText = drinkLabel(e.dataset.drink); });
    document.getElementById("led-name").innerText = t("led_" + LED_MODES[ledIndex]);
    document.getElementById("lock-keys").innerHTML = "";   // built again when it is needed
    applyOutOfService(outOfService);
    applyNoAlcohol(noAlcohol);
    applyFlags(flags);
    renderGlassCheck();
    renderWizard();
    renderLive();
    renderUpdate();
}

//--------- Congress themes ---------------
// Colour themes from the 40C3 styleguide, defined in css/congress.css.

const THEMES = [
    {id: "dark", name: "Dark"},
    {id: "light", name: "Light"},
    {id: "pink", name: "Zero Day Pink"},
    {id: "green", name: "Rabbit Green"},
    {id: "teal", name: "Teal"},
    {id: "autumn", name: "Autumn"},
    {id: "yellow", name: "Danger Yellow"},
    {id: "lilac", name: "Cute Lilac"}
];
const THEME_KEY = "hector9000.theme";
var themeIndex = 0;

function loadThemeIndex() {
    let saved = readSetting(THEME_KEY);
    return Math.max(0, THEMES.findIndex(function (theme) { return theme.id === saved; }));
}

// told: the web interface chose it and the LED strip knows it already
function applyTheme(idx, told) {
    themeIndex = ((idx % THEMES.length) + THEMES.length) % THEMES.length;
    let theme = THEMES[themeIndex];
    if (theme.id === "dark") {
        document.documentElement.removeAttribute("data-theme");
    } else {
        document.documentElement.setAttribute("data-theme", theme.id);
    }
    let label = document.getElementById("theme-name");
    if (label) {
        label.innerText = theme.name;
    }
    saveSetting(THEME_KEY, theme.id);
    if (!told) publish(TopicLED + "theme", theme.id, true);
}

function nextTheme() {
    applyTheme(themeIndex + 1);
    uiEvent("theme", THEMES[themeIndex].id);
    showToast(THEMES[themeIndex].name);
}

// The next guest starts with the standard colours. Not a choice of anybody: nothing for the statistics.
function resetTheme() {
    if (themeIndex !== 0) applyTheme(0);
}

// apply as early as possible (script runs in <head>) to avoid a colour flash
applyTheme(loadThemeIndex());

//--------- Check for an empty glass ---------------
// The backend looks at the scale before a drink. It keeps the switch and tells it (retained);
// an old backend tells nothing, then there is no button.

var glassCheck = null;

// The same for the pump that stops when the weight jumps while a drink is poured: so many grams are too much.
const CUP_STOPS = [10, 20, 40, 0];     // as in the backend, 0 = off
var cupStop = null;
var calibrated;             // the scale; undefined: the backend cannot do that

function renderGlassCheck() {
    document.getElementById("glass-but").className = glassCheck === null ? "inv" : "CM_button";
    document.getElementById("glass-label").innerText = t(glassCheck ? "glassOn" : "glassOff");
    document.getElementById("cup-stop-but").className = cupStop === null ? "inv" : "CM_button";
    document.getElementById("cup-stop-label").innerText = t(cupStop ? "cupStop" : "cupStopOff").replace("{n}", cupStop + " g");
    renderScaleButton();
}

function glassArrived(payload) {
    let e = parseObject(payload);
    if (!e || typeof e.check !== "boolean") return;
    glassCheck = e.check;
    cupStop = typeof e.jump === "number" ? e.jump : null;
    calibrated = e.calibrated;
    renderGlassCheck();
}

function toggleGlassCheck() {
    if (testing) {
        glassArrived(JSON.stringify({check: !glassCheck, jump: cupStop, calibrated: calibrated}));
    } else if (!publish(TopicGlassCheck, glassCheck ? "0" : "1", false, 1)) {
        showToast(t("offline"), 3000);
    }
}

function nextCupStop() {
    let next = CUP_STOPS[(CUP_STOPS.indexOf(cupStop) + 1) % CUP_STOPS.length];
    if (testing) {
        glassArrived(JSON.stringify({check: glassCheck, jump: next, calibrated: calibrated}));
    } else if (!publish(TopicCupStop, String(next), false, 1)) {
        showToast(t("offline"), 3000);
    }
}

//--------- LED strip ---------------
// Ambient LED mode; events (dosing, finish, cleaning) are handled by the LED server.

const LED_MODES = ["theme", "random", "idle", "off"];   // names: TEXT led_...
const LED_KEY = "hector9000.ledmode";
var ledIndex = 0;

function loadLedIndex() {
    return Math.max(0, LED_MODES.indexOf(readSetting(LED_KEY)));
}

function applyLedMode(idx, told) {
    ledIndex = ((idx % LED_MODES.length) + LED_MODES.length) % LED_MODES.length;
    document.getElementById("led-name").innerText = t("led_" + LED_MODES[ledIndex]);
    saveSetting(LED_KEY, LED_MODES[ledIndex]);
    if (!told) publish(TopicLED + "ambient", LED_MODES[ledIndex], true);
}

// Colours and LED mode are stored here, but the web interface can change them as well. What this page sent
// itself comes back too, in the same order: the last one counts for everybody.
function ledTold(topic, payload) {
    let mode = LED_MODES.indexOf(payload), theme = THEMES.findIndex(function (x) { return x.id === payload; });
    if (topic === TopicLED + "ambient" && mode >= 0 && mode !== ledIndex) applyLedMode(mode, true);
    if (topic === TopicLED + "theme" && theme >= 0 && theme !== themeIndex) applyTheme(theme, true);
}

function nextLedMode() {
    applyLedMode(ledIndex + 1);
    uiEvent("led", LED_MODES[ledIndex]);
    showToast("LED: " + t("led_" + LED_MODES[ledIndex]));
}

// calm: the strip and the screen never blink or flash, colours only drift (and the bell stays silent)
const CALM_KEY = "hector9000.calm";
var calm = readSetting(CALM_KEY) === "1";

function applyCalm(on) {
    calm = on;
    document.getElementById("calm-but").classList.toggle("off", calm);
    document.documentElement.classList.toggle("calm", calm);   // the red of "Is the cup in the right place?"
    saveSetting(CALM_KEY, calm ? "1" : "0");
    publish(TopicLED + "calm", calm ? "1" : "0", true);
}

function toggleCalm() {
    applyCalm(!calm);
    uiEvent("calm", calm ? "on" : "off");
    showToast(t(calm ? "calmOn" : "calmOff"));
}

//--------- Out of service ---------------
// Locked in the settings: guests see "please come back later" instead of the drinks and cannot
// order, until somebody unlocks it in the settings. Stays that way after a reload or a reboot.
// Who decides about it: js/service.js.

const OUT_OF_SERVICE_KEY = "hector9000.outofservice";
var outOfService = readSetting(OUT_OF_SERVICE_KEY) === "1";

function applyOutOfService(on) {
    outOfService = on;
    document.body.classList.toggle("closed", on);
    document.getElementById("service-but").classList.toggle("armed", on);
    let second = document.getElementById("closed-second");   // nobody chooses a language on a locked display
    second.lang = baseLang === "en" ? "de" : "en";
    second.innerText = TEXT[second.lang].closedText;
    document.getElementById("service-label").innerText = t(on ? "unlockDevice" : "lockDevice");
    applyFault();
}

// tell the LED server someone is using Hector (ends the idle animation)
var lastActivitySent = 0;

function sendActivity() {
    let now = Date.now();
    if (now - lastActivitySent > 2000) {   // the party starts 30 s after the last one
        lastActivitySent = now;
        publish(TopicLED + "activity", "1");
    }
}

document.addEventListener("pointerdown", sendActivity, true);

//--------- Usage statistics ---------------
// What people do on the touchscreen, for the statistics of the backend. Never what they type.

const WAKE_S = 30;
var lastTouch = clock();    // like everything that is only compared
var startSent = false;

function uiEvent(action, detail, seconds) {
    let event = {action: action};
    if (detail !== undefined) event.detail = String(detail).slice(0, 100);
    if (seconds !== undefined) event.seconds = Math.round(seconds * 10) / 10;
    publish(TopicUiEvent, JSON.stringify(event));
}

function secondsSince(time) {
    return (Date.now() - time) / 1000;
}

// ms for everything that is only compared: the Pi has no battery clock, so Date.now() can jump
function clock() {
    return performance.now();
}

// since the last touch, also when the clock of the Pi is corrected in between
function secondsIdle() {
    return (clock() - lastTouch) / 1000;
}

document.addEventListener("pointerdown", function () {
    let pause = secondsIdle();
    lastTouch = clock();
    if (pause >= WAKE_S) uiEvent("wake", undefined, pause);
}, true);

// publish the current state again after (re)connecting
function publishLedState() {
    publish(TopicLED + "theme", THEMES[themeIndex].id, true);
    publish(TopicLED + "ambient", LED_MODES[ledIndex], true);
    publish(TopicLED + "calm", calm ? "1" : "0", true);
}

ledIndex = loadLedIndex();

//--------- Mouse pointer: only while a real mouse is moved ---------------

var mouseTimer = null;

document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || (!e.movementX && !e.movementY)) return;
    document.documentElement.classList.add("mouse");
    clearTimeout(mouseTimer);
    mouseTimer = setTimeout(function () {
        document.documentElement.classList.remove("mouse");
    }, 3000);
}, true);

//--------- Toast ---------------

var toastTimer = null;

function showToast(text, ms) {
    let toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerText = text;
    toast.className = "show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.className = "";
    }, ms || 1500);
}

//--------- Reboot (two-step confirm, no browser dialogs) ---------------

var rebootArmed = false;
var rebootTimer = null;

function resetReboot() {
    rebootArmed = false;
    clearTimeout(rebootTimer);
    let but = document.getElementById("reboot-but");
    if (but) {
        but.className = "CM_button";
        document.getElementById("reboot-label").innerText = t("reboot");
    }
}

function rebootTap() {
    if (!rebootArmed) {
        rebootArmed = true;
        document.getElementById("reboot-but").className = "CM_button armed";
        document.getElementById("reboot-label").innerText = t("rebootConfirm");
        rebootTimer = setTimeout(resetReboot, 4000);
        return;
    }
    resetReboot();
    if (publish(TopicReboot, "true")) {
        showToast(t("rebooting"), 4000);
    } else {
        showToast(t("rebootOffline"), 3000);
    }
}

function showRebooting() {
    document.getElementById("loading-text").innerText = t("rebooting");
    document.getElementById("loading").className = "";
    // If the Pi is still up after 90 s the reboot did not happen - give the UI back.
    setTimeout(function () {
        document.getElementById("loading").className = "inv";
        document.getElementById("loading-text").innerText = t("loading");
        showToast(t("rebootMissing"), 4000);
    }, 90000);
}

//--------- Doom easter egg ---------------
// Picking the cocktail "Doom" (any drink whose name contains "doom") opens doom/index.html -
// Chocolate Doom as WebAssembly with the free Freedoom levels - in an iframe on top of the UI.
// The page ends itself (back button, "Quit Game", idle, error) and tells us by postMessage.
// MQTT and the drink list keep running underneath; removing the iframe frees the game's memory.
// If the backend has no such drink we add a "Doom" button ourselves (?nodoom switches that off).
// kiosk.sh serves the UI over http://127.0.0.1, so no special Chromium flag is needed.
// (Only the file:// fallback of kiosk.sh and a hand-opened Main.html need --allow-file-access-from-files.)

const DOOM_URL = "doom/index.html";
const DOOM_DRINK_ID = "doom";
const DOOM_ADD_VIRTUAL_DRINK = !new URLSearchParams(window.location.search).has("nodoom");
const DOOM_BEAT_TIMEOUT_MS = 30000;      // the page sends a heartbeat every 5 s
const DOOM_MAX_MS = 30 * 60 * 1000;      // nobody plays Doom at the bar for longer than this
const TopicDoomEvent = "Hector9000/event/doom";

var doomOverlay = null;
var doomFrame = null;
var doomStarted = 0;
var doomLastBeat = 0;
var doomWatchdog = null;

function isDoomDrink(name) {
    return /doom/i.test(String(name || ""));
}

function addDoomDrink(json) {
    if (!DOOM_ADD_VIRTUAL_DRINK || !json || !Array.isArray(json.drinks)) return;
    if (json.drinks.some(function (d) { return d && isDoomDrink(d.name); })) return;
    json.drinks.push({name: "Doom", id: DOOM_DRINK_ID, alcohol: false});
}

// Only from the drink grid: not while a modal is open or a drink is being made.
function startDoom() {
    if (doomOverlay || MM_status !== MM_State.CLOSED || DM_status !== DM_State.CLOSED) return false;
    doomOverlay = document.createElement("div");
    doomOverlay.id = "doom-overlay";
    doomFrame = document.createElement("iframe");
    doomFrame.id = "doom-frame";
    doomFrame.setAttribute("title", "Doom");
    doomFrame.setAttribute("allow", "autoplay");
    doomFrame.src = DOOM_URL + "?lang=" + (germanBase() ? "de" : "en");
    doomOverlay.appendChild(doomFrame);
    document.body.appendChild(doomOverlay);
    window.addEventListener("message", onDoomMessage);
    doomStarted = Date.now();
    doomLastBeat = doomStarted;
    doomWatchdog = setInterval(doomWatch, 5000);
    sendActivity();
    return true;
}

function stopDoom(reason, seconds) {
    if (!doomOverlay) return;
    window.removeEventListener("message", onDoomMessage);
    clearInterval(doomWatchdog);
    doomWatchdog = null;
    doomFrame.src = "about:blank";   // stops the engine at once
    doomOverlay.remove();
    doomOverlay = null;
    doomFrame = null;
    let played = (typeof seconds === "number" && seconds >= 0) ? Math.round(seconds) : Math.round((Date.now() - doomStarted) / 1000);
    if (played > 0) {
        publish(TopicDoomEvent, JSON.stringify({seconds: played, reason: String(reason || ""), ts: Date.now() / 1000}));
    }
    publish(TopicLED + "activity", "1");
    lastActivitySent = Date.now();
}

function onDoomMessage(e) {
    // only our own game frame may talk to us
    if (!doomFrame || e.source !== doomFrame.contentWindow) return;
    let msg = e.data;
    if (!msg || msg.source !== "hector-doom") return;
    if (msg.type === "hb") {
        doomLastBeat = Date.now();
    } else if (msg.type === "activity") {
        doomLastBeat = Date.now();
        lastTouch = clock();
        sendActivity();
    } else if (msg.type === "exit") {
        stopDoom(msg.reason, msg.seconds);
    }
}

function doomWatch() {
    let now = Date.now();
    if (now - doomLastBeat > DOOM_BEAT_TIMEOUT_MS) {
        stopDoom("hung");
    } else if (now - doomStarted > DOOM_MAX_MS) {
        stopDoom("max");
    }
}

//--------- Secret fullscreen exit ---------------
// Tap the invisible zone in the top left corner 5 times within 3 seconds.
// A kiosk browser cannot leave fullscreen from JS, so the backend stops it.

const SECRET_TAPS = 5;
const SECRET_WINDOW_MS = 3000;
var secretTaps = [];

function secretExitTap() {
    let now = Date.now();
    secretTaps = secretTaps.filter(function (t) { return now - t < SECRET_WINDOW_MS; });
    secretTaps.push(now);
    if (secretTaps.length < SECRET_TAPS) return;
    secretTaps = [];
    exitFullscreen();
}

function exitFullscreen() {
    // normal (non-kiosk) browser fullscreen
    if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
    }
    if (publish(TopicKioskExit, "true")) {
        showToast(t("leaving"), 3000);
    } else {
        showToast(t("exitOffline"), 3000);
    }
}

//--------- Drink buttons ---------------

// Drink and ingredient names come from the backend database (and thus from
// whoever can edit it), so they must never be inserted into the page as raw HTML.
function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// What is in the drink, as text in the language of the page. "" for buttons that are no drink (wizard,
// joke, Doom) and for an old backend that does not tell.
function ingredientList(ingredients) {
    return Array.isArray(ingredients) ? ingredientLine(ingredients.map(function (i) { return ingredientName(i.name); })) : "";
}

// this drink has the flag of Ukraine on its button (css/congress.css)
const FLAG_DRINK = "Kyjiw Mule";

// the pictures in media/drinks; a drink made on the display, or a new one, gets "other"
const SYMBOLS = ["caipirinha", "gin-and-sin", "gin-buck", "gin-tonic", "horny-bull", "kyjiw-mule", "margarita", "monkey-gland", "raspberry-pi", "raspberry-zero",
    "screwdriver", "shirley-temple", "sunny-tonic", "tequila-sunrise", "tnt", "tschunk", "virgin-mule", "virgin-sunrise", "virgin-tschunk", "vodka-mate"];

function symbolFile(name) {
    let file = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return "media/drinks/" + (SYMBOLS.includes(file) ? file : "other") + ".svg";
}

function generateButton(drink) {
    let list = ingredientList(drink.ingredients);
    return '<div onclick="openDrinkModal(this)" class="button ' + (drink.alcohol ? "alc" : "") + (list || drink.id === FILM_ID ? " listed" : "") + (list && drink.ingredients.length > 4 ? " many" : "") + (drink.name === FLAG_DRINK ? " flag-ua" : "") + (list || drink.id === FILM_ID ? " pictured" : "") +
        (drink.id === JOKE_ID || drink.id === FILM_ID ? " loud" : "") + (drink.id === JOKE_ID ? " sick" : "") + '" d_id="' + escapeHtml(drink.id) +
        '" d_color="' + escapeHtml(drink.color) + '" d_name="' + escapeHtml(drink.name) + '"><div class="name"' +
        (drink.id === WIZARD_ID ? ' data-text="' + drink.id + '">' + textHtml(drink.id)
            : ' data-drink="' + escapeHtml(drink.name) + '">' + escapeHtml(drinkLabel(drink.name))) + "</div>" +
        (list ? '<div class="ingredients" data-ingredients="' + escapeHtml(JSON.stringify(drink.ingredients)) + '">' + escapeHtml(list) + "</div>" : "") +
        (drink.id === FILM_ID ? '<div class="ingredients">Ding! Ding! Ding!</div>' : "") +
        (list || drink.id === FILM_ID ? '<img class="symbol" src="' + (drink.id === FILM_ID ? "media/bell.svg" : symbolFile(drink.name)) + '" alt="">' : "") +
        '<div class="gone-note"><div data-text="emptyBanner">' + textHtml("emptyBanner") + "</div></div>" +   // shown when an ingredient is missing
        "</div>";
}

function generateButtons(drinksjson) {
started = true;
    var json = JSON.parse(drinksjson);
    addDoomDrink(json);
    guestDrinks(json);
    addFilm(json);
    addJokeDrink(json);
    addWizard(json);
    jl = json.drinks.length;
    cont = document.getElementById("content");
    count = 0;
    teiler = parseInt(jl / 6);
    for (i = 0; i < parseInt(jl / 6); i++) {
        count++;
        html = '<div class="buttons" id="id' + (i + 1) + '">';
        html += '<div class="row r1">';
        for (j = 0; j < 3; j++) {
            html += generateButton(json.drinks[6 * i + j]);
        }
        html += '</div><div class="row r2">';
        for (j = 0; j < 3; j++) {
            html += generateButton(json.drinks[6 * i + 3 + j]);
        }
        html += '</div></div>';
        cont.insertAdjacentHTML("beforeend", html);   // keeps an open window alive
        displays.push("id" + (i + 1));
    }
    rest = json.drinks.length % 6;
    ammont = (teiler * 6);
    if (rest > 0) {
        ct = 0;
        html = '<div class="buttons" id="id' + (count + 1) + '"><div class="row r1">';
        if (rest >= 4) {
            for (i = 0; i < 3; i++) {
                html += generateButton(json.drinks[ammont + i]);
            }
            html += '</div><div class="row r2">';
            ct = 3;
        }
        do {
            html += generateButton(json.drinks[ammont + ct]);
            ct++;
        } while (ct < rest);
        html += '</div></div>';
        cont.insertAdjacentHTML("beforeend", html);   // keeps an open window alive
        displays.push("id" + (count + 1));
    }
    showPage(0);
    document.addEventListener('keydown', keydown);
    document.getElementById("loading").className = "inv";
    showMissing();
}

//--------- Empty bottles ---------------

var emptyBottles = {empty: [], drinks: {}};   // codes of the empty bottles, drink id -> what it misses

function emptyArrived(payload) {
    let e = parseObject(payload);
    if (!e || !Array.isArray(e.empty) || !e.drinks || typeof e.drinks !== "object") return;
    emptyBottles = e;
    showMissing();
    if (lastPositions && document.getElementById("mod-bottles").className !== "inv") bottlesArrived(lastPositions);
}

// codes of the locked bottles; nothing from an old backend, it cannot lock
function bottleLocks() {
    return Array.isArray(emptyBottles.locked) ? emptyBottles.locked : [];
}

function missingFor(id) {
    let names = Object.prototype.hasOwnProperty.call(emptyBottles.drinks, id) ? emptyBottles.drinks[id] : [];
    return Array.isArray(names) ? names : [];
}

// a drink that misses an ingredient stays in the menu, with a red banner across it
function showMissing() {
    document.querySelectorAll(".button").forEach(function (b) {
        b.classList.toggle("gone", missingFor(b.getAttribute("d_id")).length > 0);
    });
}

function startup() {
    applyTheme(themeIndex); // fill theme label now that the DOM exists
    applyLedMode(ledIndex);
    applyCalm(calm);
    applyLanguage(lang);
    if (testing) {
        started = true;
        generateButtons(JSON.stringify({drinks: testDrinks}));
        if (testCase === "empty") emptyArrived('{"empty": ["rum"], "drinks": {"7": ["Rum"], "8": ["Rum"]}}');
        glassArrived('{"check": true, "jump": 20, "calibrated": false}');
        factsArrived('{"today": 84, "today_ml": 25200, "total": 512, "favorite": "Kyjiw Mule"}');
    } else {
        setUpMQTT();
    }
}

// Mainmodal
function openModal() {
    if (MM_status === MM_State.CLOSED) {
        let main_modal = document.getElementById("mainModal");
        main_modal.className = "modal open";
        MM_status = MM_State.OPENING;
        setTimeout(function () {
            if (MM_status !== MM_State.OPENING) return;   // the live window was faster
            openModalBack();
            MM_status = MM_State.RUNNING;
        }, 1100);
    }
}

function hidePanels() {
    stopWander();
    stopSilly();
    stopMath();
    if (pump) stopPump();   // nothing may flow without its stop button
    ["mod-drink", "mod-live", "mod-lock", "mod-config", "mod-bottles", "mod-recipes", "mod-own", "mod-sorry", "mod-ice", "mod-silly", "mod-cup", "mod-drunk", "mod-math", "mod-stats", "mod-stock", "mod-update", "mod-scale"].forEach(function (id) {
        document.getElementById(id).className = "inv";
    });
}

function closeModal() {
    if (MM_status === MM_State.RUNNING) {
        let main_modal = document.getElementById("mainModal");
        main_modal.className = "modal trans";
        setTimeout(function () {
            hidePanels();
        }, 300);
        setTimeout(function () {
            main_modal.className = "modal";
            closeModalBack();
            MM_status = MM_State.CLOSED;
        }, 1000);
        MM_status = MM_State.CLOSING;
    }
}

function closeEitherModal() {
    if (wanderTimer !== null || drunkSettles() || mathSettles()) return;   // somebody tried to catch the button and missed it
    if (MM_status === MM_State.RUNNING && !ownUnsaved() && !stockUnsaved()) {
        if (DM_status !== DM_State.CLOSED) {
            closeDrinkModal();
        } else {
            closeConfigModal();
        }
    }
}

// Drinkmodal
function resetDM() {
    document.getElementById("taste").className = "inv";
    document.getElementById("DM_name").innerHTML = "";
    document.getElementById("DM_List").innerHTML = "<div id=\"DM_ing_loader\"><div><div class=\"lds-roller\"><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div></div></div></div>";
    document.getElementById("DM_zubereiten").onclick = function () {
    };
    document.getElementById("mod-drink").setAttribute("d_id", "");
}

function closeDrinkModal() {
    if (MM_status === MM_State.OPENING) {
        // "back" while the window is still opening: closeModal() would ignore it and leave an
        // empty window behind, so close as soon as it is open
        setTimeout(closeDrinkModal, 100);
        return;
    }
    if (DM_status === DM_State.RUNNING || DM_status === DM_State.LOADING) {
        DM_status = DM_State.CLOSING;
        stopWander();
        uiEvent("back", drinkName, secondsSince(drinkOpened));
        publish(TopicLED + "deselect", "1");
        closeModal();
        setTimeout(function () {
            document.getElementById("DM_ing_loader").className = "";
            resetDM();
            DM_status = DM_State.CLOSED;
        }, 1000)
    }
}

var drinkName = "";
var drinkOpened = 0;

function openDrinkModal(drinkinfo) {
    if (MM_status === MM_State.CLOSED && !outOfService && !guestBlocks()) {
        if (isDoomDrink(drinkinfo.getAttribute("d_name"))) {
            startDoom();   // the cocktail "Doom" is not poured - it starts the game
            return;
        }
        if (drinkinfo.getAttribute("d_id") === JOKE_ID) {
            startJoke();
            return;
        }
        if (drinkinfo.getAttribute("d_id") === FILM_ID) {
            startFilm();
            return;
        }
        if (drinkinfo.getAttribute("d_id") === WIZARD_ID) {
            startWizard();
            return;
        }
        let missing = missingFor(drinkinfo.getAttribute("d_id"));
        if (missing.length) {
            showToast((bottleLocks().length ? t("goneNote") + ":" : t("isEmpty")) + " " + missing.map(ingredientName).join(", "), 3000);
            return;
        }
        openModal();
        DM_status = DM_State.OPENING;
        drinkName = drinkinfo.getAttribute("d_name");
        drinkOpened = Date.now();
        uiEvent("open", drinkName);
        setTimeout(function () {
            if (!live) document.getElementById("mod-drink").className = "";
        }, 700);
        let d_name = "<u>" + escapeHtml(drinkTitle(drinkName));
        if (drinkinfo.className.includes("alc")) {
            d_name += "  (alc) ";
        }
        d_name += "</u>";
        document.getElementById("DM_name").innerHTML = d_name;
        document.getElementById("mod-drink").setAttribute("d_id", drinkinfo.getAttribute("d_id"));
        // the strip shows the colour of the drink; a backend without colours gets the id
        let color = drinkinfo.getAttribute("d_color");
        publish(TopicLED + "select", /^#[0-9a-f]{6}$/i.test(color) ? color : drinkinfo.getAttribute("d_id"));
        if (testing) {
            DM_status = DM_State.LOADING;
            setTimeout(showIngredientsAndButton(testDrink(drinkinfo.getAttribute("d_id"))), 800);
        } else {
            DM_status = DM_State.LOADING;
            publish(TopicIngredients, drinkinfo.getAttribute("d_id"));
        }
    }
}

function showIngredientsAndButton(json) {
    let drinkinfo = JSON.parse(json);
    if (DM_status !== DM_State.LOADING || drinkinfo.id != document.getElementById("mod-drink").getAttribute("d_id")) {
        return;
    }
    document.getElementById("DM_ing_loader").className = "inv";
    document.getElementById("DM_zubereiten").onclick = function () {
        if (wanderTimer === null) orderDrink(drinkinfo);
    };
    showTaste(drinkinfo);
    for (let i = 0; i < drinkinfo.ingredients.length; i++) {
        document.getElementById("DM_List").innerHTML += '<div class="DM_ing"><div class="DM_ing_amm">' + escapeHtml(drinkinfo.ingredients[i].ammount) + 'ml</div><div class="DM_ing_name">' + escapeHtml(ingredientName(drinkinfo.ingredients[i].name)) + '</div></div>';
    }
    DM_status = DM_State.RUNNING;
    startWander();
}

// "Order" asks for the ice (js/guest.js), then nonsense (js/silly.js), then for the cup: the ice goes in before the cup stands on the scale.
function orderDrink(drinkinfo) {
    if (DM_status !== DM_State.RUNNING || live || refuseAlcohol(drinkinfo.id)) return;
    askIce(function () {
        if (!refuseAlcohol(drinkinfo.id)) askSilly(function () { askCup(drinkinfo); });
    });
}

// Only "yes" starts the drink. Nobody answers: guestTick() closes the window.
var cupSince = 0;

function askCup(drinkinfo) {
    if (DM_status !== DM_State.RUNNING || live || refuseAlcohol(drinkinfo.id)) return;
    cupSince = clock();
    document.getElementById("cup-yes").onclick = function () {
        if (clock() - cupSince >= GUEST.tapMs) doseDrink(drinkinfo);   // not the second tap of a double tap on "order"
    };
    document.getElementById("mod-drink").className = "inv";
    document.getElementById("mod-cup").className = "";
}

function cupBack() {
    if (clock() - cupSince >= GUEST.tapMs) closeDrinkModal();
}

function doseDrink(drinkinfo) {
    if (DM_status !== DM_State.RUNNING || live || refuseAlcohol(drinkinfo.id)) return;
    if (testing) {
        if (testCase !== "silent") simulateDrink(drinkinfo);
    } else if (!publish(TopicDose, String(drinkinfo.id))) {
        showToast(t("offline"), 3000);   // nothing was ordered: the drink window stays as it is
        return;
    }
    uiEvent("order", drinkName, secondsSince(drinkOpened));
    trackDrink(drinkinfo.id, drinkName, liveItems(drinkinfo.ingredients.map(function (i) {
        return {name: i.name, ml: i.ammount};
    })));
    live.ordered = clock();
    live.queued = machineBusy;
    showLive();
}


// Configmodal
function resetCM() {
    showSettingsPage(0);
    resetReboot();
    resetUpdate();
}

function closeConfigModal() {
    if (updateLocks()) return;
    if (MM_status === MM_State.RUNNING && DM_status === DM_State.CLOSED) {
        closeModal();
        setTimeout(function () {
            resetCM();
        }, 1000)
    }
}

// unlocked: a moderator asked for it in the chat, see js/chatmenu.js. Counts for this one time.
function openConfigModal(unlocked) {
    if (MM_status === MM_State.CLOSED) {
        openModal();
        let free = settingsLock === null || unlocked === true;
        let first = free ? "mod-config" : "mod-lock";
        if (free) document.getElementById("mainModal").classList.add("wide");   // large at once, see js/settings.js
        resetLock();
        if (free) uiEvent("settings");
        setTimeout(function () {
            if (!live) document.getElementById(first).className = "";
        }, 700);
    }
}

//--------- Password for the settings ---------------
// The device passes the SHA-256 of the (lower case) password as ?lock=..., see kiosk.sh. No
// parameter = no password; anything that is not a valid hash never matches, so the menu stays shut.
// This keeps guests at the bar out of the menu. It is not a security boundary: whoever can run
// their own code on the device can talk to the MQTT broker directly.

const settingsLock = new URLSearchParams(window.location.search).get("lock");
const LOCK_ROWS = ["1234567890", "qwertzuiop", "asdfghjkl", "yxcvbnm"];
var lockText = "";
var lockChecking = false;

function lockVisible() {
    return document.getElementById("mod-lock").className !== "inv";
}

function showLockText() {
    document.getElementById("lock-input").innerText = "*".repeat(lockText.length);
}

function resetLock() {
    lockText = "";
    showLockText();
    buildLockKeys();
}

function buildLockKeys() {
    let keys = document.getElementById("lock-keys");
    if (keys.childElementCount) return;
    let addKey = function (row, label, action, cls) {
        let key = document.createElement("div");
        key.className = "CM_button " + (cls || "");
        key.innerText = label;
        key.onclick = action;
        row.appendChild(key);
    };
    LOCK_ROWS.forEach(function (chars, i) {
        let row = document.createElement("div");
        row.className = "lock-row";
        chars.split("").forEach(function (c) {
            addKey(row, c, function () { lockKey(c); });
        });
        if (i === LOCK_ROWS.length - 1) addKey(row, t("del"), function () { lockKey("Backspace"); }, "wide");
        keys.appendChild(row);
    });
    let row = document.createElement("div");
    row.className = "lock-row";
    addKey(row, t("cancel"), closeConfigModal, "wide");
    addKey(row, "OK", checkLock, "wide loud");
    keys.appendChild(row);
}

// a key of the on-screen or of a real keyboard
function lockKey(key) {
    if (key === "Enter") {
        checkLock();
    } else if (key === "Escape") {
        closeConfigModal();
    } else if (key === "Backspace") {
        lockText = lockText.slice(0, -1);
    } else if (key.length === 1 && lockText.length < 32) {
        lockText += key.toLowerCase();
    }
    showLockText();
}

function checkLock() {
    if (lockChecking || !lockVisible()) return;
    lockChecking = true;
    let entered = lockText;
    lockText = "";
    showLockText();
    Promise.resolve().then(function () {
        return crypto.subtle.digest("SHA-256", new TextEncoder().encode(entered));
    }).then(function (buffer) {
        return Array.from(new Uint8Array(buffer)).map(function (b) {
            return b.toString(16).padStart(2, "0");
        }).join("") === settingsLock;
    }).catch(function (e) {
        console.log("password check failed: " + e);   // stays locked
        return false;
    }).then(function (ok) {
        lockChecking = false;
        if (!ok) {
            uiEvent("denied");
            showToast(t("wrongPassword"), 2000);
        } else if (lockVisible() && (MM_status === MM_State.OPENING || MM_status === MM_State.RUNNING)) {
            document.getElementById("mod-lock").className = "inv";
            document.getElementById("mod-config").className = "";
            uiEvent("settings");
        }
    });
}

//--------- Bottles and bell in the settings ---------------

const BOTTLES_RETRY_MS = 5000;
const BELL_PAUSE_MS = 1500;     // the bell is a servo: no hammering
var bottlesTimer = null;
var lastPositions = null;       // the last answer, drawn again when a bottle gets empty or full
var swapPosition = null;        // the position for which another bottle is being chosen
var bellRung = -BELL_PAUSE_MS;

function openBottles() {
    document.getElementById("mod-config").className = "inv";
    document.getElementById("mod-bottles").className = "";
    document.getElementById("mainModal").classList.add("large");
    document.getElementById("bottle-list").innerHTML = "";
    swapPosition = null;
    renderBottleHead();
    bottlesNote("askBottles");
    askBottles();
}

function closeBottles() {
    if (swapPosition !== null) {    // back to the list, nothing is changed
        chooseBottle(null);
        return;
    }
    clearTimeout(bottlesTimer);
    if (pump) stopPump();
    if (MM_status !== MM_State.RUNNING && MM_status !== MM_State.OPENING) return;
    document.getElementById("mod-bottles").className = "inv";
    document.getElementById("mod-config").className = "";
    document.getElementById("mainModal").classList.remove("large");
}

function bottlesNote(key) {
    document.getElementById("bottle-note").innerText = key ? t(key) : "";
    document.getElementById("bottle-note").className = key ? "" : "inv";
}

function askBottles() {
    clearTimeout(bottlesTimer);
    if (document.getElementById("mod-bottles").className === "inv") return;
    if (testing) {
        setTimeout(function () { if (testCase !== "silent") bottlesArrived(testPositions); }, 300);
    } else if (!publish(TopicPositions, "true")) {
        bottlesNote("offline");
    }
    bottlesTimer = setTimeout(function () {   // keep asking until there is an answer
        bottlesNote("noBottles");
        askBottles();
    }, BOTTLES_RETRY_MS);
}

function bottlesArrived(payload) {
    let answer = parseObject(payload);
    if (!answer || !Array.isArray(answer.positions)) return;
    clearTimeout(bottlesTimer);
    lastPositions = payload;
    bottlesNote(null);
    renderBottleHead();
    if (swapPosition !== null) {
        renderChoices(answer);
        return;
    }
    document.getElementById("bottle-list").className = "";
    let change = Array.isArray(answer.choices);     // an old backend cannot change it
    let html = "";
    for (let n = 1; n <= 12; n++) {
        let bottle = answer.positions.find(function (p) { return p && p.position === n; });
        let isEmpty = !!bottle && emptyBottles.empty.includes(bottle.code), isLocked = !!bottle && bottleLocks().includes(bottle.code);
        html += '<div class="bottle' + (bottle ? "" : " none") + (isEmpty || isLocked ? " gone" : "") + '"><div class="bottle-nr">' + n + '</div><div class="bottle-name"' +
            (change ? ' onclick="chooseBottle(' + n + ')"' : "") + ">" + escapeHtml(bottle ? ingredientName(bottle.name) : t("empty")) +
            "</div>" + (isEmpty ? '<div class="bottle-refilled" data-code="' + escapeHtml(bottle.code) + '" onclick="bottleRefilled(this)">' + escapeHtml(t("refilled")) + "</div>"
                : bottle ? '<div class="bottle-refilled is-empty" data-code="' + escapeHtml(bottle.code) + '" onclick="bottleIsEmpty(this)">' + escapeHtml(t("empty")) + "</div>" : "") +
            (bottle && Array.isArray(emptyBottles.locked) ? '<div class="bottle-lock' + (isLocked ? " on" : "") + '" data-code="' + escapeHtml(bottle.code) +
                '" onclick="lockBottle(this)"><i class="fas fa-lock' + (isLocked ? "" : "-open") + '"></i></div>' : "") +
            '<div class="bottle-pump" onpointerdown="tapPump(' + n + ')"></div></div>';
    }
    document.getElementById("bottle-list").innerHTML = html;
    renderPump();
}

// Another bottle on a position: tap its name, then what is there from now on. The machine changes
// its menu at once and answers with the new positions.
function chooseBottle(n) {
    if (n !== null && (pump || live || machineBusy)) {      // the machine would answer only after the drink
        showToast(t("pumpBusy"), 3000);
        return;
    }
    swapPosition = n;
    bottlesArrived(lastPositions);
}

function renderBottleHead() {
    document.getElementById("pump-hint").innerText = swapPosition === null ? t("pumpHint") : t("whichBottle").replace("{n}", swapPosition);
    document.getElementById("bottle-stop").classList.toggle("inv", swapPosition !== null);
}

function renderChoices(answer) {
    let list = document.getElementById("bottle-list");
    let now = answer.positions.find(function (p) { return p && p.position === swapPosition; });
    let choices = answer.choices.filter(function (c) { return c && typeof c.code === "string"; }).sort(function (a, b) {
        return ingredientName(a.name).localeCompare(ingredientName(b.name));
    });
    if (now) choices = [now].concat(choices, {code: "", name: ""});
    list.className = "choices";
    list.innerHTML = choices.map(function (c) {
        return '<div class="bottle-choice' + (c === now ? " now" : "") + '" data-code="' + escapeHtml(c.code) + '" onclick="setBottle(this)">' +
            escapeHtml(c.code ? ingredientName(c.name) : t("empty")) + "</div>";
    }).join("");
}

function setBottle(button) {
    let order = {position: swapPosition, code: button.dataset.code};
    if (button.classList.contains("now")) {
        chooseBottle(null);
    } else if (live || machineBusy) {
        showToast(t("pumpBusy"), 3000);
    } else if (testing) {
        testSetPosition(order);
    } else if (!publish(TopicSetPosition, JSON.stringify(order), false, 1)) {
        showToast(t("offline"), 3000);
    } else {
        swapPosition = null;
        document.getElementById("bottle-list").innerHTML = "";
        bottlesNote("askBottles");
        askBottles();
    }
}

function positionSet(payload) {
    let answer = parseObject(payload);
    if (answer) showToast(t(answer.ok ? "saved" : "notSaved"), 3000);
}

// "the bottle was changed": the machine answers with the new list of empty bottles
function bottleRefilled(button) {
    let code = button.dataset.code;
    if (testing) {
        emptyArrived(JSON.stringify({empty: emptyBottles.empty.filter(function (c) { return c !== code; }), drinks: {}}));
    } else if (!publish(TopicRefilled, code, false, 1)) {
        showToast(t("offline"), 3000);
    }
}

// The lock: no drinks with this bottle until it is tapped again, although there is something in it
function lockBottle(button) {
    let code = button.dataset.code, locked = !bottleLocks().includes(code);
    if (testing) {
        emptyArrived(JSON.stringify(Object.assign({}, emptyBottles, {locked: bottleLocks().filter(function (c) { return c !== code; }).concat(locked ? code : [])})));
    } else if (!publish(TopicBottleLock, JSON.stringify({code: code, locked: locked}), false, 1)) {
        showToast(t("offline"), 3000);
    }
}

// "this bottle is empty": the team sees it before a guest waits for a drink that cannot come
function bottleIsEmpty(button) {
    let code = button.dataset.code;
    if (testing) {
        emptyArrived(JSON.stringify({empty: emptyBottles.empty.concat(code), drinks: emptyBottles.drinks}));
    } else if (!publish(TopicBottleEmpty, code, false, 1)) {
        showToast(t("offline"), 3000);
    }
}

//--------- Maintenance: one outlet by hand ---------------

// The machine opens this valve and pumps until the abort, or until its own time limit.
// pump.state   wait      ordered, no answer yet
//              on        it runs, until pump.end
//              stopping  the abort is repeated until the machine confirms
const PUMP_MS = {answer: 5000, repeat: 500, stopMax: 10000, late: 3000};    // answer: longer than PUMP_LATE_S of the server
var pump = null;

// While one runs, every one of these buttons stops it. On touch, not on release.
function tapPump(valve) {
    if (pump) {
        stopPump();
        return;
    }
    if (live || machineBusy) {
        showToast(t("pumpBusy"), 3000);
        return;
    }
    if (!testing && !publish(TopicPump, String(valve), false, 1)) {
        showToast(t("offline"), 3000);
        return;
    }
    pump = {valve: valve, state: "wait"};
    pump.timer = setTimeout(function () { endPump("pumpBusy"); }, PUMP_MS.answer);   // too old for the machine by now
    if (testing && testCase !== "silent") setTimeout(function () { pumpArrived('{"valve":' + valve + ',"state":"on","s":30}'); }, 200);
    renderPump();
}

function stopPump() {
    if (pump.state !== "stopping") {
        clearInterval(pump.timer);
        pump.state = "stopping";
        let since = performance.now();
        pump.timer = setInterval(function () {
            if (performance.now() - since < PUMP_MS.stopMax) {
                publish(TopicAbort, "1", false, 1);
            } else {
                endPump("notConfirmed");
                if (document.getElementById("mod-bottles").className !== "inv") bottlesNote("unplug");
            }
        }, PUMP_MS.repeat);
    }
    publish(TopicAbort, "1", false, 1);
    if (testing) setTimeout(function () { pumpArrived('{"state":"off","result":"aborted"}'); }, 100);
    renderPump();
}

function pumpArrived(payload) {
    let e = parseObject(payload);
    if (!e) return;
    if (e.state === "on") {
        if (!pump) pump = {valve: e.valve, state: "wait"};   // ordered before this page was loaded
        if (pump.state !== "wait") return;
        clearTimeout(pump.timer);
        pump.valve = e.valve;
        pump.state = "on";
        pump.end = performance.now() + e.s * 1000;
        pump.timer = setInterval(function () {
            if (performance.now() > pump.end + PUMP_MS.late) stopPump();   // the "off" is missing
            renderPump();
        }, 250);
        renderPump();
    } else if (pump) {
        endPump({busy: "pumpBusy", error: "pumpFailed"}[e.result]);
    }
}

function endPump(message) {
    clearInterval(pump.timer);
    pump = null;
    if (message) showToast(t(message), 5000);
    renderPump();
}

function renderPump() {
    document.querySelectorAll(".bottle-pump").forEach(function (e, i) {
        let mine = pump && pump.valve === i + 1;
        e.className = "bottle-pump" + (mine ? " on" : "");
        e.textContent = !mine ? t("pump") : pump.state !== "on" ? "…" :
            t("stopAll") + " " + Math.max(0, Math.ceil((pump.end - performance.now()) / 1000));
    });
}

function stopMaintenance() {
    if (pump) stopPump();
    else stopMachine();
}

// Cleaning and drying have no window of their own: this stops them (and everything else that flows).
function stopMachine() {
    let sent = testing || publish(TopicAbort, "1", false, 1);
    if (sent && !testing) publish(TopicCloseAllValves, "true");   // "open all valves" is no pour, the abort leaves it alone
    showToast(t(sent ? "stopSent" : "offline"), 3000);
}

function ringBell() {
    if (clock() - bellRung < BELL_PAUSE_MS) return;
    if (!testing && !publish(TopicRing, "manual")) {
        showToast(t("offline"), 3000);
        return;
    }
    bellRung = clock();
    uiEvent("bell");
    let but = document.getElementById("bell-but");
    but.classList.add("armed");
    setTimeout(function () { but.classList.remove("armed"); }, BELL_PAUSE_MS);
}


// Modalback
function openModalBack() {
    document.getElementById("modalclose").className = "";
}

function closeModalBack() {
    document.getElementById("modalclose").className = "MC_cls";
}

//--------- Live status while a drink is made ---------------
// The controller tells every step on Hector9000/event/step, the server counts the ml while it pours.
// An old backend sends only doseDrink/return and doseDrink/progress: then there is a bar without
// details. Everything shown comes from "live" (null = no drink), drawn by renderLive().
//
// live.state   wait         ordered, no sign of the machine yet
//              run          the machine works
//              aborting     red button pressed, abort is repeated until the machine confirms
//              unconfirmed  still no confirmation, or no connection: say so, the button can be pressed again
//              silent       nothing heard for a long time
//              done, partial, failed, aborted   it is over (LIVE_OVER)

const LIVE_OVER = ["done", "partial", "failed", "aborted"];
const LIVE_WAITS = ["refill", "glass", "cup"];   // the machine waits for people
// phase "glass": no cup, the last drink is still there, or there is no room for the drink (ice, a half full cup)
const GLASS_TEXT = {none: ["noGlass", "putGlass"], full: ["oldGlass", "swapGlass"], heavy: ["heavyGlass", "lessGlass"]};
const LIVE_MS = {           // an object, so that tests can shorten the times
    answer: 20000,          // no sign of the machine after the order, or while it is unsure whether it still works
    silent: 120000,         // nothing heard in the middle of a drink; the backend itself gives up
                            // 30 s after the last drop, an old one says nothing while it pours
    abortRepeat: 500, abortMax: 10000, abortHonest: 5000,
    doubleTap: 300,         // the red button is where "order" was: the second tap of a double tap is no abort
    settle: 700,            // no closing sooner after a result or the last tap: people hammer on the red button
    done: 20000,            // long enough to scan the donation code, 15 s after the thanks (js/thanks.js)
    partial: 30000, failed: 30000, aborted: 8000, silentClose: 60000   // window closes itself
};
const LIVE_KEY = "hector9000.running";   // survives a reload in the middle of a drink
const LIVE_KEEP_MS = 5 * 60 * 1000;

var live = null;
var dosePlan = null;       // last Hector9000/event/dose: all ingredients with the real amounts
var machineBusy = false;   // between the first step of a drink and its "end"
var dismissed = false;     // the window was closed before that "end"

function liveItems(list) {
    return list.slice(0, 12).map(function (i) {
        return {code: i.code, name: i.name, ml: i.ml, state: "wait", got: null};
    });
}

function liveOver() {
    return LIVE_OVER.includes(live.state);
}

// Shows this drink from now on. A running abort goes on: it stops whatever the machine does.
function trackDrink(id, name, items) {
    stopThanks();   // the text would cover the red button
    document.getElementById("bluescreen").className = "inv";
    if (!live || liveOver()) {
        if (live) stopLiveTimers();
        // ordered: null = not in this window. unsure: we may have missed the "end" of this drink
        live = {state: "wait", ordered: null, queued: false, accepted: false, unsure: false, abortWanted: false, tapped: -Infinity, tapOn: null};
        liveHeard();
    }
    Object.assign(live, {id: String(id), name: name, alcohol: undefined, items: items, phase: "", step: 0, valve: 0, percent: 0, steps: false});
}

function stopLiveTimers() {
    clearTimeout(live.silenceTimer);
    clearTimeout(live.closeTimer);
    clearTimeout(live.thanksTimer);
    clearInterval(live.abortTimer);
}

// a sign of life
function liveHeard() {
    clearTimeout(live.silenceTimer);
    live.silenceTimer = setTimeout(function () {
        clearTimeout(live.closeTimer);
        clearInterval(live.abortTimer);
        live.state = "silent";
        live.closeTimer = setTimeout(closeLive, LIVE_MS.silentClose);
        renderLive();
    }, live.accepted && !live.unsure ? LIVE_MS.silent : LIVE_MS.answer);
}

function liveRuns() {
    live.accepted = true;
    live.queued = false;
    if (live.state === "wait" || live.state === "silent") {
        clearTimeout(live.closeTimer);
        live.state = "run";
    }
    liveHeard();
}

// Puts the live window on the screen, whatever is open there.
function showLive() {
    if (!live) return;
    stopSaver();
    if (MM_status === MM_State.CLOSING || DM_status === DM_State.CLOSING) {
        setTimeout(showLive, 100);
        return;
    }
    stopDoom("drink");   // the game would cover the red button
    stopJoke();
    dropFilm();
    if (live.ordered === null && (DM_status === DM_State.LOADING || DM_status === DM_State.RUNNING)) {
        uiEvent("back", drinkName, secondsSince(drinkOpened));   // somebody was looking at another drink
    }
    hidePanels();
    document.getElementById("mod-live").className = "";
    document.getElementById("loading").className = "inv";   // after a reload the drink list comes late
    document.getElementById("mainModal").className = "modal open large";
    MM_status = MM_State.RUNNING;
    DM_status = DM_State.DOSING;
    openModalBack();
    renderLive();
}

function finishLive(state) {
    stopLiveTimers();
    live.state = state;
    live.overSince = clock();
    if (state === "done" || state === "partial") live.percent = 100;
    countForWander();
    live.closeTimer = setTimeout(closeLive, live.blue ? 5000 : LIVE_MS[state]);
    planThanks(live.bell ? THANKS.strikeMs : THANKS.silentMs);
    renderLive();
}

function closeLive() {
    if (!live) return;
    if (MM_status !== MM_State.RUNNING) {
        live.closeTimer = setTimeout(closeLive, 100);
        return;
    }
    stopLiveTimers();
    dismissed = machineBusy;
    if (live.state !== "done" && live.state !== "partial") {
        publish(TopicLED + "deselect", "1");   // otherwise keep the finish animation running
    }
    if (deservesThanks() && !live.thanked) showThanks();   // closed before it came
    let blue = live.blue;
    live = null;
    askGuest();   // the next guest
    if (!thanksOverlay) resetTheme();   // otherwise after the thanks: stopThanks()
    if (blue) {
        // Reveal the welcome screen directly, without animating the result window behind it.
        hidePanels();
        document.getElementById("mainModal").className = "modal";
        closeModalBack();
        resetDM();
        MM_status = MM_State.CLOSED;
        DM_status = DM_State.CLOSED;
        document.getElementById("bluescreen").className = "inv";
        if (!started) document.getElementById("loading").className = "";
        return;
    }
    closeModal();
    DM_status = DM_State.CLOSING;
    setTimeout(function () {
        resetDM();
        DM_status = DM_State.CLOSED;
        if (!started) document.getElementById("loading").className = "";
    }, 1000);
}

function touchLive(e) {
    if (!live) return;
    live.calmTap = clock() - live.tapped >= LIVE_MS.settle;
    live.tapped = clock();
    live.tapOn = e.target;
}

// A tap anywhere closes a result, without a result only the button does. What counts is where and
// when the finger went down: the window may have changed under it since then.
function tapLive(button) {
    if (!live || !live.calmTap) return;
    if (button ? !liveOver() && button.contains(live.tapOn) : liveOver() && live.tapped - live.overSince >= LIVE_MS.settle) closeLive();
}

// The machine waits. A bottle ran empty: "go" = changed, "skip" = without the rest of it. No empty glass: "go" = anyway.
// The weight has jumped: "go" = the cup stands right.
function resumeDrink(answer) {
    if (!live || live.state !== "run" || !LIVE_WAITS.includes(live.phase) || live.answered) return;
    if (testing) {
        simulateResume(answer);
    } else if (!publish(TopicResume, answer, false, 1)) {
        showToast(t("offline"), 3000);
        return;
    }
    live.answered = true;
    renderLive();
}

//--------- Abort ---------------

function abortDrink() {
    if (!live || liveOver() || live.state === "aborting") return;
    if (live.ordered !== null && clock() - live.ordered < LIVE_MS.doubleTap) return;
    if (!live.abortWanted) uiEvent("abort", live.name, live.ordered === null ? undefined : (clock() - live.ordered) / 1000);
    live.abortWanted = true;
    liveHeard();
    repeatAbort();
}

// Sends the abort until the machine confirms it. The time runs from the first one that got out.
function repeatAbort() {
    let since = null;
    let send = function () {
        let age = since === null ? 0 : clock() - since;
        if (age >= LIVE_MS.abortMax) clearInterval(live.abortTimer);
        let sent = age < LIVE_MS.abortMax && sendAbort();
        if (sent && since === null) since = clock();
        let state = sent && age < LIVE_MS.abortHonest ? "aborting" : "unconfirmed";
        if (live.state === state) return;
        live.state = state;
        renderLive();
    };
    clearTimeout(live.closeTimer);
    clearInterval(live.abortTimer);
    live.abortTimer = setInterval(send, LIVE_MS.abortRepeat);
    send();
}

function sendAbort() {
    if (testing) {
        if (testCase !== "silent") simulateAbort();
        return true;
    }
    return publish(TopicAbort, "1", false, 1);
}

//--------- What the machine tells ---------------

// all ingredients of a drink, sent just before it starts
function planArrived(payload) {
    let plan = parseObject(payload);
    if (!plan || !Array.isArray(plan.ingredients)) return;
    dosePlan = plan;
    if (live && !liveOver() && live.id === String(plan.drink_id) && !live.step && plan.ingredients.length) {
        live.items = liveItems(plan.ingredients);
        liveRuns();
        renderLive();
    }
}

function stepArrived(payload) {
    let e = parseObject(payload);
    if (!e || !["arm_out", "pour", "glass", "poured", "refill", "cup", "arm_in", "aborted", "end"].includes(e.phase)) return;
    let starts = e.phase === "arm_out", id = e.drink_id === undefined && live ? live.id : String(e.drink_id);
    machineBusy = e.phase !== "end";
    dismissed = dismissed && machineBusy;
    if (e.phase === "end") {
        saveSetting(LIVE_KEY, "");
    } else if (starts || e.phase === "pour") {
        saveSetting(LIVE_KEY, JSON.stringify({at: Date.now(), step: e, plan: dosePlan}));
    }

    if (live && live.queued && !starts) {   // still the drink before ours
        if (e.phase === "end") live.queued = false;
        liveHeard();
        return;
    }
    let tail = ["arm_in", "aborted", "end"].includes(e.phase);
    if (tail && (!live || liveOver())) {
        // the rest of a drink whose window is closed or shows the result already
        if (e.phase !== "arm_in" || live || dismissed) return;
    }
    if (!live || liveOver() || live.id !== id || (starts && live.step)) {
        if (!live && e.result === "aborted") return;
        trackDrink(id, String(e.drink || ""), plannedItems(e));   // reloaded page, or ordered somewhere else
        if (MM_status !== MM_State.RUNNING || document.getElementById("mod-live").className === "inv") showLive();
    }
    dismissed = false;
    if (e.phase !== live.phase || (e.phase === "glass" && e.glass !== live.glass)) live.answered = false;   // it is repeated while the machine waits
    live.unsure = false;
    live.steps = true;
    live.phase = e.phase;
    live.glass = e.glass;   // a key of GLASS_TEXT
    live.waited = live.waited || e.phase === "glass";
    liveRuns();

    let count = Math.max(1, live.items.length), item = live.items[e.step - 1];
    if (e.phase === "pour" && item) {
        live.step = e.step;
        live.valve = e.valve;
        item.had = e.had || 0;   // from the bottle that ran empty, or before the cup was moved
        Object.assign(item, {code: e.code, name: e.name, ml: item.had + e.ml, state: "run", got: item.had});
        live.items.slice(0, e.step - 1).forEach(function (i) { if (i.state === "run") i.state = "done"; });   // the cup was moved with its last drops
    } else if (["refill", "cup"].includes(e.phase) && item) {
        live.step = e.step;
        live.valve = e.valve;
        Object.assign(item, {code: e.code, name: e.name, ml: e.ml, state: "run", got: e.had || 0});
    } else if (e.phase === "poured" && item) {
        live.step = e.step;
        item.code = e.code || item.code;
        item.name = e.name;
        item.state = e.result === "ok" ? "done" : e.result === "aborted" ? "stopped" : e.result === "jump" ? "run" : "failed";
        item.got = typeof e.poured_ml === "number" ? (e.had || 0) + Math.max(0, Math.round(e.poured_ml)) : null;
        if (!["timeout", "jump"].includes(e.result)) livePercent(4 + 92 * e.step / count);
    } else if (starts) {
        livePercent(3);
    } else if (e.phase === "arm_in") {
        livePercent(97);
    } else if (e.phase === "aborted") {
        finishLive("aborted");
    } else if (e.phase === "end") {
        let short = live.items.some(function (i) { return i.state === "failed"; });
        // Only a confirmed, successful end counts. Duplicate end messages were dropped above.
        if (e.status === "ok" && !short && !live.abortWanted) live.blue = countForBlueScreen();
        finishLive(e.status === "ok" ? "done" : LIVE_OVER.includes(e.status) ? e.status : short ? "partial" : "done");
    }
    renderLive();
}

// rows for a drink that was not ordered in this window: from its plan if that fits, else empty ones
function plannedItems(e) {
    let count = Math.max(1, Math.min(12, parseInt(e.steps) || 1)), at = (e.step || 1) - 1;
    let fits = dosePlan && String(dosePlan.drink_id) === String(e.drink_id) && dosePlan.ingredients.length === count &&
        (!e.code || (dosePlan.ingredients[at] || {}).code === e.code);
    let items = liveItems(fits ? dosePlan.ingredients : Array(count).fill({}));
    items.slice(0, e.step ? at : 0).forEach(function (i) { i.state = "unknown"; });
    return items;
}

// ml so far of the ingredient that is just being poured. Only a drink sends this, so whatever we
// know about it: something flows, and there must be a red button.
function pourArrived(payload) {
    let e = parseObject(payload);
    if (!e || typeof e.ml !== "number") return;
    if (live && live.queued) {   // still the drink before ours
        liveHeard();
        return;
    }
    if (live && liveOver() && clock() - live.overSince < LIVE_MS.settle) return;   // the last drops
    if (!live || liveOver()) missedStep(e.valve);
    liveRuns();
    let item = live.items[live.step - 1];
    if (item && item.state === "run" && live.valve === e.valve) {
        item.got = (item.had || 0) + Math.max(0, Math.round(e.ml));
        livePercent(4 + 92 * (live.step - 1 + Math.min(1, item.got / (item.ml || 1))) / live.items.length);
    }
    renderLive();
}

// Something is poured, but there is no window for it (page reloaded): show what is known of the drink.
function missedStep(valve) {
    let saved = parseObject(readSetting(LIVE_KEY)), step = {};
    if (saved && saved.step && Date.now() - saved.at < LIVE_KEEP_MS) {
        step = saved.step;
        dosePlan = dosePlan || saved.plan;
    }
    if (step.phase === "pour" && step.valve === valve) {
        stepArrived(JSON.stringify(step));
    } else {   // the steps since then are lost: no claims about single ingredients
        trackDrink(step.drink_id, String(step.drink || ""), plannedItems(step));
        live.items.forEach(function (i) { i.state = "unknown"; });
        live.steps = true;
        machineBusy = true;
        dismissed = false;
        showLive();
    }
    live.unsure = true;
}

// doseDrink/return: the controller starts with our order
function orderAccepted(id) {
    if (!live || live.accepted || live.id !== id) return;
    liveRuns();
    renderLive();
}

// doseDrink/progress: percent or "end". Only an old backend needs it, event/step knows more.
function progressArrived(payload) {
    if (!live || live.steps || live.queued || liveOver()) return;
    let percent = parseFloat(payload), ended = payload === "end" || percent >= 100;
    if (ended && !live.accepted) return;   // the drink before ours: an old backend sends "end" twice
    liveRuns();
    if (ended) {
        live.items.forEach(function (i) { i.state = "unknown"; });
        finishLive("done");
    } else if (percent > 0) {
        live.items.forEach(function (i) { i.state = "unknown"; });
        livePercent(percent);
    }
    renderLive();
}

function livePercent(percent) {
    live.percent = Math.max(live.percent, Math.min(100, percent));   // never backwards
}

//--------- Live window ---------------

// icon, text, amount behind the text, hint below it
function liveView() {
    let item = live.items[live.step - 1];
    let missing = live.items.filter(function (i) { return i.state === "failed"; }).map(function (i) { return ingredientName(i.name); });
    let missingText = missing.length ? t("itsMissing") + ": " + missing.slice(0, 3).join(", ") + (missing.length > 3 ? " …" : "") : "";
    switch (live.state) {
        case "wait": return ["fa-cog fa-spin", t("waiting"), "", ""];
        case "aborting": return ["fa-cog fa-spin", t("aborting"), "", ""];
        case "unconfirmed": return ["fa-exclamation-triangle", t(connected() ? "notConfirmed" : "offline"), "", t("unplug")];
        case "silent": return ["fa-exclamation-triangle", t(live.accepted ? "silent" : "noAnswer"), "", t(live.accepted ? "unplug" : "startsLate")];
        case "aborted": return ["fa-hand-paper", t("aborted"), "", live.step || !live.waited ? t("takeGlass") : ""];
        case "done": return ["fa-check", t("done"), "", t(live.abortWanted ? "abortLate" : "cheers")];
        case "partial": return ["fa-exclamation-triangle", t("partial"), "", missingText];
        case "failed": return ["fa-exclamation-triangle", t("failed"), "", missingText];
    }
    let hint = connected() ? "" : t("offline");
    if (live.phase === "arm_out") return ["fa-cog fa-spin", t("armOut"), "", hint];
    if (live.phase === "glass") {
        return live.answered ? ["fa-cog fa-spin", t("goingOn"), "", hint]
            : ["fa-glass-martini-alt", t((GLASS_TEXT[live.glass] || GLASS_TEXT.none)[0]), "", hint || t((GLASS_TEXT[live.glass] || GLASS_TEXT.none)[1])];
    }
    if (live.phase === "arm_in") return ["fa-cog fa-spin", t("armIn"), "", hint];
    if (live.phase === "refill" && item) {
        return live.answered ? ["fa-cog fa-spin", t("goingOn"), "", hint]
            : ["fa-wine-bottle", t("bottleEmpty") + ": " + ingredientName(item.name), "", hint || t("changeBottle")];
    }
    if (live.phase === "cup") return ["fa-cog fa-spin", t("goingOn"), "", hint];   // before the answer: #live-cup
    if (!item) return ["fa-cog fa-spin", t("mixing"), "", hint];
    return ["fa-tint", ingredientName(item.name) + ": ", (item.got || 0) + " " + t("of") + " " + item.ml + " ml", hint];
}

// ml of this ingredient in the glass, null if we cannot know (its steps were missed)
function pouredMl(item, i) {
    if (item.got !== null) return item.got;
    if (item.state === "done") return item.ml || 0;
    if (item.state !== "unknown") return 0;
    return i < live.step - 1 || live.state === "done" ? item.ml || null : live.step ? 0 : null;
}

// Suggested donation in cents: a fixed price, whatever is in the drink. It counts up from "start" with the
// progress and gets there when the drink is ready.
const DONATE = {start: 100, alcohol: 400, free: 200, step: 10};

// Is there alcohol in the drink of the live window? The same mark as for the lock of alcohol, undefined
// if nobody knows (page reloaded and no drink list yet).
function liveAlcohol() {
    if (live.alcohol === undefined) {
        live.alcohol = drinkAlcohol(live.id);
        if (live.alcohol === undefined && dosePlan && String(dosePlan.drink_id) === live.id) live.alcohol = dosePlan.alcohol;
    }
    return live.alcohol;
}

// nothing came out of any valve
function glassEmpty() {
    return live.items.every(function (item, i) { return pouredMl(item, i) === 0; });
}

function costText() {
    let alcohol = liveAlcohol();
    if (alcohol === undefined) return "";
    if (liveOver() && glassEmpty()) return "";   // nothing to suggest
    let more = ((alcohol ? DONATE.alcohol : DONATE.free) - DONATE.start) * live.percent / 100;
    let euro = ((DONATE.start + Math.floor(more / DONATE.step) * DONATE.step) / 100).toFixed(2);
    return ["en", "hi"].includes(baseLang) ? "€" + euro : euro.replace(".", ",") + " €";
}

const LIVE_ICONS = {wait: "far fa-circle", run: "fas fa-tint", done: "fas fa-check", failed: "fas fa-times", stopped: "fas fa-minus", unknown: ""};

function liveRow(item, i) {
    let amount = item.ml ? item.ml + " ml" : "", part = item.got + " / " + item.ml + " ml";
    if (item.state === "run" || item.state === "stopped") amount = item.got === null ? amount : part;
    if (item.state === "done" && item.got !== null) amount = item.got + " ml";
    if (item.state === "failed") amount = item.got ? part : t("missing");
    return '<div class="live-ing ' + item.state + '">' + (bootMark(item.state) || '<i class="' + LIVE_ICONS[item.state] + '"></i>') + '<div class="live-ing-name">' +
        escapeHtml(item.name ? ingredientName(item.name) : t("nextOne") + " " + (i + 1)) + '</div><div class="live-ing-ml">' + escapeHtml(amount) + "</div></div>";
}

function renderLive() {
    if (!live) return;
    let view = liveView(), over = liveOver(), again = live.state === "unconfirmed" || live.state === "silent";
    let set = function (id, text) { document.getElementById(id).innerText = text; };
    document.getElementById("mod-live").dataset.state = live.state;
    set("live-name", drinkTitle(live.name));
    let cost = costText();
    set("live-cost-label", cost && t("cost"));
    set("live-cost-sum", cost);
    set("live-percent", Math.round(live.percent) + " %");
    document.getElementById("live-fill").style.transform = "scaleX(" + live.percent / 100 + ")";
    let icon = "fas " + view[0], i = document.getElementById("live-icon");
    if (i.className !== icon) i.className = icon;   // setting it again would restart the spinning
    set("live-text", view[1]);
    set("live-ml", view[2]);
    let rite = riteHint(view[3]);
    if (rite) document.getElementById("live-hint").innerHTML = rite; else set("live-hint", view[3]);
    let list = document.getElementById("live-list");
    list.className = live.items.length > 6 ? "many" : live.items.length < 5 ? "few" : "";
    list.innerHTML = live.items.map(liveRow).join("");
    renderGlass();
    // no begging while something is wrong
    document.getElementById("live-donate").className = ["wait", "run", "done", "partial"].includes(live.state) && !LIVE_WAITS.includes(live.phase) ? "" : "inv";
    document.getElementById("live-refill").className = live.state === "run" && live.phase === "refill" && !live.answered ? "" : "inv";
    document.getElementById("live-glass").className = live.state === "run" && live.phase === "glass" && !live.answered ? "" : "inv";
    document.getElementById("live-glass").dataset.glass = live.glass;   // without a glass nobody can start it
    let ask = live.state === "run" && live.phase === "cup" && !live.answered, box = document.getElementById("live-cup");
    let fresh = ask && box.className === "inv";
    box.className = ask ? "" : "inv";
    document.getElementById("mod-live").classList.toggle("ask", ask);
    if (fresh || (ask && box.dataset.lang !== lang)) fitCupText();
    document.getElementById("live-abort").className = over ? "inv" : live.state === "aborting" ? "pressed" : "";
    set("live-abort-text", t(live.state === "aborting" ? "aborting" : live.state === "unconfirmed" ? "abortAgain" : "abort"));
    document.getElementById("live-close").className = over ? "CM_button" : "inv";
    document.getElementById("live-dismiss").className = again ? "CM_button" : "inv";   // never where the red button is
    document.getElementById("live-percent").className = again ? "inv" : "";
}

// "Is the cup in the right place?" as big as the window allows, without breaking a word
function fitCupText() {
    let box = document.getElementById("live-cup"), text = document.getElementById("live-cup-text");
    let room = document.getElementById("live-cup-ask"), small = 10, big = window.innerHeight;
    box.dataset.lang = lang;
    while (big - small > 1) {
        let size = Math.floor((small + big) / 2);
        text.style.fontSize = size + "px";
        if (text.scrollWidth <= text.clientWidth && room.scrollHeight <= room.clientHeight) small = size; else big = size;
    }
    text.style.fontSize = small + "px";
}

//--------- Simulated drink for ?testing ---------------

var simulateAbort = function () {};
var simulateTick = 200;
var simulateResume = function () {};

function simulateDrink(drink) {
    let todo = [], pouring = null;
    let step = function (phase, more) {
        todo.push(function () {
            pouring = phase === "pour" ? more : null;
            stepArrived(JSON.stringify(Object.assign({phase: phase, drink_id: drink.id, drink: drink.name, step: 0,
                steps: drink.ingredients.length}, more)));
            if (phase === "end" && more.status !== "aborted") bellArrived();
        });
    };
    step("arm_out");
    if (["glass", "full", "heavy"].includes(testCase)) {
        step("glass", {glass: testCase === "glass" ? "none" : testCase});
        todo.push(function () {
            let later = todo;
            todo = [];
            simulateResume = function () { todo = later; };
        });
        step("arm_out");
    }
    drink.ingredients.forEach(function (ing, i) {
        let at = {step: i + 1, code: ing.code, name: ing.name, valve: i + 1, ml: ing.ammount};
        let empty = testCase === "fail" && i === 1;
        step("pour", at);
        [1, 2, 3, 4, 5].forEach(function (part) {
            todo.push(function () {
                pourArrived(JSON.stringify({valve: i + 1, ml: empty ? 0 : Math.round(ing.ammount * part / 5), target: ing.ammount}));
            });
        });
        step("poured", Object.assign({}, at, {poured_ml: empty ? 0 : ing.ammount, result: empty ? "timeout" : "ok"}));
        if (["refill", "cup"].includes(testCase) && i === 1) {   // half of it comes, the rest from the new bottle or after "go"
            let half = Math.round(ing.ammount / 2), rest = Object.assign({}, at, {ml: ing.ammount - half, had: half});
            todo.splice(-1);
            step("poured", Object.assign({}, at, {poured_ml: half, result: testCase === "cup" ? "jump" : "timeout"}));
            step(testCase, Object.assign({}, at, {had: half}));
            todo.push(function () {
                let later = todo;
                todo = [];
                simulateResume = function (answer) {
                    todo = later;
                    if (answer === "skip") return;
                    todo.unshift(function () { stepArrived(JSON.stringify(Object.assign({phase: "pour", drink_id: drink.id, drink: drink.name, steps: drink.ingredients.length}, rest))); },
                        function () { pourArrived(JSON.stringify({valve: i + 1, ml: 10, target: rest.ml})); },
                        function () { stepArrived(JSON.stringify(Object.assign({phase: "poured", drink_id: drink.id, drink: drink.name, steps: drink.ingredients.length, poured_ml: rest.ml, result: "ok"}, rest))); });
                };
            });
        }
    });
    step("arm_in");
    step("end", {status: testCase === "fail" ? "partial" : "ok"});
    simulateAbort = function () {
        simulateAbort = function () {};
        todo = [];
        if (pouring) step("poured", Object.assign({}, pouring, {poured_ml: 5, result: "aborted"}));
        step("aborted");
        step("arm_in");
        step("end", {status: "aborted"});
    };
    let timer = setInterval(function () {
        if (todo.length) {
            todo.shift()();
        } else if (live && LIVE_WAITS.includes(live.phase) && !liveOver()) {
            return;   // waits for an answer
        } else {
            clearInterval(timer);
        }
    }, simulateTick);
}

//Keyevents

function keydown(e) {
    if (doomOverlay || jokeOverlay || (live && live.blue)) return;   // arrow keys belong to the game
    if (lockVisible()) {       // typing a password, not turning pages
        lockKey(e.key);
        return;
    }
    if (ownTyping && ownVisible()) {    // the name of a new drink
        ownKey(e.key);
        return;
    }
    if (e.code === "ArrowRight" || e.code === "KeyD") {
        right();
    } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        left();
    }
}

// Moves the drink pages and tells at the bottom which one is shown. With a single page there is nothing to
// turn: no arrows, no page number.
function showPage(number) {
    displaystate = number;
    displays.forEach(function (id, i) {
        document.getElementById(id).style.right = ((number - i) * 100 + 12) + "%";   // 12: .buttons in congress.css
    });
    document.body.classList.toggle("one-page", displays.length < 2);
    document.getElementById("page-dots").innerHTML = displays.map(function (id, i) {
        return i === number ? '<i class="now"></i>' : "<i></i>";
    }).join("");
    document.getElementById("page-number").innerText = (number + 1) + " / " + displays.length;
}

// after the last page comes the first one again
function turnPage(step) {
    if (MM_status === MM_State.RUNNING) {
        closeEitherModal();
    } else if (MM_status === MM_State.CLOSED && !guestBlocks() && !wizard && displays.length > 1) {
        uiEvent("page");
        showPage((displaystate + step + displays.length) % displays.length);
    }
}

function right() {
    turnPage(1);
}

function left() {
    turnPage(-1);
}

//MQTT

// JSON object from the broker, null for anything else
function parseObject(payload) {
    try {
        let data = JSON.parse(payload);
        return data && typeof data === "object" ? data : null;
    } catch (e) {
        return null;
    }
}

function connected() {
    return testing || !!(mqtt && mqtt.isConnected());
}

var drinksArrived = null;      // the last drink list, as it came

// The first list, and every other one that is different: a drink was made, changed or deleted.
function DrinkSubscriber(payload) {
    let answer = parseObject(payload);
    if (!answer || !Array.isArray(answer.drinks) || payload === drinksArrived) return;
    drinksArrived = payload;
    if (started) {
        guestRedraw(payload);
    } else {
        generateButtons(payload);
    }
}

// Returns true if the message was handed to the broker connection.
// retained: the broker keeps the last value for clients that connect later.
// qos 1: the broker confirms it (abort).
function publish(topic, payload, retained, qos) {
    console.log("publish-t: " + topic);
    console.log("publish-m: " + payload);
    if (testing || !mqtt) {
        console.log("publish skipped: not connected");
        return false;
    }
    try {
        let message = new Paho.MQTT.Message(payload);
        message.destinationName = topic;
        if (retained) {
            message.retained = true;
        }
        if (qos) {
            message.qos = qos;
        }
        mqtt.send(message);
        return true;
    } catch (e) {
        console.log("publish failed: " + e);
        return false;
    }
}

function SystemReturnSubscriber(topic, payload) {
    if (topic === TopicReboot + "/return") {
        if (payload === "ok") {
            showRebooting();
        } else {
            showToast(t("rebootFailed"), 3000);
        }
    } else if (topic === TopicKioskExit + "/return" && payload !== "ok") {
        showToast(t("exitFailed"), 3000);
    }
}

// Paho drops the connection when this throws, so one broken message must not get out of here.
function messageArrived(msg) {
    try {
        if (msg.retained && msg.destinationName === TopicOpenSettings) return;     // not again with every start
        handleMessage(msg.destinationName, msg.payloadString);
    } catch (e) {
        console.log("message not handled: " + e);
    }
}

function handleMessage(topic, payload) {
    if (topic === TopicPour) {   // twice a second, not worth a log line
        pourArrived(payload);
        return;
    }
    if (topic === TopicBell) {
        bellArrived();
        return;
    }
    if (topic === TopicStats + "/return") {   // every few seconds while the window is open or the display is locked
        statsArrived(payload);
        closedStatsArrived(payload);
        return;
    }
    if (topic === TopicStock + "/return") {   // long
        stockArrived(payload);
        return;
    }
    if (topic === TopicTalks) {   // every minute, and long
        talksArrived(payload);
        return;
    }
    if (topic === TopicPause) {   // every few seconds while an update waits
        pauseAsked();
        return;
    }
    publish("logging", topic + " - " + payload);
    console.log("topic: " + topic);
    console.log("payload: " + payload);
    if (topic === TopicDrinkList + "/return") {
        DrinkSubscriber(payload);
        recipesArrived(payload);
    } else if (topic === TopicAlcohol + "/return") {
        amountSaved(payload);
    } else if (topic === TopicOwnDrinks + "/return") {
        ownArrived(payload);
    } else if (topic === TopicOwnSave + "/return") {
        ownSaved("save", payload);
    } else if (topic === TopicStockSave + "/return") {
        stockSaved(payload);
    } else if (topic === TopicOwnDelete + "/return") {
        ownSaved("delete", payload);
    } else if (topic === TopicIngredients + "/return") {
        showIngredientsAndButton(payload);
    } else if (topic === TopicStep) {
        stepArrived(payload);
    } else if (topic === TopicPlan) {
        planArrived(payload);
    } else if (topic === TopicDose + "/return") {
        orderAccepted(payload);
    } else if (topic === TopicDose + "/progress") {
        progressArrived(payload);
    } else if (topic === TopicBottles) {
        emptyArrived(payload);
    } else if (topic === TopicGlass) {
        glassArrived(payload);
    } else if (topic === TopicRaw + "/return") {
        rawArrived(payload);
    } else if (topic === TopicWeight + "/return") {
        weightArrived(payload);
    } else if (topic === TopicScale + "/return") {
        scaleArrived(payload);
    } else if (topic === TopicService) {
        serviceArrived(payload);
    } else if (topic === TopicController) {
        controllerArrived(payload);
    } else if (topic === TopicChatText) {
        chatTextArrived(payload);
    } else if (topic === TopicNotice) {
        noticeArrived(payload);
    } else if (topic === TopicOpenSettings) {
        settingsAsked();
    } else if (topic === TopicNoAlcohol) {
        noAlcoholAsked(payload);
    } else if (topic === TopicFlags) {
        flagsAsked(payload);
    } else if (topic === TopicLED + "ambient" || topic === TopicLED + "theme") {
        ledTold(topic, payload);
    } else if (topic === TopicFacts) {
        factsArrived(payload);
    } else if (topic === TopicPositions + "/return") {
        bottlesArrived(payload);
    } else if (topic === TopicSetPosition + "/return") {
        positionSet(payload);
    } else if (topic === TopicPump + "/return") {
        pumpArrived(payload);
    } else if (topic === TopicUpdate + "/return") {
        updateAnswered(payload);
    } else if (topic === TopicUpdate + "/state") {
        updateArrived(payload);
    } else if (topic === TopicReboot + "/return" || topic === TopicKioskExit + "/return") {
        SystemReturnSubscriber(topic, payload);
    }
}

function onConnect() {
    mqtt.subscribe(TopicDrinkList + "/return");
    mqtt.subscribe(TopicIngredients + "/return");
    mqtt.subscribe(TopicDose + "/progress");
    mqtt.subscribe(TopicDose + "/return");
    mqtt.subscribe(TopicReboot + "/return");
    mqtt.subscribe(TopicKioskExit + "/return");
    mqtt.subscribe(TopicUpdate + "/return");
    mqtt.subscribe(TopicUpdate + "/state", {qos: 1});
    mqtt.subscribe(TopicPause);
    mqtt.subscribe(TopicStep, {qos: 1});
    mqtt.subscribe(TopicPlan, {qos: 1});
    mqtt.subscribe(TopicPour);
    mqtt.subscribe(TopicBell);
    mqtt.subscribe(TopicPositions + "/return");
    mqtt.subscribe(TopicSetPosition + "/return", {qos: 1});
    mqtt.subscribe(TopicBottles, {qos: 1});
    mqtt.subscribe(TopicGlass, {qos: 1});
    mqtt.subscribe(TopicScale + "/return", {qos: 1});
    mqtt.subscribe(TopicWeight + "/return");
    mqtt.subscribe(TopicRaw + "/return");
    mqtt.subscribe(TopicService, {qos: 1});
    mqtt.subscribe(TopicController, {qos: 1});
    mqtt.subscribe(TopicFacts);
    mqtt.subscribe(TopicTalks);
    mqtt.subscribe(TopicChatText);
    mqtt.subscribe(TopicNoAlcohol, {qos: 1});
    mqtt.subscribe(TopicFlags, {qos: 1});
    mqtt.subscribe(TopicOpenSettings);
    mqtt.subscribe(TopicNotice, {qos: 1});
    mqtt.subscribe(TopicLED + "ambient");
    mqtt.subscribe(TopicLED + "theme");
    mqtt.subscribe(TopicStats + "/return");
    mqtt.subscribe(TopicStock + "/return");
    mqtt.subscribe(TopicStockSave + "/return");
    mqtt.subscribe(TopicAlcohol + "/return", {qos: 1});
    mqtt.subscribe(TopicOwnDrinks + "/return");
    mqtt.subscribe(TopicOwnSave + "/return", {qos: 1});
    mqtt.subscribe(TopicOwnDelete + "/return", {qos: 1});
    mqtt.subscribe(TopicPump + "/return", {qos: 1});
    machineBusy = false;   // unknown: an "end" may have been lost while we were away
    if (live && !liveOver()) {
        live.unsure = live.steps;              // an old backend says nothing while it pours
        if (live.abortWanted) repeatAbort();   // nobody knows whether it got through
        if (live.state !== "silent") liveHeard();
    }
    renderLive();
    if (!startSent) {
        startSent = true;
        uiEvent("start");
    }
    publishLedState();
    publishatstart();
}

function publishatstart(){
if(!started){
    publish(TopicDrinkList, "true");
    setTimeout(function e(){ publishatstart();},5000);
}	
}

function connectMQTT() {
    mqtt.connect({
        timeout: 3,
        onSuccess: onConnect,
        onFailure: function () {
            // broker not up yet (e.g. right after boot) - keep trying
            setTimeout(connectMQTT, 3000);
        }
    });
}

function setUpMQTT() {
    // unique id: two UIs with the same id would keep kicking each other off the broker
    mqtt = new Paho.MQTT.Client(host, port, "HectorFrontend-" + Math.random().toString(16).slice(2, 10));
    mqtt.onMessageArrived = messageArrived;
    mqtt.onConnectionLost = function () {
        renderLive();
        setTimeout(connectMQTT, 3000);
    };
    connectMQTT();
}

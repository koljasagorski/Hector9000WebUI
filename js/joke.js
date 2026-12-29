// The joke cocktail "AfD": it stands in the menu with the drinks without alcohol, but nothing is mixed.
// A tap shows "No drinks for Nazis" over the whole page while the LED strip blinks red, then the page is back at
// its first question. It is not a drink: not in the wizard, the costs or the statistics.

// jokeDare: in the menu, where the other drinks list their ingredients. jokeNo: after the tap; not in the
// languages for fun, they show it in the last real language, so that everybody understands it
Object.assign(TEXT.de, {jokeDare: "Traust du dich?", jokeNo: "Keine Drinks für Nazis"});
Object.assign(TEXT.en, {jokeDare: "Do you dare?", jokeNo: "No drinks for Nazis"});
Object.assign(TEXT.es, {jokeDare: "¿Te atreves?", jokeNo: "No hay tragos para nazis"});
Object.assign(TEXT.it, {jokeDare: "Hai il coraggio?", jokeNo: "Niente drink per i nazisti"});
Object.assign(TEXT.nl, {jokeDare: "Durf je het aan?", jokeNo: "Geen drankjes voor nazi's"});
Object.assign(TEXT.tr, {jokeDare: "Cesaretin var mı?", jokeNo: "Nazilere içki yok"});
Object.assign(TEXT.hi, {jokeDare: "हिम्मत है?", jokeNo: "नाज़ियों के लिए कोई ड्रिंक नहीं"});
Object.assign(TEXT.la, {jokeDare: "Audesne?", jokeNo: "Nullae potiones Nazistis"});
Object.assign(TEXT.eo, {jokeDare: "Ĉu vi kuraĝas?", jokeNo: "Neniuj trinkaĵoj por nazioj"});
Object.assign(TEXT.tlh, {jokeDare: "bIyoH'a'?"});

const JOKE_ID = "joke-afd";     // the backend counts its drinks with numbers
const JOKE = {                  // an object, so that tests can change the time
    showMs: 4000                // the LED server blinks just as long (EVENT_SECONDS "alarm")
};
var jokeOverlay = null;
var jokeTimer = null;

// Called with the drinks this guest may see. The wizard comes before them, so after three drinks and "Don Hector"
// it has the last of the six places on the first page.
function addJokeDrink(json) {
    json.drinks.splice(4, 0, {name: "AfD", id: JOKE_ID, alcohol: false});
}

// as big as the screen allows, without breaking a word
function fitJoke(text) {
    let small = 10, big = window.innerHeight;
    while (big - small > 1) {
        let size = Math.floor((small + big) / 2);
        text.style.fontSize = size + "px";
        if (text.scrollWidth <= text.clientWidth && text.offsetHeight <= window.innerHeight * 0.94) small = size; else big = size;
    }
    text.style.fontSize = small + "px";
}

function startJoke() {
    if (jokeOverlay || live) return;
    jokeOverlay = document.createElement("div");
    jokeOverlay.id = "joke-overlay";
    jokeOverlay.lang = baseLang;
    let text = document.createElement("div");
    text.textContent = TEXT[baseLang].jokeNo;
    jokeOverlay.appendChild(text);
    document.body.appendChild(jokeOverlay);
    fitJoke(text);
    publish(TopicLED + "alarm", "1");
    jokeTimer = setTimeout(function () {
        stopJoke();
        askGuest();             // the first page
    }, JOKE.showMs);
}

// also called when a drink starts: the text would cover the red button
function stopJoke() {
    if (!jokeOverlay) return;
    clearTimeout(jokeTimer);
    jokeOverlay.remove();
    jokeOverlay = null;
}

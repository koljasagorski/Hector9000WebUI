// The joke cocktail "AfD": it stands in the menu with the drinks without alcohol, but nothing is mixed.
// A tap shows media/afd.jpg over the whole page while the LED strip blinks red, then the page is back at
// its first question. It is not a drink: not in the wizard, the costs or the statistics.

// in the menu, where the other drinks list their ingredients
Object.assign(TEXT.de, {jokeDare: "Traust du dich?"});
Object.assign(TEXT.en, {jokeDare: "Do you dare?"});
Object.assign(TEXT.es, {jokeDare: "¿Te atreves?"});
Object.assign(TEXT.it, {jokeDare: "Hai il coraggio?"});
Object.assign(TEXT.nl, {jokeDare: "Durf je het aan?"});
Object.assign(TEXT.tr, {jokeDare: "Cesaretin var mı?"});
Object.assign(TEXT.hi, {jokeDare: "हिम्मत है?"});
Object.assign(TEXT.la, {jokeDare: "Audesne?"});
Object.assign(TEXT.eo, {jokeDare: "Ĉu vi kuraĝas?"});
Object.assign(TEXT.tlh, {jokeDare: "bIyoH'a'?"});

const JOKE_ID = "joke-afd";     // the backend counts its drinks with numbers
const JOKE = {                  // an object, so that tests can change the time
    showMs: 4000                // the LED server blinks just as long (EVENT_SECONDS "alarm")
};
var jokeOverlay = null;
var jokeTimer = null;

const jokeImage = new Image();  // loaded with the page, so that it is there at once
jokeImage.id = "joke-image";
jokeImage.alt = "";
jokeImage.src = "media/afd.jpg";

// Called with the drinks this guest may see. The wizard comes before them, so after four drinks
// it has the last of the six places on the first page.
function addJokeDrink(json) {
    json.drinks.splice(4, 0, {name: "AfD", id: JOKE_ID, alcohol: false});
}

function startJoke() {
    if (jokeOverlay || live) return;
    jokeOverlay = document.createElement("div");
    jokeOverlay.id = "joke-overlay";
    jokeOverlay.appendChild(jokeImage);
    document.body.appendChild(jokeOverlay);
    publish(TopicLED + "alarm", "1");
    jokeTimer = setTimeout(function () {
        stopJoke();
        askGuest();             // the first page
    }, JOKE.showMs);
}

// also called when a drink starts: the picture would cover the red button
function stopJoke() {
    if (!jokeOverlay) return;
    clearTimeout(jokeTimer);
    jokeOverlay.remove();
    jokeOverlay = null;
}

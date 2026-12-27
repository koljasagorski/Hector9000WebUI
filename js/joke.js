// The joke cocktail "AfD": it stands in the menu with the drinks without alcohol, but nothing is mixed.
// A tap shows media/afd.jpg over the whole page while the LED strip blinks red, then the page is back at
// its first question. It is not a drink: not in the surprise, the wizard, the costs or the statistics.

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

// Called with the drinks this guest may see. Surprise and wizard come before them, so after three drinks
// it has the last of the six places on the first page.
function addJokeDrink(json) {
    json.drinks.splice(3, 0, {name: "AfD", id: JOKE_ID, alcohol: false});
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

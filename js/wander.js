// A joke for every seventh drink: when its window opens, the "order" button wanders across the whole
// screen for 4 seconds and cannot be pressed, then it walks home and works as always. It is due until
// the seventh drink is made, so whoever only looks at a drink and goes back does not use it up.
// Each display counts for itself, only drinks that were really made (deservesThanks()).

const WANDER = {            // an object, so that tests can change the times
    every: 6,               // after so many drinks it is the turn of the next one
    walkMs: 4000, homeMs: 1000
};
// Places on the way: 0 = left or top edge, 1 = right edge or just above "back". It never covers "back",
// so a finger that comes too late does not close the window.
const WANDER_PATH = [[1, 0.2], [0.1, 0], [0, 1], [0.9, 0.7], [0.3, 0]];
const WANDER_KEY = "hector9000.wanderCount";

var wanderCount = testing ? 0 : Number(readSetting(WANDER_KEY));
if (!Number.isInteger(wanderCount) || wanderCount < 0 || wanderCount > WANDER.every) wanderCount = 0;
var wanderTimer = null;     // not null = the button cannot be pressed
var wanderWalk = null;      // the animation

// a drink is over
function countForWander() {
    if (!deservesThanks()) return;
    wanderCount = wanderCount >= WANDER.every ? 0 : wanderCount + 1;
    if (!testing) saveSetting(WANDER_KEY, String(wanderCount));
}

// the drink window shows its recipe
function startWander() {
    stopWander();
    if (wanderCount < WANDER.every && testCase !== "wander") return;
    document.getElementById("DM_zubereiten").classList.add("wander");
    wanderTimer = setTimeout(walkWander, 0);
}

function walkWander() {
    if (MM_status === MM_State.OPENING) {       // the window still grows, "home" is not where it will be
        wanderTimer = setTimeout(walkWander, 100);
        return;
    }
    let total = WANDER.walkMs + WANDER.homeMs;
    wanderTimer = setTimeout(stopWander, total);   // first: whatever happens below, the button works again
    let button = document.getElementById("DM_zubereiten"), home = button.getBoundingClientRect();
    let right = window.innerWidth - home.width;
    let bottom = document.getElementById("DM_abbruch").getBoundingClientRect().top - home.height - 8;
    let steps = WANDER_PATH.map(function (p) { return [p[0] * right - home.left, p[1] * bottom - home.top]; });
    let way = 0, at = [0, 0], ways = steps.map(function (s) {
        way += Math.hypot(s[0] - at[0], s[1] - at[1]);
        at = s;
        return way;
    });
    let frames = steps.map(function (s, i) {       // the same speed on every part of the way
        return {transform: "translate(" + s[0] + "px, " + s[1] + "px)", offset: ways[i] / way * WANDER.walkMs / total, easing: "ease-in-out"};
    });
    wanderWalk = button.animate([{transform: "translate(0, 0)", easing: "ease-in-out"}].concat(frames, {transform: "translate(0, 0)"}), total);
}

// at home again, or the window closes, or the live window takes its place
function stopWander() {
    clearTimeout(wanderTimer);
    wanderTimer = null;
    if (wanderWalk) wanderWalk.cancel();
    wanderWalk = null;
    document.getElementById("DM_zubereiten").classList.remove("wander");
}

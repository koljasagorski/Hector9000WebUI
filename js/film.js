// The cocktail "Don Hector", named after this machine and a man with a bell: between "the cup is there" and the
// order a short film fills the screen, and the real bell strikes along with the one in the film. Only then is
// the order sent, so nothing is poured or weighed while the bell shakes the machine. A tap skips the film.
//
// The film is not in the repository. It is uploaded on /admin and comes from the statistics service of this
// machine (Hector9000, utils/Film.py). Without it the drink is made at once, like every other.
//
// The strokes hang on the time of the playing video, not on a timer: if it stutters, the bell waits. Each is
// announced a moment ahead, so that the machine can swing the finger out in time (HectorServer, bell_stroke).

const TopicStroke = "Hector9000/bell_stroke";
const FILM_DRINK = "Don Hector";
const FILM = {              // an object, so that tests can change it
    url: "http://127.0.0.1:8080",
    // Seconds in the film, found in its sound (the tones of the bell at 5.4, 8.1 and 10.3 kHz). Where the bell
    // in the film sounds twice within 0.2 s the finger cannot follow: only the first of the two is here.
    strokes: [0.30, 8.13, 13.70, 14.00, 14.29, 14.55, 14.76, 15.05, 15.29, 15.58, 16.00, 16.54, 16.96, 17.27,
        17.56, 17.98, 18.26, 18.55, 18.91, 19.23, 19.58, 19.85, 20.11, 20.40, 20.68, 21.03],
    aheadS: 0.4,
    stallMs: 5000           // the film does not move for so long: go on without it
};

var film = null;            // {video, offset} loaded for the open drink window; playing: also box, then, next, ...

// the drink window opens: ask for the film now, so that it starts at once later
function prepareFilm(name) {
    dropFilm();
    if (name !== FILM_DRINK) return;
    let mine = film = {video: null, offset: 0};
    fetch(FILM.url + "/api/film", {cache: "no-store"}).then(function (r) { return r.json(); }).then(function (info) {
        if (film !== mine || !(info.size > 0)) return;
        mine.offset = (Number(info.offset_ms) || 0) / 1000;
        mine.video = document.createElement("video");
        mine.video.playsInline = true;
        mine.video.preload = "auto";
        mine.video.src = FILM.url + "/film.mp4?v=" + encodeURIComponent(info.version);
    }).catch(function () {});       // no service, no film
}

// Calls then() after the film, or at once if there is none or the machine is not free for the bell.
function afterFilm(then) {
    if (film && film.box) return;                   // it runs already
    if (!film || !film.video || film.video.error || film.video.readyState < 2 || machineBusy || live) {
        dropFilm();
        then();
        return;
    }
    let mine = film, video = film.video;
    Object.assign(mine, {box: document.createElement("div"), then: then, next: 0, since: clock(), at: -1, moved: clock()});
    mine.box.id = "film";
    mine.box.appendChild(video);
    mine.box.onclick = function () {
        if (clock() - mine.since >= LIVE_MS.settle) endFilm();      // not the second tap of a double tap on "yes"
    };
    document.body.appendChild(mine.box);
    video.onended = video.onerror = endFilm;
    video.play().catch(function (e) {
        if (film !== mine) return;
        if (e.name !== "NotAllowedError" || video.muted) {
            endFilm();
            return;
        }
        video.muted = true;         // no sound without permission: the bell is still there
        video.play().catch(function () { if (film === mine) endFilm(); });
    });
    mine.timer = setInterval(filmTick, 20);
}

function filmTick() {
    let now = film.video.currentTime;
    if (now !== film.at) {
        film.at = now;
        film.moved = clock();
    } else if (clock() - film.moved > FILM.stallMs) {
        endFilm();
        return;
    }
    if (film.video.paused || now === 0) return;     // not running yet
    while (film.next < FILM.strokes.length) {
        let wait = FILM.strokes[film.next] + film.offset - now;
        if (wait > FILM.aheadS) return;
        film.next++;
        if (wait < -0.05) continue;                 // missed: better silent than out of time
        let after = film.next < FILM.strokes.length ? FILM.strokes[film.next] - FILM.strokes[film.next - 1] : 0;
        publish(TopicStroke, JSON.stringify({in: Math.round(Math.max(0, wait) * 1000), next: Math.round(after * 1000)}));
    }
}

// over or skipped: now the drink
function endFilm() {
    if (!film || !film.box) return;
    let then = film.then;
    dropFilm();
    then();
}

// Away with it, nothing is ordered. Also when somebody else's drink starts or Hector is locked.
function dropFilm() {
    if (!film) return;
    let old = film;
    film = null;
    clearInterval(old.timer);
    if (old.video) {
        old.video.onended = old.video.onerror = null;
        old.video.pause();
        old.video.removeAttribute("src");
        old.video.load();           // frees the decoder
    }
    if (old.box) old.box.remove();
}

function filmRuns() {
    return !!(film && film.box);
}

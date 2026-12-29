// "Don Hector", named after this machine and a man with a bell: it stands in the menu with the drinks, but nothing
// is mixed. A tap plays a short film over the whole screen, and the real bell strikes along with the one in the
// film. Then, or after another tap, the page is back at its first question. Like "AfD" (js/joke.js) it is not a
// drink: not in the wizard, the costs or the statistics.
//
// The film is media/don-hector.mp4. One that was uploaded on /admin takes its place: it comes from the statistics
// service of this machine (Hector9000, utils/Film.py), and so does the offset of the bell.
//
// The strokes hang on the time of the playing video, not on a timer: if it stutters, the bell waits. Each is
// announced a moment ahead, so that the machine can swing the finger out in time (HectorServer, bell_stroke).

const TopicStroke = "Hector9000/bell_stroke";
const FILM_ID = "film-hector";    // the backend counts its drinks with numbers
const FILM = {              // an object, so that tests can change it
    url: "http://127.0.0.1:8080",
    own: "media/don-hector.mp4",
    // Seconds in the film, found in its sound (the tones of the bell at 5.4, 8.1 and 10.3 kHz). Where the bell
    // in the film sounds twice within 0.2 s the finger cannot follow: only the first of the two is here.
    strokes: [0.30, 8.13, 13.70, 14.00, 14.29, 14.55, 14.76, 15.05, 15.29, 15.58, 16.00, 16.54, 16.96, 17.27,
        17.56, 17.98, 18.26, 18.55, 18.91, 19.23, 19.58, 19.85, 20.11, 20.40, 20.68, 21.03],
    aheadS: 0.4,
    stallMs: 5000,          // the film does not move for so long: away with it
    askMs: 60000            // so often: is there another film, where is the bell
};

var filmInfo = {size: 0, version: 0, offset_ms: 0};     // answer of the service, size 0 = nothing uploaded
var film = null;            // while it plays: {video, box, offset, next, since, at, moved, timer}

function askFilm() {
    fetch(FILM.url + "/api/film", {cache: "no-store"}).then(function (r) { return r.json(); }).then(function (info) {
        filmInfo = info;
    }).catch(function () { filmInfo.size = 0; });   // no service: the film from here, the bell where it was
}

// Behind the joke, which keeps its place on the first page.
function addFilm(json) {
    json.drinks.splice(5, 0, {name: "Don Hector", id: FILM_ID, alcohol: false});
}

// Not while the machine works: the bell would shake the scale.
function startFilm() {
    if (film || live || machineBusy) return;
    let video = document.createElement("video"), box = document.createElement("div");
    let mine = film = {video: video, box: box, offset: (Number(filmInfo.offset_ms) || 0) / 1000, next: 0, since: clock(), at: -1, moved: clock()};
    askFilm();                  // the bell may have been moved: right for the next time
    box.id = "film";
    box.appendChild(video);
    box.onclick = function () {
        if (clock() - mine.since >= LIVE_MS.settle) endFilm();      // not the second tap of a double tap
    };
    document.body.appendChild(box);
    video.playsInline = true;
    video.onended = video.onerror = endFilm;
    video.src = filmInfo.size > 0 ? FILM.url + "/film.mp4?v=" + encodeURIComponent(filmInfo.version) : FILM.own;
    mine.timer = setInterval(filmTick, 20);
    video.play().catch(function (e) {
        if (film !== mine) return;
        if (e.name !== "NotAllowedError") {
            endFilm();
            return;
        }
        video.muted = true;         // no sound without permission: the bell is still there
        video.play().catch(function () { if (film === mine) endFilm(); });
    });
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

// over or skipped
function endFilm() {
    if (!film) return;
    dropFilm();
    askGuest();                 // the first page
}

// Also when a drink starts or Hector is locked.
function dropFilm() {
    if (!film) return;
    let old = film;
    film = null;
    clearInterval(old.timer);
    old.video.onended = old.video.onerror = null;
    old.video.pause();
    old.video.removeAttribute("src");
    old.video.load();           // frees the decoder
    old.box.remove();
}

function filmRuns() {
    return !!film;
}

if (!testing) {
    askFilm();
    setInterval(askFilm, FILM.askMs);
}

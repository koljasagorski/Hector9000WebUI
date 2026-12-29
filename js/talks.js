// The next talks of the congress for the screen saver (js/saver.js). The statistics service fetches the
// schedule and announces what comes next; without it, or when nothing comes any more, there are only clips.

Object.assign(TEXT.de, {talksNext: "Als Nächstes auf dem {event}", talksState: "Stand {n}"});
Object.assign(TEXT.en, {talksNext: "Next up at {event}", talksState: "As of {n}"});

const TALKS = {
    rows: 5,
    oldS: 2 * 3600          // not confirmed by the server for so long: tell how old the schedule is
};
// browsers know no weekdays in these languages, see LANGUAGES
const TALK_DAYS = {
    la: {Mon: "Lun", Tue: "Mar", Wed: "Mer", Thu: "Iov", Fri: "Ven", Sat: "Sat", Sun: "Sol"},
    eo: {Mon: "lun", Tue: "mar", Wed: "mer", Thu: "ĵaŭ", Fri: "ven", Sat: "sab", Sun: "dim"}
};
var talks = {};             // last Hector9000/event/talks: {event, at, talks: [{start, room, title}]}

function talksArrived(payload) {
    talks = parseObject(payload) || {};
}

function upcomingTalks() {
    let now = Date.now() / 1000;
    return (Array.isArray(talks.talks) ? talks.talks : []).filter(function (talk) {
        return talk && talk.start > now && talk.title;
    }).slice(0, TALKS.rows);
}

// the congress is in Germany, whatever the clock of the device is set to
function talkTime(seconds) {
    let locale = LANGUAGES.find(function (l) { return l.id === baseLang; }).locale;
    let part = function (date, options) { return date.toLocaleString(locale, Object.assign({timeZone: "Europe/Berlin"}, options)); };
    let own = TALK_DAYS[baseLang], weekday = new Date(seconds * 1000).toLocaleString("en-GB", {timeZone: "Europe/Berlin", weekday: "short"});
    let day = {year: "numeric", month: "numeric", day: "numeric"}, date = new Date(seconds * 1000);
    return {
        day: part(date, day) === part(new Date(), day) ? "" : own ? own[weekday] : part(date, {weekday: "short"}),
        time: part(date, {hour: "2-digit", minute: "2-digit"})
    };
}

// Titles are written by strangers: only innerText, never HTML.
function renderTalks(box) {
    let list = upcomingTalks(), key = JSON.stringify([list, talks.at, baseLang, lang]);
    if (box.shown === key) return;
    box.shown = key;
    box.innerHTML = "";
    let add = function (parent, name, text) {
        let e = document.createElement("div");
        e.className = name;
        e.innerText = text;
        parent.appendChild(e);
        return e;
    };
    let head = add(box, "talks-head", "");
    add(head, "talks-title", t("talksNext").replace("{event}", function () { return talks.event || "Congress"; }));
    if (secondsSince(talks.at * 1000) > TALKS.oldS) {
        let at = talkTime(talks.at);
        add(head, "talks-state", t("talksState").replace("{n}", (at.day + " " + at.time).trim()));
    }
    list.forEach(function (talk) {
        let row = add(box, "talk", ""), at = talkTime(talk.start), when = add(row, "talk-time", "");
        if (at.day) add(when, "talk-day", at.day);
        add(when, "", at.time);
        add(row, "talk-room", talk.room);
        add(row, "talk-title", talk.title);
    });
}

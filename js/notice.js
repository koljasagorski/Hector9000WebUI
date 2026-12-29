// "!wichtig 1", "2" or "3" in the Matrix chat: a page over the whole display tells that a technician is on the way.
// Below are the buttons "Support Level 1" to "3" and "Enter". The three only choose, nothing is sent; the page stays.
// "Enter" takes it away, with or without a level, and the display is free again.
// The broker keeps the page (Hector9000/event/notice, retained {"id", "level"}), so it is there again after a restart.
// A drink, the pump test and the settings opened from the chat come first: the red button must stay in reach.

const TopicNotice = "Hector9000/event/notice";
const NOTICE_LEVELS = [1, 2, 3];
var notice = null;          // {id, level} while the page is due, level 0 = none chosen
var noticeDone = null;      // id of the last one that was confirmed here: the broker may not have heard of it

function noticeArrived(payload) {
    let e = parseObject(payload);
    if (!e || typeof e.id !== "number") {
        notice = null;
    } else if (e.id === noticeDone) {
        publish(TopicNotice, "", true, 1);
        return;
    } else {
        notice = {id: e.id, level: NOTICE_LEVELS.includes(e.level) ? e.level : 0};
    }
    noticeTick();
}

function noticeTick() {
    let show = !!notice && !live && !pump && chatMenuSince === null;
    let box = document.getElementById("notice");
    if (show && !box) {
        stopSaver();
        stopDoom("notice");
        stopJoke();
        dropFilm();
        box = noticePage();
        document.body.appendChild(box);
    } else if (!show && box) {
        box.remove();
    }
    if (show) markNoticeLevel();
}

function noticePage() {
    let add = function (parent, id, text, tap) {
        let e = document.createElement("div");
        if (id) e.id = id;
        if (text) e.innerText = text;
        if (tap) e.onclick = tap;
        parent.appendChild(e);
        return e;
    };
    let box = document.createElement("div");
    box.id = "notice";
    box.lang = "de";
    let text = add(box, "notice-text", "Das Gerät braucht gerade technische Wartung, ein Techniker ist bereits auf dem Weg.");
    let small = document.createElement("small");
    small.lang = "en";
    small.innerText = "This device needs technical maintenance. A technician is already on the way.";
    text.appendChild(small);
    let levels = add(box, "notice-levels");
    NOTICE_LEVELS.forEach(function (n) {
        add(levels, "", "Support Level " + n, function () {
            if (notice) notice.level = n;
            markNoticeLevel();
        });
    });
    add(box, "notice-enter", "Enter", confirmNotice);
    return box;
}

function markNoticeLevel() {
    Array.from(document.getElementById("notice-levels").children).forEach(function (b, i) {
        b.classList.toggle("chosen", !!notice && notice.level === NOTICE_LEVELS[i]);
    });
}

function confirmNotice() {
    if (!notice) return;
    noticeDone = notice.id;
    notice = null;
    publish(TopicNotice, "", true, 1);
    noticeTick();
}

setInterval(noticeTick, 500);

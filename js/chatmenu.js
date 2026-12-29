// "!menü" in the Matrix chat: the settings open at once and without the password, so that nobody at the bar can
// watch it being typed. Who may ask for that is decided by the bot of the backend. Only this one opening is
// free, the button in the header asks for the password as before. Nobody may be in front of the display when
// the menu opens, so it closes itself again.
// The answer on /return: "open", "busy" (a drink is on the display) or "update" (an update has locked it).

const TopicOpenSettings = "Hector9000/open_settings";
const CHAT_MENU = {         // an object, so that tests can shorten the times
    untouchedS: 60,         // nobody came
    idleS: 120,             // somebody came and went away without closing it
    tryMs: 3000             // so long another window may take to close; the bot waits 4 s
};
const ADMIN_PAGES = ["mod-config", "mod-bottles", "mod-recipes", "mod-own", "mod-stats", "mod-stock", "mod-scale"];
var chatMenuSince = null;   // clock() when the chat opened the menu, null = it did not
var chatMenuTimer = null;

function settingsAsked() {
    clearTimeout(chatMenuTimer);
    trySettings(clock() + CHAT_MENU.tryMs);
}

function trySettings(until) {
    let answer = openForChat();
    if (!answer && clock() < until) {
        chatMenuTimer = setTimeout(function () { trySettings(until); }, 100);
        return;
    }
    if (answer === "open") {
        chatMenuSince = clock();
        powerWoken = Date.now();        // switched off: the display is dark
        powerTick();
    }
    publish(TopicOpenSettings + "/return", answer || "busy");
}

// null: something has to close first, try again
function openForChat() {
    if (live) return "busy";
    if (updateLocks()) return "update";
    if (thanksOverlay || MM_status === MM_State.CLOSING) return null;
    if (lockVisible()) {                // somebody is about to type the password
        resetLock();
        document.getElementById("mod-lock").className = "inv";
        document.getElementById("mod-config").className = "";
        document.getElementById("mainModal").classList.add("wide");
        uiEvent("settings");
        return "open";
    }
    if (MM_status === MM_State.CLOSED) {
        if (DM_status !== DM_State.CLOSED) return null;
        stopSaver();
        stopDoom("settings");
        stopJoke();
        closeWizard();
        openConfigModal(true);
        return "open";
    }
    if (MM_status === MM_State.RUNNING) {
        if (ADMIN_PAGES.some(function (id) { return document.getElementById(id).className !== "inv"; })) return "open";
        if (DM_status !== DM_State.CLOSED) closeDrinkModal(); else closeConfigModal();
    }
    return null;
}

function chatMenuTick() {
    if (chatMenuSince === null) return;
    if (MM_status === MM_State.CLOSED || live) {
        chatMenuSince = null;
        return;
    }
    let touched = lastTouch > chatMenuSince;
    let idle = (clock() - Math.max(lastTouch, chatMenuSince)) / 1000;
    if (pump || idle < (touched ? CHAT_MENU.idleS : CHAT_MENU.untouchedS)) return;
    closeConfigModal();
}

setInterval(chatMenuTick, 1000);

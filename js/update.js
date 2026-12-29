// "Install update" in the settings: the machine looks on GitHub at once instead of waiting for its
// timer. Two taps, because the display goes away for a few minutes and the arm moves once. The updater
// of the backend (deploy/hector-update --now) tells on Hector9000/system/update/state how it goes. The
// message is retained: this page is restarted by the update and learns afterwards how it went.
// The timer of the updater looks every minute and installs as soon as no drink is being made: it asks here
// whether that is so. The answer "free" locks the display at once, so nobody can order in between.

Object.assign(TEXT.de, {
    update: "Update einspielen", updateConfirm: "Nochmal tippen: Update", updateTitle: "Update",
    upd_ask: "Frage die Maschine …", upd_checking: "Suche nach einem Update …", upd_loading: "Update gefunden, wird geladen …",
    upd_installing: "Update wird eingespielt. Das dauert circa 60 Sekunden, das Display startet dabei neu und der Arm bewegt sich. Bitte noch nichts bestellen!",
    upd_updated: "Update ist eingespielt!", upd_current: "Alles schon auf dem neuesten Stand.",
    upd_busy: "Update liegt bereit, aber Hector arbeitet gerade. Bitte warten, bis er fertig ist, dann nochmal tippen.",
    upd_ci: "Die neue Version ist noch nicht fertig geprüft. Bitte in ein paar Minuten nochmal tippen.",
    upd_offline: "GitHub ist nicht erreichbar. Hat Hector Internet?",
    upd_rejected: "Die neue Version lief auf diesem Gerät nicht und wird übersprungen. Es braucht eine neuere.",
    upd_readonly: "Der Schreibschutz ist an, so geht kein Update.", upd_space: "Zu wenig Speicherplatz für das Update.",
    upd_running: "Es läuft gerade schon ein Update.", upd_failed: "Das Update hat nicht geklappt. Die bisherige Version bleibt.",
    upd_refused: "Die Maschine kann das Update nicht starten.", upd_silent: "Keine Antwort von der Maschine."
});
Object.assign(TEXT.en, {
    update: "Install update", updateConfirm: "Tap again to update", updateTitle: "Update",
    upd_ask: "Asking the machine …", upd_checking: "Looking for an update …", upd_loading: "Update found, loading …",
    upd_installing: "Installing the update. This takes about 60 seconds, the display restarts and the arm moves. Please do not order yet!",
    upd_updated: "The update is installed!", upd_current: "Everything is up to date.",
    upd_busy: "There is an update, but Hector is busy right now. Please wait until it is done, then tap again.",
    upd_ci: "The new version is still being checked. Please tap again in a few minutes.",
    upd_offline: "GitHub cannot be reached. Is Hector online?",
    upd_rejected: "The new version did not work on this device and is skipped. It takes a newer one.",
    upd_readonly: "Write protection is on, so there can be no update.", upd_space: "Not enough space for the update.",
    upd_running: "An update is already running.", upd_failed: "The update did not work. The old version stays.",
    upd_refused: "The machine cannot start the update.", upd_silent: "No answer from the machine."
});

const TopicUpdate = "Hector9000/system/update";
const TopicPause = TopicUpdate + "/pause";     // question of the timer, answer on .../return: "free" or "busy"
const UPDATE_SEEN_KEY = "hector9000.updateseen";
const UPDATE_PENDING = ["checking", "loading", "installing"];
const UPDATE = {            // an object, so that tests can shorten the times
    answerMs: 10000,        // no answer to the tap for so long: say so
    pendingS: 20 * 60,      // "installing" older than this: that update was cut off
    lockS: 6 * 60,          // nobody can order while "installing" is younger than this
    newsS: 10 * 60,         // after a restart of the page a result is still news for so long
    closeMs: 60000,         // then the window closes itself, guests want to order
    autoCloseMs: 10000,     // the same after an update nobody asked for
    editS: 60,              // an own cocktail that is not saved yet is safe for so long after the last touch
    offerMs: 30000          // said "free", but the updater does not begin: open again
};
var updateState = null;     // last {state, at} of the machine
var updateShown = null;     // what the window says
var updateOpening = false;  // on its way by itself
var updateOffer = null;     // timer: locked, but the updater has not said "installing" yet
var updateTimer = null, updateArmTimer = null, updateLockTimer = null;
var updateArmed = false;

function updateVisible() {
    return document.getElementById("mod-update").className !== "inv";
}

function resetUpdate() {
    updateArmed = false;
    clearTimeout(updateArmTimer);
    document.getElementById("update-but").className = "CM_button";
    document.getElementById("update-label").innerText = t("update");
}

function updateTap() {
    if (!updateArmed) {
        updateArmed = true;
        document.getElementById("update-but").className = "CM_button armed";
        document.getElementById("update-label").innerText = t("updateConfirm");
        updateArmTimer = setTimeout(resetUpdate, 4000);
        return;
    }
    resetUpdate();
    if (testing) {
        simulateUpdate();
    } else if (!publish(TopicUpdate, "true")) {
        showToast(t("offline"), 3000);
        return;
    }
    document.getElementById("mod-config").className = "inv";
    // one that is running already says nothing new for a while
    showUpdate(updatePending() ? updateState.state : "ask");
}

// The clock of the Pi can jump when it gets online, so a little "from the future" is fine.
function updateAge() {
    let age = secondsSince(updateState.at * 1000);
    return age < -UPDATE.newsS ? Infinity : age;
}

function updatePending() {
    return !!updateState && UPDATE_PENDING.includes(updateState.state) && updateAge() < UPDATE.pendingS;
}

// The display is back about a minute before the updater has checked the new version. It asks the controller
// for the drinks then, who does not answer while a drink is made: the update would be taken for broken and
// the old version would come back in the middle of the drink. So the window stays until the result is there.
function updateLocks() {
    return updateVisible() && updateShown === "installing" && !!updateState && updateAge() < UPDATE.lockS;
}

function lockUpdate() {
    clearTimeout(updateLockTimer);
    document.getElementById("update-close").className = updateLocks() ? "inv" : "CM_button loud";
    if (updateLocks()) updateLockTimer = setTimeout(lockUpdate, 1000);
}

function showUpdate(state) {
    updateShown = state;
    updateOpening = false;
    document.getElementById("mod-update").className = "";
    renderUpdate();
    lockUpdate();
    clearTimeout(updateTimer);
    if (state === "ask") {
        updateTimer = setTimeout(function () { if (updateVisible()) showUpdate("silent"); }, UPDATE.answerMs);
    } else if (UPDATE_PENDING.includes(state)) {
        updateTimer = setTimeout(function () { if (updateVisible()) showUpdate("silent"); }, Math.max(0, UPDATE.pendingS - updateAge()) * 1000);
    } else {
        if (updateState) saveSetting(UPDATE_SEEN_KEY, String(updateState.at));
        updateTimer = setTimeout(function () { if (updateVisible()) closeConfigModal(); },
            updateState && updateState.auto ? UPDATE.autoCloseMs : UPDATE.closeMs);
    }
}

function renderUpdate() {
    if (updateShown) document.getElementById("update-text").innerText = t("upd_" + updateShown);
}

function openUpdate() {
    updateOpening = true;
    stopSaver();
    openModal();
    setTimeout(function () {
        if (updateState && !live && MM_status !== MM_State.CLOSED) showUpdate(updateState.state);
    }, 700);
}

// closes the window also while it still opens
function endUpdate() {
    updateState = null;
    if (MM_status === MM_State.OPENING) {
        setTimeout(function () { if (!updateState) endUpdate(); }, 200);
    } else if (MM_status === MM_State.RUNNING && (updateVisible() || updateOpening)) {
        updateOpening = false;
        closeConfigModal();
    }
}

// No drink is being made, and the last guest has seen the donation code and the thanks. Whoever is still
// choosing has to wait for the update. A window that opens or closes takes a second: "free" next time.
function updatePause() {
    return [MM_State.CLOSED, MM_State.RUNNING].includes(MM_status) && DM_status !== DM_State.OPENING && DM_status !== DM_State.CLOSING
        && !live && !machineBusy && !pump && !thanksOverlay && !filmRuns()
        && !(updateVisible() && ["ask"].concat(UPDATE_PENDING).includes(updateShown))
        && !((ownUnsaved() || stockUnsaved()) && secondsIdle() < UPDATE.editS);
}

// the update takes the place of whatever is on the display
function takeOver() {
    stopDoom("update");
    stopJoke();
    dropFilm();
    if (wizard) closeWizard();
    if (MM_status === MM_State.CLOSED) {
        openUpdate();
        return;
    }
    if (DM_status !== DM_State.CLOSED) {
        uiEvent("back", drinkName, secondsSince(drinkOpened));
        publish(TopicLED + "deselect", "1");
        resetDM();
        DM_status = DM_State.CLOSED;
    }
    hidePanels();
    resetCM();
    showUpdate(updateState.state);
}

function pauseAsked() {
    let free = updatePause();
    if (!publish(TopicPause + "/return", free ? "free" : "busy") || !free) return;
    updateState = {state: "installing", at: Math.floor(Date.now() / 1000), auto: true};
    takeOver();
    updateOffer = setTimeout(endUpdate, UPDATE.offerMs);
}

// The window belongs to nobody after a restart: opened by itself it must not lead into the settings,
// which may have a password. So its button always closes everything.
function updateArrived(payload) {
    let answer = parseObject(payload);
    if (!answer || typeof answer.at !== "number" || !("upd_" + answer.state in TEXT.de)) return;
    updateState = answer;
    clearTimeout(updateOffer);
    // the timer has locked the display and then had to give up: no news for guests
    if (answer.auto === true && !["installing", "updated", "failed"].includes(answer.state)) {
        endUpdate();
        return;
    }
    if (updateVisible()) {
        showUpdate(answer.state);
        return;
    }
    let pending = UPDATE_PENDING.includes(answer.state);
    if (pending ? answer.state !== "installing" || !updatePending()
        : updateAge() > UPDATE.newsS || readSetting(UPDATE_SEEN_KEY) === String(answer.at)) return;
    if (MM_status === MM_State.CLOSED && !live && !doomOverlay) {
        openUpdate();
    } else if (!pending) {
        saveSetting(UPDATE_SEEN_KEY, String(answer.at));
        showToast(t("upd_" + answer.state), 5000);
    }
}

function updateAnswered(payload) {   // the controller: started or not
    if (payload !== "ok" && updateVisible() && updateShown === "ask") showUpdate("refused");
}

// ?testing: finds an update and installs it, ?testing=current / busy / ...: ends like that
function simulateUpdate() {
    if (testCase === "silent") return;
    let end = "upd_" + testCase in TEXT.de ? ["checking", testCase] : ["checking", "loading", "installing", "updated"];
    end.forEach(function (state, i) {
        setTimeout(function () {
            updateArrived(JSON.stringify({state: state, at: Math.floor(Date.now() / 1000)}));
        }, 500 + 2500 * i);
    });
}

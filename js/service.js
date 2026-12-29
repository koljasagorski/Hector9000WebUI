// Open, locked or switched off: the backend keeps this state for everybody, the button in the settings, the
// Matrix chat and the LED strip (Hector9000/event/service). With an older backend, or none, the lock stays
// what it was: a setting of this display. "Off" is locked and dark; a touch shows the locked page for a
// while, so that the team can switch Hector on again right here in the settings.

const TopicService = "Hector9000/event/service";
const TopicSetService = "Hector9000/set_service";
const POWER = {             // an object, so that tests can shorten the times
    darkS: 30,              // nobody touched the display for this long: dark again
    menuS: 120,             // the same with the settings open
    tapMs: 350              // the touch that wakes the display must not hit the page below
};
// Out of order ("Out of order atm", "technician informed"): locked, and the page says why nothing comes. The
// backend decides about it as well ("fault" in Hector9000/event/service): by itself after a critical fault,
// from here (the button in the settings) or from the chat. Hector is open again when somebody unlocks it.
const TopicSetFault = "Hector9000/set_fault";
const TopicController = "Hector9000/status/controller";     // "online", "offline" (the broker says that)
const FAULT_KEY = "hector9000.fault";
const FAULT = {
    goneS: 60,              // the controller is away for this long: nobody can order. An update takes less.
    answerMs: 3000          // no answer to "out of order": an old backend, it only knows the lock
};
var fault = readSetting(FAULT_KEY);     // null, "told" by the backend or "waiting": it has not heard of it yet
var controllerGone = null;  // clock() when the controller went away
var controllerLost = false; // that is long ago
var faultTimer = null;

var serviceKnown = false;   // the backend knows the state: only it changes it
var poweredOff = false;
var powerWoken = 0;         // Date.now() of the last touch while switched off

function serviceArrived(payload) {
    let e = parseObject(payload);
    if (!e) return;
    if (e.fault) {
        setFault("told");
    } else if (fault === "waiting") {
        if (publish(TopicSetFault, '{"by":"display"}', false, 1)) {
            setFault("told");       // the answer says whether it counts
            expectFault();
        }
        return;
    } else if (faultTimer === null || e.state === "open") {
        setFault(null);
    }
    if (e.state === null) {     // nobody has decided since the backend knows about it: tell what is stored here
        publish(TopicSetService, outOfService ? "locked" : "open", false, 1);
        return;
    }
    if (!["open", "locked", "off"].includes(e.state)) return;
    serviceKnown = true;
    let off = e.state === "off";
    if (off && !poweredOff) powerWoken = 0;
    poweredOff = off;
    if (outOfService !== (e.state !== "open")) changeOutOfService(!outOfService);
    powerTick();
}

function changeOutOfService(on) {
    if (on && !live && MM_status === MM_State.RUNNING && DM_status !== DM_State.CLOSED) closeDrinkModal();
    applyOutOfService(on);
    saveSetting(OUT_OF_SERVICE_KEY, on ? "1" : "0");
    askGuest();                 // whoever comes after this is a new guest
    if (!broken()) showToast(t(on ? "deviceLocked" : "deviceUnlocked"), 3000);
}

// the button in the settings
function toggleOutOfService() {
    if (!serviceKnown || fault === "waiting") {
        if (outOfService) setFault(null);
        changeOutOfService(!outOfService);
    } else if (!publish(TopicSetService, outOfService ? "open" : "locked", false, 1)) {
        showToast(t("offline"), 3000);
    }
}

function broken() {
    return controllerLost || (outOfService && !!fault);
}

function setFault(state) {
    fault = state;
    saveSetting(FAULT_KEY, state || "");
    clearTimeout(faultTimer);
    faultTimer = null;
    applyFault();
}

// also when the language changes
function applyFault() {
    let on = broken(), came = on && !document.body.classList.contains("broken");
    document.body.classList.toggle("broken", on);
    document.getElementById("fault-but").classList.toggle("armed", outOfService && !!fault);
    document.getElementById("fault-label").innerText = t(outOfService && fault ? "faultOver" : "faultReport");
    if (came) {                 // nobody can go on with what is open
        stopSaver();
        stopDoom("fault");
        stopJoke();
        dropFilm();
        closeWizard();
    }
}

// the button in the settings
function toggleFault() {
    if (outOfService && fault) {
        toggleOutOfService();
        return;
    }
    if (publish(TopicSetFault, '{"by":"display"}', false, 1)) {
        expectFault();
    } else {                    // not connected: from now on here, the backend hears it as soon as it can
        setFault("waiting");
        if (!outOfService) changeOutOfService(true);
    }
    closeConfigModal();
}

function expectFault() {
    clearTimeout(faultTimer);
    faultTimer = setTimeout(function () {
        faultTimer = null;
        publish(TopicSetService, "locked", false, 1);
    }, FAULT.answerMs);
}

function controllerArrived(payload) {
    if (payload === "offline") {
        if (controllerGone === null) controllerGone = clock();
    } else {
        controllerGone = null;
    }
    controllerTick();
}

// Without the controller nobody can order and nobody can lock. The watchdog of the statistics tells the team.
function controllerTick() {
    let lost = controllerGone !== null && !live && !updateLocks() && (controllerLost || clock() - controllerGone >= FAULT.goneS * 1000);
    if (lost === controllerLost) return;
    controllerLost = lost;
    if (lost && MM_status === MM_State.RUNNING && DM_status !== DM_State.CLOSED) closeDrinkModal();
    applyFault();
}

setInterval(controllerTick, 1000);

function powerTick() {
    let awakeS = MM_status === MM_State.CLOSED ? POWER.darkS : POWER.menuS;
    let dark = poweredOff && !live && !pump && !doomOverlay && secondsSince(powerWoken) >= awakeS;
    if (dark && saver) stopSaver();
    let cover = document.getElementById("power-off");
    if (dark === !!cover) return;
    if (!dark) {
        cover.remove();
        return;
    }
    cover = document.createElement("div");
    cover.id = "power-off";
    document.body.appendChild(cover);
}

document.addEventListener("pointerdown", function () {
    if (!poweredOff) return;
    powerWoken = Date.now();
    setTimeout(powerTick, POWER.tapMs);
}, true);

setInterval(powerTick, 1000);

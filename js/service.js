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
var serviceKnown = false;   // the backend knows the state: only it changes it
var poweredOff = false;
var powerWoken = 0;         // Date.now() of the last touch while switched off

function serviceArrived(payload) {
    let e = parseObject(payload);
    if (!e) return;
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
    showToast(t(on ? "deviceLocked" : "deviceUnlocked"), 3000);
}

// the button in the settings
function toggleOutOfService() {
    if (!serviceKnown) {
        changeOutOfService(!outOfService);
    } else if (!publish(TopicSetService, outOfService ? "open" : "locked", false, 1)) {
        showToast(t("offline"), 3000);
    }
}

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

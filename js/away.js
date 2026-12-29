// Nobody there any more: what guests changed for themselves goes back to normal for the next ones.
// German and the standard colours again, and the LED strip on again: both the mode "off" or "idle" (settings) and the lightning
// button in the header, which stops the blinking and the bell, stay stored otherwise, even after a reboot.
// What the team decided stays: lock of the device, alcohol, amounts.

const AWAY = {              // an object, so that tests can shorten the time
    resetS: 5 * 60          // nobody touched the display and no drink was made for this long
};
var awayBusy = 0;           // when Hector was last seen working

function awayTick() {
    if (live || machineBusy || pump || doomOverlay) {
        awayBusy = Date.now();
        return;
    }
    if (Math.min(secondsIdle(), secondsSince(awayBusy)) < AWAY.resetS) return;
    // Every message ends the LED party for a moment, so only what is different is sent.
    if (lang !== LANGUAGES[0].id && MM_status === MM_State.CLOSED) applyLanguage(LANGUAGES[0].id);   // not half of an open window
    if (outOfService) return;   // closed: whoever locked it may want the strip dark as well
    if (["idle", "off"].includes(LED_MODES[ledIndex])) applyLedMode(0);
    if (calm) applyCalm(false);
    resetTheme();
}

setInterval(awayTick, 1000);

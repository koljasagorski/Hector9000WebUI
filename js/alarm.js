// Locked in the settings ("Please come back later!") and somebody taps on the display anyway: the first
// touch does nothing special, the second one lets the whole LED strip flash red once and rings the bell.
// On purpose also with the strip or its blinking switched off. The way into the settings stays silent,
// and so does everything while Hector is out of order: then hands are at the machine, also at the bell.

const ALARM = {             // an object, so that tests can change the times
    withinMs: 5000,         // the second touch counts for this long after the first
    pauseMs: 3000           // at most one alarm in this time: the bell is a servo, and red must not flicker
};
var alarmTouch = null;      // clock() of the first touch
var alarmLast = -ALARM.pauseMs;

function alarmTap(e) {
    if (!e.isPrimary) return;                       // a second finger is no second touch
    if (!outOfService || broken() || poweredOff || MM_status !== MM_State.CLOSED || live || machineBusy || pump || doomOverlay
        || e.target.closest("#config-but, #secret-exit")) {
        alarmTouch = null;
        return;
    }
    let now = clock();
    if (alarmTouch === null || now - alarmTouch > ALARM.withinMs) {
        alarmTouch = now;
        return;
    }
    alarmTouch = null;                              // the next touch is a first one again
    if (now - alarmLast < ALARM.pauseMs || now - bellRung < BELL_PAUSE_MS) return;
    alarmLast = bellRung = now;
    publish(TopicLED + "alarm", "once");
    publish(TopicRing, "manual");
}

document.addEventListener("pointerdown", alarmTap, true);

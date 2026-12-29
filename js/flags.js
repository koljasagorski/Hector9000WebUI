// The flags behind the languages, on the first question and in the language menu: a switch in the settings, off
// unless somebody switches it on. Stored in the browser like the lock of alcohol, so a restart, an update and the
// pause after a guest (js/away.js) leave it alone. The colours themselves are in css/congress.css (".flags").

Object.assign(TEXT.de, {flagsOn: "Länderflaggen: an", flagsOff: "Länderflaggen: aus", d_flags: "Zeigt Flaggen und Farben hinter den Sprachen"});
Object.assign(TEXT.en, {flagsOn: "Flags: on", flagsOff: "Flags: off", d_flags: "Shows flags and colours behind the languages"});
Object.assign(TEXT.es, {flagsOn: "Banderas: sí", flagsOff: "Banderas: no", d_flags: "Muestra banderas y colores detrás de los idiomas"});
Object.assign(TEXT.it, {flagsOn: "Bandiere: sì", flagsOff: "Bandiere: no", d_flags: "Mostra bandiere e colori dietro le lingue"});
Object.assign(TEXT.nl, {flagsOn: "Vlaggen: aan", flagsOff: "Vlaggen: uit", d_flags: "Toont vlaggen en kleuren achter de talen"});
Object.assign(TEXT.tr, {flagsOn: "Bayraklar: açık", flagsOff: "Bayraklar: kapalı", d_flags: "Dillerin arkasında bayrakları ve renkleri gösterir"});
Object.assign(TEXT.hi, {flagsOn: "झंडे: चालू", flagsOff: "झंडे: बंद", d_flags: "भाषाओं के पीछे झंडे और रंग दिखाता है"});
Object.assign(TEXT.la, {flagsOn: "Vexilla: ita", flagsOff: "Vexilla: non", d_flags: "Vexilla et colores post linguas ostendit"});
Object.assign(TEXT.eo, {flagsOn: "Flagoj: jes", flagsOff: "Flagoj: ne", d_flags: "Montras flagojn kaj kolorojn malantaŭ la lingvoj"});

const FLAGS_KEY = "hector9000.flags";
var flags = readSetting(FLAGS_KEY) === "1";

function applyFlags(on) {
    flags = on;
    document.documentElement.classList.toggle("flags", on);
    document.getElementById("flags-label").innerText = t(on ? "flagsOn" : "flagsOff");
}

function toggleFlags() {
    applyFlags(!flags);
    saveSetting(FLAGS_KEY, flags ? "1" : "0");
    tellFlags();
}

// The web interface asks and switches as well: "1" or "0", "?" only asks. The answer is what counts now.
const TopicFlags = "Hector9000/set_flags";

function tellFlags() {
    publish(TopicFlags + "/return", flags ? "1" : "0", false, 1);
}

function flagsAsked(payload) {
    if (!["1", "0", "?"].includes(payload)) return;
    if (payload !== "?" && (payload === "1") !== flags) toggleFlags(); else tellFlags();
}

document.addEventListener("DOMContentLoaded", function () {
    applyFlags(flags);
});

// The settings: buttons as large as the drinks, six on a page, and below each name one sentence that
// tells what the button does. Buttons the backend does not offer (class "inv") take no place.
// Before js/simple.js, which starts as a copy of the German texts.

const SETTINGS_PER_PAGE = 6;

const SETTINGS_TEXT = {
    de: {
        d_bottles: "Flaschenplätze ansehen, tauschen und einzeln pumpen", d_bell: "Läutet die Glocke einmal",
        d_dry: "Pumpt die Schläuche leer", d_clean: "Spült alle Schläuche durch",
        d_stopAll: "Hält Pumpe und Ventile sofort an", d_closeValves: "Macht alle Ventile zu, nichts läuft mehr",
        d_openValves: "Macht alle Ventile auf, etwa zum Entleeren", d_color: "Wechselt die Farben des Displays",
        d_led: "Wechselt, wie die LEDs leuchten", d_reload: "Lädt die Oberfläche neu",
        d_reboot: "Startet den Raspberry Pi neu", d_service: "Sperrt das Display für Gäste, bis du es hier entsperrst",
        d_fault: "Sperrt Hector und sagt der Technik im Chat Bescheid",
        d_alcohol: "Schaltet Drinks mit Alkohol aus oder ein", d_glass: "Die Waage prüft vor dem Mixen, ob ein leeres Glas dasteht",
        d_cupStop: "Stoppt die Pumpe, wenn das Gewicht plötzlich springt", d_scale: "Gewicht live sehen, auf null setzen, eichen",
        d_amounts: "Ändert, wie viel Alkohol in jedem Cocktail ist", d_own: "Eigene Cocktails anlegen, ändern und löschen",
        d_stats: "Zeigt, wie viele Cocktails Hector gemacht hat", d_update: "Holt sofort die neueste Version"
    },
    en: {
        d_bottles: "See, swap and pump the bottle positions", d_bell: "Rings the bell once",
        d_dry: "Pumps the hoses empty", d_clean: "Flushes all hoses",
        d_stopAll: "Stops pump and valves at once", d_closeValves: "Shuts all valves, nothing flows",
        d_openValves: "Opens all valves, e.g. to drain", d_color: "Changes the colours of the display",
        d_led: "Changes how the LEDs light up", d_reload: "Reloads the interface",
        d_reboot: "Restarts the Raspberry Pi", d_service: "Locks the display for guests until you unlock it here",
        d_fault: "Locks Hector and tells the team in the chat",
        d_alcohol: "Turns drinks with alcohol off or on", d_glass: "The scale checks for an empty glass before mixing",
        d_cupStop: "Stops the pump when the weight suddenly jumps", d_scale: "See the weight live, set to zero, calibrate",
        d_amounts: "Changes how much alcohol is in each cocktail", d_own: "Create, change and delete your own cocktails",
        d_stats: "Shows how many cocktails Hector has made", d_update: "Fetches the newest version at once"
    },
    es: {
        d_bottles: "Ver, cambiar y bombear cada botella", d_bell: "Toca la campana una vez",
        d_dry: "Vacía los tubos bombeando", d_clean: "Enjuaga todos los tubos",
        d_stopAll: "Para la bomba y las válvulas al instante", d_closeValves: "Cierra todas las válvulas, no sale nada",
        d_openValves: "Abre todas las válvulas, p. ej. para vaciar", d_color: "Cambia los colores de la pantalla",
        d_led: "Cambia cómo se iluminan los LED", d_reload: "Vuelve a cargar la interfaz",
        d_reboot: "Reinicia la Raspberry Pi", d_service: "Bloquea la pantalla para invitados hasta que la desbloquees aquí",
        d_fault: "Bloquea a Hector y avisa al equipo en el chat",
        d_alcohol: "Apaga o enciende las bebidas con alcohol", d_glass: "La balanza comprueba si hay un vaso vacío antes de mezclar",
        d_cupStop: "Para la bomba si el peso salta de golpe", d_scale: "Ver el peso en vivo, poner a cero, calibrar",
        d_amounts: "Cambia cuánto alcohol lleva cada cóctel", d_own: "Crear, cambiar y borrar cócteles propios",
        d_stats: "Muestra cuántos cócteles ha hecho Hector", d_update: "Descarga enseguida la versión más nueva"
    },
    it: {
        d_bottles: "Vedere, cambiare e pompare ogni bottiglia", d_bell: "Suona la campana una volta",
        d_dry: "Svuota i tubi pompando", d_clean: "Risciacqua tutti i tubi",
        d_stopAll: "Ferma subito pompa e valvole", d_closeValves: "Chiude tutte le valvole, non esce nulla",
        d_openValves: "Apre tutte le valvole, ad es. per svuotare", d_color: "Cambia i colori dello schermo",
        d_led: "Cambia come si accendono i LED", d_reload: "Ricarica l'interfaccia",
        d_reboot: "Riavvia il Raspberry Pi", d_service: "Blocca lo schermo per gli ospiti finché non lo sblocchi qui",
        d_fault: "Blocca Hector e avvisa la squadra nella chat",
        d_alcohol: "Spegne o accende i drink con alcol", d_glass: "La bilancia controlla se c'è un bicchiere vuoto prima di mescolare",
        d_cupStop: "Ferma la pompa se il peso salta all'improvviso", d_scale: "Peso dal vivo, azzerare, calibrare",
        d_amounts: "Cambia quanto alcol c'è in ogni cocktail", d_own: "Creare, cambiare e cancellare cocktail propri",
        d_stats: "Mostra quanti cocktail ha fatto Hector", d_update: "Scarica subito la versione più nuova"
    },
    nl: {
        d_bottles: "Flesplaatsen bekijken, wisselen en los pompen", d_bell: "Luidt de bel één keer",
        d_dry: "Pompt de slangen leeg", d_clean: "Spoelt alle slangen door",
        d_stopAll: "Stopt pomp en kleppen meteen", d_closeValves: "Sluit alle kleppen, er loopt niets meer",
        d_openValves: "Opent alle kleppen, bijv. om leeg te laten lopen", d_color: "Wisselt de kleuren van het scherm",
        d_led: "Wisselt hoe de leds branden", d_reload: "Laadt de interface opnieuw",
        d_reboot: "Start de Raspberry Pi opnieuw", d_service: "Vergrendelt het scherm voor gasten tot je het hier ontgrendelt",
        d_fault: "Vergrendelt Hector en meldt het in de chat",
        d_alcohol: "Zet drankjes met alcohol uit of aan", d_glass: "De weegschaal kijkt vóór het mixen of er een leeg glas staat",
        d_cupStop: "Stopt de pomp als het gewicht plotseling springt", d_scale: "Gewicht live zien, op nul zetten, ijken",
        d_amounts: "Verandert hoeveel alcohol in elke cocktail zit", d_own: "Eigen cocktails maken, wijzigen en wissen",
        d_stats: "Toont hoeveel cocktails Hector heeft gemaakt", d_update: "Haalt meteen de nieuwste versie op"
    },
    tr: {
        d_bottles: "Şişe yerlerini gör, değiştir ve tek tek pompala", d_bell: "Zili bir kez çalar",
        d_dry: "Hortumları pompalayıp boşaltır", d_clean: "Bütün hortumları yıkar",
        d_stopAll: "Pompayı ve vanaları hemen durdurur", d_closeValves: "Bütün vanaları kapatır, hiçbir şey akmaz",
        d_openValves: "Bütün vanaları açar, örneğin boşaltmak için", d_color: "Ekranın renklerini değiştirir",
        d_led: "LED'lerin nasıl yanacağını değiştirir", d_reload: "Arayüzü yeniden yükler",
        d_reboot: "Raspberry Pi'yi yeniden başlatır", d_service: "Sen burada açana kadar ekranı misafirlere kilitler",
        d_fault: "Hector'u kilitler ve ekibe sohbetten haber verir",
        d_alcohol: "Alkollü içecekleri kapatır veya açar", d_glass: "Terazi, karıştırmadan önce boş bardak var mı diye bakar",
        d_cupStop: "Ağırlık aniden sıçrarsa pompayı durdurur", d_scale: "Ağırlığı canlı gör, sıfırla, ayarla",
        d_amounts: "Her kokteyldeki alkol miktarını değiştirir", d_own: "Kendi kokteyllerini ekle, değiştir ve sil",
        d_stats: "Hector'un kaç kokteyl yaptığını gösterir", d_update: "En yeni sürümü hemen indirir"
    },
    hi: {
        d_bottles: "बोतलों की जगह देखें, बदलें और अलग-अलग पंप करें", d_bell: "घंटी एक बार बजाता है",
        d_dry: "पाइपों को पंप करके खाली करता है", d_clean: "सभी पाइपों को धोता है",
        d_stopAll: "पंप और वाल्व तुरंत रोकता है", d_closeValves: "सभी वाल्व बंद करता है, कुछ नहीं बहता",
        d_openValves: "सभी वाल्व खोलता है, जैसे खाली करने के लिए", d_color: "स्क्रीन के रंग बदलता है",
        d_led: "एलईडी के जलने का तरीका बदलता है", d_reload: "इंटरफ़ेस दोबारा लोड करता है",
        d_reboot: "रास्पबेरी पाई को फिर से चालू करता है", d_service: "मेहमानों के लिए स्क्रीन लॉक करता है, जब तक आप यहाँ न खोलें",
        d_fault: "Hector को लॉक करता है और टीम को चैट में बताता है",
        d_alcohol: "शराब वाले ड्रिंक बंद या चालू करता है", d_glass: "मिलाने से पहले तराज़ू देखता है कि खाली गिलास रखा है या नहीं",
        d_cupStop: "वज़न अचानक उछले तो पंप रोकता है", d_scale: "वज़न लाइव देखें, शून्य करें, कैलिब्रेट करें",
        d_amounts: "हर कॉकटेल में शराब की मात्रा बदलता है", d_own: "अपने कॉकटेल बनाएँ, बदलें और हटाएँ",
        d_stats: "दिखाता है कि Hector ने कितने कॉकटेल बनाए", d_update: "सबसे नया संस्करण तुरंत लाता है"
    },
    la: {
        d_bottles: "Loca lagoenarum vide, muta, singulas hauri", d_bell: "Campanam semel pulsat",
        d_dry: "Tubos hauriendo vacuat", d_clean: "Omnes tubos eluit",
        d_stopAll: "Antliam et valvulas statim sistit", d_closeValves: "Omnes valvulas claudit, nihil fluit",
        d_openValves: "Omnes valvulas aperit, ut tubi vacuentur", d_color: "Colores tabulae mutat",
        d_led: "Modum lucernarum mutat", d_reload: "Paginam iterum arcessit",
        d_reboot: "Raspberry Pi iterum incipit", d_service: "Tabulam hospitibus claudit, donec hic aperias",
        d_fault: "Hectorem claudit et sodales in colloquio monet",
        d_alcohol: "Potiones cum alcohole vetat aut permittit", d_glass: "Libra ante mixtionem spectat, num poculum vacuum adsit",
        d_cupStop: "Antliam sistit, si pondus subito salit", d_scale: "Pondus vivum videre, ad nihilum redigere, corrigere",
        d_amounts: "Mutat, quantum alcoholis cuique potioni insit", d_own: "Potiones proprias crea, muta, dele",
        d_stats: "Ostendit, quot potiones Hector fecerit", d_update: "Versionem novissimam statim arcessit"
    },
    eo: {
        d_bottles: "Vidi, ŝanĝi kaj unuope pumpi la botellokojn", d_bell: "Sonorigas la sonorilon unufoje",
        d_dry: "Pumpas la tubojn malplenaj", d_clean: "Tralavas ĉiujn tubojn",
        d_stopAll: "Tuj haltigas pumpilon kaj valvojn", d_closeValves: "Fermas ĉiujn valvojn, nenio fluas",
        d_openValves: "Malfermas ĉiujn valvojn, ekz. por malplenigi", d_color: "Ŝanĝas la kolorojn de la ekrano",
        d_led: "Ŝanĝas, kiel la LED-oj lumas", d_reload: "Reŝargas la interfacon",
        d_reboot: "Restartigas la Raspberry Pi", d_service: "Ŝlosas la ekranon por gastoj, ĝis vi malŝlosos ĝin ĉi tie",
        d_fault: "Ŝlosas Hectoron kaj informas la teamon en la babilejo",
        d_alcohol: "Malŝaltas aŭ ŝaltas trinkaĵojn kun alkoholo", d_glass: "La pesilo kontrolas antaŭ la miksado, ĉu malplena glaso staras tie",
        d_cupStop: "Haltigas la pumpilon, se la pezo subite saltas", d_scale: "Vidi la pezon vive, nuligi, ĝustigi",
        d_amounts: "Ŝanĝas, kiom da alkoholo estas en ĉiu koktelo", d_own: "Krei, ŝanĝi kaj forigi proprajn koktelojn",
        d_stats: "Montras, kiom da kokteloj Hector faris", d_update: "Tuj prenas la plej novan version"
    }
};

Object.keys(SETTINGS_TEXT).forEach(function (id) {
    Object.assign(TEXT[id], SETTINGS_TEXT[id]);
});

var settingsPage = 0;

// the buttons that are there, in the order of the page
function settingsButtons() {
    return Array.from(document.getElementById("CM_grid").children).filter(function (b) {
        return !b.classList.contains("inv");
    });
}

// Shows one page of the buttons. The others are hidden by their style, because their class is written
// by whoever owns the button (armed, inv).
function showSettingsPage(number) {
    let shown = settingsButtons();
    let pages = Math.max(1, Math.ceil(shown.length / SETTINGS_PER_PAGE));
    settingsPage = Math.min(Math.max(number, 0), pages - 1);
    Array.from(document.getElementById("CM_grid").children).forEach(function (b) {
        let at = shown.indexOf(b);
        b.style.display = at >= 0 && Math.floor(at / SETTINGS_PER_PAGE) === settingsPage ? "" : "none";
    });
    document.getElementById("mod-config").classList.toggle("one-settings-page", pages < 2);
    document.getElementById("CM_dots").innerHTML = Array.from({length: pages}, function (x, i) {
        return i === settingsPage ? '<i class="now"></i>' : "<i></i>";
    }).join("");
    document.getElementById("CM_number").innerText = (settingsPage + 1) + " / " + pages;
}

// after the last page comes the first one again, as with the drinks
function turnSettings(step) {
    let pages = Math.max(1, Math.ceil(settingsButtons().length / SETTINGS_PER_PAGE));
    resetReboot();      // a button waiting for its second tap would wait unseen
    resetUpdate();
    showSettingsPage((settingsPage + step + pages) % pages);
}

function settingsVisible() {
    return !document.getElementById("mod-config").classList.contains("inv");
}

// A button comes or goes (the backend tells what it can do): the pages are counted again. And the window
// is nearly as large as the screen while the buttons are shown.
document.addEventListener("DOMContentLoaded", function () {
    new MutationObserver(function () {
        showSettingsPage(settingsPage);
    }).observe(document.getElementById("CM_grid"), {attributes: true, attributeFilter: ["class"], subtree: true});
    new MutationObserver(function () {
        document.getElementById("mainModal").classList.toggle("wide", settingsVisible());
    }).observe(document.getElementById("mod-config"), {attributes: true, attributeFilter: ["class"]});
    showSettingsPage(0);
});

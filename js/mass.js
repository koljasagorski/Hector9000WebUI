// Biblical Hebrew and ancient Greek, both for fun (js/nerds.js): the whole order runs like a
// church service, from the entrance to "go in peace". Hardly any guest reads these languages, so every old
// text has a German or English one below it, and that one says what a tap does.
// Most of the old texts are short quotations from the Hebrew Bible, the Septuagint, the New Testament or the
// Greek liturgy. The joke is the solemn tone: no name of God, no Jewish prayers, no words of the consecration.
// Age, errors, the cup and the red button stay as they are (LEET_NOT), as in all languages for fun.

// [German, English, Hebrew, Greek]; without the last two there is only the readable text
const MASS = {
    // entrance
    loading: ["Versammelt euch …", "Gather together …", "הִקָּבְצוּ", "Συνάχθητε"],
    rite_alcohol: ["Einzug: Friede sei mit euch!", "Entrance: Peace be with you!", "שָׁלוֹם לָכֶם", "Εἰρήνη πᾶσιν"],
    askAlcohol: ["Was suchst du, durstige Seele?", "What do you seek, thirsty soul?", "מַה־תְּבַקֵּשׁ", "Τί ζητεῖτε;"],
    withAlcohol: ["Mit Alkohol und mit deinem Geiste", "With alcohol and with thy spirit", "יַיִן וְשֵׁכָר", "Οἶνος καὶ σίκερα"],
    withoutAlcohol: ["Ohne Alkohol, selig die Nüchternen", "Without alcohol, blessed are the sober", "מַיִם חַיִּים", "Ὕδωρ ζῶν"],
    // confession: the question itself is the plain one
    rite_age: ["Bekenntnis: Sprecht die Wahrheit!", "Confession: Speak the truth!", "דַּבְּרוּ אֱמֶת", "Λαλεῖτε ἀλήθειαν"],
    // the confessional: "What shall we drink?" is Exodus 15:24
    wizard: ["Was sollen wir trinken? Zur Beichte!", "What shall we drink? To confession!", "מַה־נִּשְׁתֶּה", "Τί πιόμεθα;"],
    wizardOf: ["Beichtfrage {n} von {all}", "Confession {n} of {all}"],
    wizardAny: ["Egal, alles ist eitel", "Don't care, all is vanity", "הַכֹּל הָבֶל", "Τὰ πάντα ματαιότης"],
    wizardBack: ["Zurück", "Back", "שׁוּב", "Ἐπίστρεψον"],
    wizardMenu: ["Alle Getränke", "All drinks", "הַכֹּל", "Πάντα"],
    wizardAgain: ["Nochmal beichten", "Confess again", "עוֹד", "Πάλιν"],
    wizardResult: ["Siehe, das passt zu dir", "Behold, made for you", "הִנֵּה", "Ἰδού"],
    wizardBest: ["Auserwählt", "The chosen one"],
    wizSweet: ["Liebst du das Süße?", "Do you love sweet things?", "הֲתֶאֱהַב מָתוֹק", "Φιλεῖς τὸ γλυκύ;"],
    wizSweetYes: ["Süßer als Honig", "Sweeter than honey", "מָתוֹק מִדְּבַשׁ", "Γλυκύτερον μέλιτος"],
    wizSweetNo: ["Lieber herb", "Rather bitter", "מַר", "Πικρόν"],
    wizFizzy: ["Soll es sprudeln?", "Shall it sparkle?", "הֲיֶחְמַר הַיַּיִן", "Ἀφρίζει ὁ οἶνος;"],
    wizFizzyYes: ["Mit Sprudel, es schäume", "Sparkling, let it foam", "יֶחְמַר", "Ἀφριζέτω"],
    wizFizzyNo: ["Ohne Sprudel, stille Wasser", "Still waters", "מֵי מְנֻחוֹת", "Ὕδωρ ἀναπαύσεως"],
    wizStrong: ["Wie stark soll es sein?", "How strong shall it be?", "מַה־כֹּחוֹ", "Πόσον ἰσχύει;"],
    wizStrongYes: ["Stark wie Samson", "Strong as Samson", "כְּשִׁמְשׁוֹן", "Ὡς Σαμψών"],
    wizStrongNo: ["Mild wie ein Lamm", "Mild as a lamb", "כְּכֶבֶשׂ", "Ὡς ἀρνίον"],
    wizAwake: ["Soll es wach machen, Faulpelz?", "Shall it wake you, sluggard?", "עַד־מָתַי תִּשְׁכָּב", "Ἕως τίνος κατάκεισαι;"],
    wizAwakeYes: ["Wachet! Mit Koffein", "Watch! With caffeine", "עוּרָה", "Γρηγορεῖτε"],
    wizAwakeNo: ["Ruhet! Ohne Koffein", "Rest! No caffeine", "נוּחוּ", "Ἀναπαύεσθε"],
    wizSpirit: ["Welcher Geist soll es sein?", "Which spirit shall it be?", "אֵי־זֶה רוּחַ", "Ποῖον πνεῦμα;"],
    // reading
    ingredients: ["Lesung der Zutaten", "Reading: ingredients", "הַקְשִׁיבוּ", "Πρόσσχωμεν"],
    tasteTitle: ["Kostet und seht", "Taste and see", "טַעֲמוּ וּרְאוּ", "Γεύσασθε καὶ ἴδετε"],
    back: ["Kehre um! (Zurück)", "Repent! (Back)", "שׁוּבוּ", "Μετανοεῖτε"],
    order: ["Amen! (Bestellen)", "Amen! (Order)", "אָמֵן", "Ἀμήν"],
    askDrunk: ["Bist du betrunken? Bekenne!", "Are you drunk? Confess!", "הֲשִׁכּוֹר אַתָּה", "Μεθύεις;"],
    // a riddle for the guests (Judges 14:12), "you have spoken well" (Exodus 10:29) and "rightly answered" (Luke 10:28)
    mathAsk: ["Löse dieses Rätsel, um fortzufahren", "Solve this riddle to continue", "אָחוּדָה־נָּא לָכֶם חִידָה", "Πρόβλημα ὑμῖν προβάλλομαι"],
    mathRight: ["Richtig!", "Correct!", "כֵּן דִּבַּרְתָּ", "Ὀρθῶς ἀπεκρίθης"],
    sorry: ["Mea culpa!", "Mea culpa!", "סְלַח־נָא", "Συγγνώμην ἔχε"],
    // after "order": intercessions, praise, offertory
    rite_ice: ["Fürbitten: Erbarme dich unser!", "Intercessions: Have mercy on us!", "חָנֵּנוּ", "Κύριε, ἐλέησον"],
    askIce: ["Ist schon Eis im Becher?", "Is there ice in your cup already?", "הֲיֵשׁ קֶרַח בַּכּוֹס", "Ἔστι κρύσταλλος ἐν τῷ ποτηρίῳ;"],
    ice_yes: ["Ja, Amen", "Yes, amen", "אָמֵן", "Ἀμήν"],
    ice_no: ["Nein, noch nicht", "No, not yet", "אַיִן", "Οὔπω"],
    rite_wantIce: ["Lobpreis: Frost und Hitze!", "Praise: Cold and heat!", "קֹר וָחֹם", "Ψῦχος καὶ καῦμα"],
    askWantIce: ["Begehrst du Eis?", "Do you desire ice?", "הֲתַחְפֹּץ בְּקֶרַח", "Θέλεις κρύσταλλον;"],
    wantIce_yes: ["Ja, so sei es", "Yes, so be it", "יְהִי־כֵן", "Γένοιτο"],
    wantIce_no: ["Nein, ich faste", "No, I am fasting", "צַמְתִּי", "Νηστεύω"],
    rite_putIce: ["Gabenbereitung: Bringt eure Gaben!", "Offertory: Bring your gifts!", "שְׂאוּ מִנְחָה", "Ἄρατε θυσίας"],
    putIce: ["Gib jetzt bitte Eis in deinen Becher", "Please put ice into your cup now", "שִׂים קֶרַח בַּכּוֹס", "Βάλε κρύσταλλον εἰς τὸ ποτήριον"],
    iceDone: ["Es ist getan", "It is done", "עָשִׂיתִי", "Πεποίηκα"],
    // examination, for whoever wants it (js/silly.js): vanity of vanities, and nothing new under the sun (Ecclesiastes 1)
    rite_silly: ["Prüfung: Erforsche mich!", "Examination: Search me!", "חָקְרֵנִי", "Δοκίμασόν με"],
    sillyAsk: ["Begehrst du weitere nutzlose Fragen?", "Do you desire more useless questions?", "הֲבֵל הֲבָלִים", "Ματαιότης ματαιοτήτων"],
    sillySkip: ["Genug! (Alle Fragen überspringen)", "Enough! (Skip all questions)", "רַב־לָךְ", "Ἀρκεῖ"],
    silly_yes: ["Ja, Amen", "Yes, amen", "אָמֵן", "Ἀμήν"],
    silly_no: ["Nein, wahrlich", "No, verily", "לֹא", "Οὔ"],
    sillyWater: ["Hast du heute schon Wasser getrunken?", "Have you drunk water today?", "הֲשָׁתִיתָ מַיִם", "Ἔπιες ὕδωρ;"],
    sillyMate: ["Mate zählt", "Mate counts", "גַּם־זֶה מַיִם", "Καὶ τοῦτο ὕδωρ"],
    sillyTabs: ["Tabs oder Spaces? Wähle!", "Tabs or spaces? Choose!", "בַּחֲרוּ לָכֶם", "Ἐκλέξασθε"],
    sillyWrong: ["Falsch. Du irrst!", "Wrong. You err!", "נִסְכַּלְתָּ", "Πλανᾶσθε"],
    sillyRobot: ["Bist du ein Roboter?", "Are you a robot?", "הֲגֹלֶם אַתָּה", "Αὐτόματος εἶ;"],
    sillyFriend: ["Bruder!", "Brother!", "אָחִי", "Ἀδελφέ"],
    sillyPity: ["Wehe! Wie schade.", "Woe! What a pity.", "אוֹי", "Οὐαί"],
    sillyBackup: ["Ist dein Backup aktuell?", "Is your backup up to date?", "הֲשָׁמַרְתָּ", "Ἐτήρησας;"],
    sillyWhich: ["Welches Backup?", "What backup?", "לֹא יָדַעְתִּי", "Οὐκ οἶδα"],
    sillyTerms: ["Hast du die AGB gelesen?", "Have you read the terms?", "הֲקָרָאתָ", "Οὐκ ἀνέγνωτε;"],
    sillyLie: ["Ich lüge", "I am lying", "כִּזַּבְתִּי", "Ἐψευσάμην"],
    sillySleep: ["Wann hast du zuletzt geschlafen?", "When did you last sleep?", "מָתַי יָשַׁנְתָּ", "Πότε ἐκοιμήθης;"],
    sillyToday: ["Heute", "Today", "הַיּוֹם", "Σήμερον"],
    sillyDns: ["Ist es DNS?", "Is it DNS?", "הֲזֶה הוּא", "Μήτι οὗτός ἐστιν;"],
    sillyAlways: ["Es ist immer DNS", "It is always DNS", "לְעוֹלָם", "Εἰς τὸν αἰῶνα"],
    sillyPine: ["Gehört Ananas in den Cocktail?", "Does pineapple belong in a cocktail?", "הֲטוֹב הַפְּרִי", "Καλὸς ὁ καρπός;"],
    sillyPump: ["Wer Ohren hat: Die Pumpe hört mit.", "He that has ears: the pump is listening.", "הַאֲזִינוּ", "Ὁ ἔχων ὦτα ἀκουέτω"],
    sillyLess: ["Soll ich nächstes Mal weniger fragen?", "Shall I ask less next time?", "הַאֶחְדַּל", "Παύσωμαι;"],
    sillyNoted: ["Notiert und gelöscht.", "Noted and deleted.", "מָחִיתִי", "Ἀπήλειψα"],
    sillyReal: ["Ist auch das eine nutzlose Frage?", "Is this, too, a useless question?", "הֲגַם־זֶה הָבֶל", "Καὶ τοῦτο ματαιότης;"],
    sillyMore: ["Möchtest du noch mehr nutzlose Fragen?", "Would you like even more useless questions?", "הַעוֹד", "Ἔτι;"],
    sillyThanks: ["Danke, das hat nichts verändert.", "Thanks, that changed nothing.", "אֵין כָּל־חָדָשׁ", "Οὐκ ἔστιν πᾶν πρόσφατον"],
    // the change of the ingredients: "with an outstretched arm", "she has mixed her wine" (Proverbs 9:2)
    waiting: ["Stille …", "Silence …", "הַס", "Σιγησάτω"],
    armOut: ["Der Arm streckt sich aus", "The arm is stretched out", "זְרוֹעַ נְטוּיָה", "Βραχίων ὑψηλός"],
    mixing: ["Die Wandlung …", "The transformation …", "מָסְכָה יֵינָהּ", "Ἐκέρασε τὸν οἶνον"],
    armIn: ["Der Arm kehrt heim", "The arm returns", "וַיָּשֶׁב יָדוֹ", "Ἐπέστρεψε τὴν χεῖρα"],
    done: ["Fertig! Halleluja!", "Done! Hallelujah!"],
    cheers: ["Und siehe, es war sehr gut. Zum Wohl!", "And behold, it was very good. Cheers!", "וְהִנֵּה־טוֹב מְאֹד", "Καὶ ἰδοὺ καλὰ λίαν"],
    // collection and dismissal
    cost: ["Kollekte, Vorschlag", "Collection, suggested"],
    donate: ["Kollekte: bar oder digital", "Collection: cash or digital"],
    thanks: ["Danke für deine Spende! Gehe hin in Frieden.", "Thank you for your donation! Go in peace.", "לֵךְ לְשָׁלוֹם", "Πορεύου εἰς εἰρήνην"],
    close: ["Schließen", "Close", "סְגֹר", "Ἀπόκλεισον"],
    blueMessage: ["Dein Drink ist fertig. Hector ruht kurz, wie am siebten Tag.", "Your drink is ready. Hector rests for a moment, as on the seventh day."],
    emptyBanner: ["Leer", "Empty", "רֵיק", "Κενόν"],
    allEmpty: ["Fastenzeit! Gerade ist nichts verfügbar", "Lent! Nothing is available right now"]
};
const MASS_LANGS = {hbo: 2, grc: 3};    // where their old text is in MASS

Object.keys(MASS_LANGS).forEach(function (id) {
    TEXT[id] = {langName: {hbo: ["Althebräisch", "Biblical Hebrew", "עִבְרִית"], grc: ["Altgriechisch", "Ancient Greek", "Ἑλληνιστί"]}[id]};
    for (const key in MASS) {
        TEXT[id][key] = MASS[key].slice(0, 2).concat(MASS[key][MASS_LANGS[id]] || []);
    }
});

// The old text as HTML, "" if there is none. Only this part runs from right to left in Hebrew: the page, its
// arrows and the red button stay where they are for everybody else.
function oldHtml(key, id) {
    id = id || lang;
    let text = id in MASS_LANGS && TEXT[id][key] ? TEXT[id][key][2] : "";
    return text ? '<span class="old" lang="' + id + '"' + (id === "hbo" ? ' dir="rtl"' : "") + ">" + escapeHtml(text) + "</span>" : "";
}

// t() as HTML, with the old text above it
function textHtml(key) {
    let old = oldHtml(key);
    return old ? old + '<span class="now">' + escapeHtml(t(key)) + "</span>" : escapeHtml(t(key));
}

// An element with data-text. data-own: a text for this place alone, if the language has one ("yes" to the ice).
function fillText(e) {
    let key = TEXT[lang][e.dataset.own] !== undefined ? e.dataset.own : e.dataset.text;
    if (oldHtml(key)) e.innerHTML = textHtml(key); else e.innerText = t(key);
}

// which part of the service a question to the guest belongs to (js/guest.js)
function renderRite() {
    [["guest-rite", guestQuestion], ["ice-rite", iceQuestion], ["silly-rite", sillyQuestion ? "silly" : null]].forEach(function (e) {
        let key = "rite_" + e[1];
        document.getElementById(e[0]).innerHTML = TEXT[lang][key] ? textHtml(key) : "";
    });
}

// The line below the status of a drink: hint is what it says in the other languages, errors come first.
function riteHint(hint) {
    if (!(lang in MASS_LANGS)) return "";
    if (live.state === "done") return live.abortWanted ? "" : textHtml("cheers");
    if (hint) return "";
    if (live.state === "wait") return oldHtml("waiting");
    if (live.state !== "run") return "";
    return live.phase === "arm_out" ? oldHtml("armOut") : live.phase === "arm_in" ? oldHtml("armIn") : live.phase === "pour" || live.phase === "poured" ? textHtml("mixing") : "";
}

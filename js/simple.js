// "Einfache Sprache": German for people who are learning it or find reading hard. Short sentences, common
// words, one thing per sentence, the same word for the same thing ("Becher", "Getränk"), no irony. It is not
// "Leichte Sprache": that has fixed rules and is checked by the people it is made for.
// Last script of the page, because it starts as a copy of all German texts: what only the team reads
// (settings, bottles, statistics) stays as it is, and a new German text is there at once.

TEXT[SIMPLE] = Object.assign({}, TEXT.de, {
    langName: "Einfache Sprache", langTitle: "Andere Sprache wählen",
    loading: "Die Getränke kommen gleich", ingredients: "Das ist drin", back: "Zurück", order: "Bestellen",
    // with or without alcohol
    askAlcohol: "Was möchtest du trinken?", askAge: "Bist du 18 Jahre alt oder älter?",
    freeOnly: "Alle Getränke hier sind ohne Alkohol.", freeChange: "Neu wählen: oben links",
    sorry: "Das geht leider nicht", noAlcoholNow: "Am Tag gibt es hier keinen Alkohol. Komm bitte am Abend wieder.",
    // help to choose
    wizard: "Du weißt nicht, was du willst? Wir helfen dir.", wizardAny: "Ist mir egal", wizardMenu: "Alle Getränke", wizardAgain: "Noch einmal",
    wizardResult: "Das passt zu dir", wizardBest: "Das passt am besten",
    wizSweet: "Magst du süße Getränke?", wizSweetYes: "Ja, süß", wizSweetNo: "Nein, nicht süß",
    wizFizzy: "Magst du Sprudel?", wizFizzyYes: "Ja, mit Sprudel", wizFizzyNo: "Nein, ohne Sprudel",
    wizStrong: "Wie viel Alkohol möchtest du?", wizStrongYes: "Viel Alkohol", wizStrongNo: "Wenig Alkohol",
    wizAwake: "Soll dich das Getränk wach machen?", wizAwakeYes: "Ja, mit Koffein", wizAwakeNo: "Nein, ohne Koffein",
    wizSpirit: "Welchen Alkohol möchtest du?",
    tasteTitle: "So schmeckt es", sweetness: "Süß", acidity: "Sauer", bitter: "Bitter", strength: "Alkohol", caffeine: "Koffein",
    noProfile: "Das wissen wir nicht",
    // the cup
    askCup: "Steht dein Becher unter der Maschine?", noGlass: "Der Becher fehlt",
    askIce: "Ist Eis in deinem Becher?", putIce: "Tu jetzt bitte Eis in deinen Becher",
    heavyGlass: "Dein Becher ist zu voll", lessGlass: "Das Getränk passt nicht in den Becher. Nimm bitte etwas aus dem Becher. Dann geht es los.",
    putGlass: "Stell bitte einen leeren Becher hin. Dann geht es los.",
    oldGlass: "Da steht noch ein Getränk", swapGlass: "Nimm es bitte weg. Stell dann einen leeren Becher hin.", liftGlass: "Steht schon einer da? Heb ihn kurz hoch.", mixAnyway: "Trotzdem starten",
    cupRight: "Steht dein Becher richtig?", cupMoved: "Die Maschine wartet. Stell den Becher bitte unter die Maschine.", cupGo: "Ja, weiter",
    // the questions for fun (js/silly.js) say that they are a joke
    sillyAsk: "Möchtest du noch mehr Fragen? Sie sind nur zum Spaß.", sillySkip: "Keine Fragen mehr",
    sillyWater: "Hast du heute schon Wasser getrunken?", sillyMate: "Nein, aber Mate",
    sillyTabs: "Was magst du lieber?", sillyTab: "Hunde", sillySpace: "Katzen", sillyWrong: "Falsch! Das war nur ein Witz.",
    sillyRobot: "Bist du ein Roboter?", sillyFriend: "Ich auch!", sillyPity: "Schade. Ich bin einer.",
    sillyBackup: "Hast du deine Daten gesichert?", sillyWhich: "Welche Daten?",
    sillyTerms: "Hast du alle Regeln gelesen?", sillyLie: "Ich lüge",
    sillySleep: "Wann hast du zuletzt geschlafen?", sillyLast: "Letztes Jahr",
    sillyDns: "Ist das Internet kaputt?", sillyAlways: "Ja, wie immer",
    sillyPine: "Magst du Ananas im Getränk?", sillyPump: "Die Maschine hört dich.",
    sillyLess: "Soll ich weniger fragen?", sillyNoted: "Das habe ich schon vergessen.",
    sillyReal: "Ist das eine dumme Frage?", sillyMore: "Möchtest du noch viel mehr Fragen?",
    sillyThanks: "Danke! Es hat sich nichts geändert.",
    // the math problem (js/math.js)
    mathAsk: "Löse bitte diese Aufgabe", mathRight: "Das ist richtig!",
    // the machine works
    waiting: "Bitte warte kurz …", mixing: "Dein Getränk kommt …", armOut: "Der Arm bewegt sich", armIn: "Der Arm bewegt sich",
    done: "Fertig!", cheers: "Lass es dir schmecken!", partial: "Fertig, aber etwas fehlt", itsMissing: "Das fehlt",
    blueMessage: "Dein Getränk ist fertig. Hector macht eine kurze Pause.",
    // a bottle is empty
    bottleEmpty: "Eine Flasche ist leer", changeBottle: "Sag bitte dem Team Bescheid. Das Team holt eine neue Flasche.",
    goOn: "Neue Flasche ist da", goWithout: "Ohne Flasche weiter", goingOn: "Es geht weiter …",
    isEmpty: "Das gibt es jetzt nicht. Leer ist:", goneNote: "Eine Zutat fehlt", emptyBanner: "Leer", allEmpty: "Jetzt gibt es keine Getränke",
    // stop and errors
    abort: "Stopp", abortAgain: "Noch einmal Stopp", aborting: "Die Maschine stoppt …", aborted: "Gestoppt",
    takeGlass: "Nimm bitte den Becher weg.", abortLate: "Das Getränk war schon fertig.",
    notConfirmed: "Die Maschine stoppt vielleicht nicht!", unplug: "Gefahr? Zieh sofort den Stecker!",
    failed: "Das hat nicht geklappt", noAnswer: "Die Maschine antwortet nicht", startsLate: "Vielleicht startet das Getränk später.",
    silent: "Die Maschine antwortet nicht mehr", offline: "Die Maschine antwortet nicht",
    // donation
    cost: "Spende, zum Beispiel", donate: "Spende: bar oder Handy", thanks: "Danke für deine Spende!",
    jokeNo: "Keine Getränke für Nazis",
    // closed
    closedTitle: "Jetzt geschlossen", closedText: "Komm bitte später wieder.",
    faultText: "Hector ist gerade kaputt. Die Technik weiß Bescheid.",
    upd_installing: "Hector bekommt neue Programme. Das dauert etwa 60 Sekunden. Der Arm bewegt sich dabei. Bitte bestell jetzt nichts.",
    upd_updated: "Hector ist wieder bereit.",
    // the line at the bottom
    talksNext: "Das kommt bald beim {event}",
    factToday: "Heute hat Hector {n} Getränke gemacht", factLiters: "Das waren heute {n} Liter",
    factTotal: "Hector hat schon {n} Getränke gemacht", factFavorite: "Das trinken die meisten: {n}",
    factHour: "In der letzten Stunde: {n} Getränke", factYesterday: "Gestern hat Hector {n} Getränke gemacht",
    factTotalLiters: "Hector hat schon {n} Liter gemacht", factIngredient: "Das brauchen wir am meisten: {name}, {n}",
    statLast: "Das letzte Getränk war vor {n}", statBest: "Die meisten Getränke gab es am {date}: {n}",
    statAlcohol: "{n} von 100 Getränken sind mit Alkohol"
});
INGREDIENTS.forEach(function (i) { i[SIMPLE] = i.de; });

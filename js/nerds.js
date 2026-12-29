// The languages for fun. They stand between the real ones in both language lists, with a dashed frame. Klingon and Leetspeak are in js/languages.js, Hebrew and Greek in js/mass.js, the others here.
// Here also the names of the drinks change (drinkTitle()), but the words in them stay: everybody has to
// find their drink again, also one with a name of its own. Ingredients keep their real names (allergies!).
//
// A text is either the same for everybody or [German, English]: German if that is the last real language,
// otherwise English. "{}" is the text of the last real language, so a question stays a question.
// Not here on purpose, so that it stays readable: everything in LEET_NOT (age, errors, the red button) and
// the settings. The one exception is the missing cup in Python, whose hint below says what to do.

TEXT.python = {
    langName: "Python",
    loading: "import drinks", emptyBanner: "is_empty", ingredients: ["drink.zutaten", "drink.ingredients"], back: "return", order: ["if becher: mix()", "if cup: mix()"], close: "exit()",
    waiting: "await hector", mixing: "hector.mix(drink)", armOut: "arm.extend()", armIn: "arm.retract()",
    done: "done = True", cheers: 'print("{}")', noGlass: ["BecherNotFoundError", "CupNotFoundError"],
    askAlcohol: 'input("{}")', withAlcohol: ["alkohol = True", "alcohol = True"], withoutAlcohol: ["alkohol = False", "alcohol = False"], freeOnly: "# {}",
    wizard: "if drink is None: help()", wizardOf: ["# Frage {n} von {all}", "# Question {n} of {all}"], wizardAny: "None", wizardBack: "undo()",
    wizardMenu: "list(drinks)", wizardAgain: "continue", wizardResult: ["return passt_zu_dir", "return made_for_you"], wizardBest: "max(drinks)",
    wizSweet: 'input("{}")', wizFizzy: 'input("{}")', wizStrong: 'input("{}")', wizAwake: 'input("{}")', wizSpirit: 'input("{}")',
    wizSweetYes: '"{}"', wizSweetNo: '"{}"', wizFizzyYes: '"{}"', wizFizzyNo: '"{}"',
    wizStrongYes: '"{}"', wizStrongNo: '"{}"', wizAwakeYes: '"{}"', wizAwakeNo: '"{}"',
    askIce: 'input("{}")', askWantIce: 'input("{}")', putIce: 'print("{}")', iceDone: "return True", askDrunk: 'input("{}")', mathAsk: 'input("{}")', mathRight: 'print("{}")',
    sillyAsk: 'input("{}")', sillyWater: 'input("{}")', sillyTabs: 'input("{}")', sillyRobot: 'input("{}")', sillyBackup: 'input("{}")', sillyTerms: 'input("{}")',
    sillySleep: 'input("{}")', sillyDns: 'input("{}")', sillyPine: 'input("{}")', sillyLess: 'input("{}")', sillyReal: 'input("{}")', sillyMore: 'input("{}")',
    sillyFriend: 'print("{}")', sillyPity: 'print("{}")', sillyPump: 'print("{}")', sillyNoted: 'print("{}")', sillyThanks: 'print("{}")',
    sillyMate: '"{}"', sillyTab: '"{}"', sillySpace: '"{}"', sillyWhich: '"{}"', sillyLie: '"{}"', sillyToday: '"{}"', sillyLast: '"{}"', sillyAlways: '"{}"',
    sillyWrong: "TabError: {}", sillySkip: "break  # {}",
    thanks: 'print("{}")'
};
TEXT.sql = {
    langName: "SQL",
    loading: "SELECT * FROM bar;", emptyBanner: "Empty set", ingredients: ["SELECT zutat, ml", "SELECT ingredient, ml"], back: "ROLLBACK;", order: "COMMIT;", close: "EXIT;",
    waiting: "BEGIN;", mixing: ["INSERT INTO becher …", "INSERT INTO cup …"], armOut: ["UPDATE arm SET pos = 'raus';", "UPDATE arm SET pos = 'out';"],
    armIn: ["UPDATE arm SET pos = 'rein';", "UPDATE arm SET pos = 'in';"],
    done: ["1 Drink eingefügt", "1 drink inserted"], cheers: "SELECT '{}';",
    askAlcohol: "SELECT '{}';", withAlcohol: ["WHERE alkohol = 1", "WHERE alcohol = 1"], withoutAlcohol: ["WHERE alkohol = 0", "WHERE alcohol = 0"], freeOnly: "-- {}",
    wizard: "SELECT * FROM bar ORDER BY RANDOM();", wizardOf: ["-- Frage {n} von {all}", "-- Question {n} of {all}"], wizardAny: "IS NULL", wizardBack: "ROLLBACK;",
    wizardMenu: "SELECT *;", wizardAgain: "RESTART;", wizardResult: ["WHERE passt = 'zu dir'", "WHERE made = 'for you'"], wizardBest: "LIMIT 1",
    wizSweet: "SELECT '{}';", wizFizzy: "SELECT '{}';", wizStrong: "SELECT '{}';", wizAwake: "SELECT '{}';", wizSpirit: "SELECT '{}';",
    wizSweetYes: "= '{}'", wizSweetNo: "= '{}'", wizFizzyYes: "= '{}'", wizFizzyNo: "= '{}'",
    wizStrongYes: "= '{}'", wizStrongNo: "= '{}'", wizAwakeYes: "= '{}'", wizAwakeNo: "= '{}'",
    askIce: "SELECT '{}';", askWantIce: "SELECT '{}';", putIce: ["INSERT INTO becher VALUES ('Eis');", "INSERT INTO cup VALUES ('ice');"], iceDone: "COMMIT;", askDrunk: "SELECT '{}';", mathAsk: "SELECT '{}';", mathRight: "-- {}",
    sillyAsk: "SELECT '{}';", sillyWater: "SELECT '{}';", sillyTabs: "SELECT '{}';", sillyRobot: "SELECT '{}';", sillyBackup: "SELECT '{}';", sillyTerms: "SELECT '{}';",
    sillySleep: "SELECT '{}';", sillyDns: "SELECT '{}';", sillyPine: "SELECT '{}';", sillyLess: "SELECT '{}';", sillyReal: "SELECT '{}';", sillyMore: "SELECT '{}';",
    sillyFriend: "-- {}", sillyPity: "-- {}", sillyPump: "-- {}", sillyNoted: "-- {}", sillyThanks: "-- {}",
    sillyMate: "= '{}'", sillyTab: "= '{}'", sillySpace: "= '{}'", sillyWhich: "= '{}'", sillyLie: "= '{}'", sillyToday: "= '{}'", sillyLast: "= '{}'", sillyAlways: "= '{}'",
    sillyWrong: "ERROR 1064: {}", sillySkip: "LIMIT 0; -- {}",
    thanks: "COMMIT; -- {}"
};
TEXT.terminal = {
    langName: "Terminal",
    loading: "apt install drinks", emptyBanner: ["[LEER]", "[EMPTY]"], ingredients: ["cat zutaten.txt", "cat ingredients.txt"], back: "cd ..", order: "./mix.sh", close: "exit",
    waiting: "[ .. ] {}", mixing: "[ .. ] {}", armOut: "[ .. ] {}", armIn: "[ .. ] {}", done: "[ OK ] {}", cheers: 'echo "{}"',
    askAlcohol: 'read -p "{}"', withAlcohol: ["mix --alkohol", "mix --alcohol"], withoutAlcohol: ["mix --ohne-alkohol", "mix --no-alcohol"], freeOnly: "# {}",
    wizard: "man drinks | less", wizardOf: "[{n}/{all}]", wizardAny: "/dev/random", wizardBack: "cd ..",
    wizardMenu: "ls -la", wizardAgain: "!!", wizardResult: ["drinks | grep du", "drinks | grep you"], wizardBest: "head -n 1",
    wizSweet: 'read -p "{}"', wizFizzy: 'read -p "{}"', wizStrong: 'read -p "{}"', wizAwake: 'read -p "{}"', wizSpirit: 'read -p "{}"',
    askIce: 'read -p "{}"', askWantIce: 'read -p "{}"', putIce: 'echo "{}"', iceDone: "[ OK ] {}", askDrunk: 'read -p "{}"', mathAsk: 'read -p "{}"', mathRight: "[ OK ] {}",
    sillyAsk: 'read -p "{}"', sillyWater: 'read -p "{}"', sillyTabs: 'read -p "{}"', sillyRobot: 'read -p "{}"', sillyBackup: 'read -p "{}"', sillyTerms: 'read -p "{}"',
    sillySleep: 'read -p "{}"', sillyDns: 'read -p "{}"', sillyPine: 'read -p "{}"', sillyLess: 'read -p "{}"', sillyReal: 'read -p "{}"', sillyMore: 'read -p "{}"',
    sillyFriend: 'echo "{}"', sillyPity: 'echo "{}"', sillyPump: 'echo "{}"', sillyNoted: 'echo "{}"', sillyThanks: 'echo "{}"',
    sillyWrong: "[FAIL] {}", sillySkip: "^C  # {}",
    thanks: 'echo "{}"'
};
TEXT.pirate = {
    langName: ["Pirat", "Pirate"],
    loading: ["Fässer werden gerollt …", "Rollin' out the barrels …"], ingredients: ["Was drin is'", "What be in it"],
    back: ["Zurück an Deck", "Back on deck"], order: ["Her damit!", "Hand it over!"], close: ["Luke dicht", "Shut the hatch"],
    waiting: ["Warte auf den Smutje …", "Waitin' fer the cook …"], mixing: ["Wird gepanscht …", "Stirrin' the grog …"],
    armOut: ["Enterhaken raus!", "Hook out!"], armIn: ["Enterhaken rein!", "Hook in!"],
    done: ["Land in Sicht!", "Land ho!"], cheers: ["Arrr, runter damit!", "Arrr, down the hatch!"],
    askAlcohol: ["Arrr, watt willste saufen, Landratte?", "Arrr, what be ye drinkin', landlubber?"],
    withAlcohol: ["Mit Feuerwasser", "With firewater"], withoutAlcohol: ["Ohne Feuerwasser", "Without firewater"],
    freeOnly: ["Alles ohne Feuerwasser, arrr.", "All without firewater, arrr."], freeChange: ["Kurs ändern: oben links", "Change course: top left"],
    askDownloads: ["Arrr! Schon mal illegal was runtergeladen?", "Arrr! Ever downloaded somethin' illegally?"],
    downloadsYes: ["Aye, klar!", "Aye, sure!"], downloadsNo: ["Nee, niemals!", "Nay, never!"],
    wizard: ["Keinen Kurs, Landratte?", "Lost yer course, landlubber?"], wizardOf: ["Frage {n} von {all}, arrr", "Question {n} of {all}, arrr"],
    wizardAny: ["Schietegal", "Don't care, arrr"], wizardBack: ["Kehrtwende", "Turn about"], wizardMenu: ["Ganze Ladung", "All the cargo"],
    wizardAgain: ["Nochmal entern", "Board again"], wizardResult: ["Deine Beute", "Yer treasure"], wizardBest: ["Fetteste Beute", "Finest loot"],
    wizSweet: ["Magste's süß, Matrose?", "D'ye like it sweet, matey?"], wizFizzy: ["Soll's schäumen wie die See?", "Foamin' like the sea?"],
    wizStrong: ["Wie viel Wumms?", "How much cannon?"], wizStrongYes: ["Volle Breitseite", "Full broadside"], wizStrongNo: ["Sanfte Brise", "Gentle breeze"],
    wizAwake: ["Musste noch Wache schieben?", "Standin' watch tonight?"], wizSpirit: ["Aus welchem Fass?", "From which barrel?"],
    wizSweetYes: ["Aye, süß!", "Aye, sweet!"], wizSweetNo: ["Nee, lieber herb", "Nay, not sweet"],
    wizFizzyYes: ["Aye, mit Schaumkronen", "Aye, with foam"], wizFizzyNo: ["Nee, stille See", "Nay, still waters"],
    wizAwakeYes: ["Aye, mit Koffein", "Aye, caffeine"], wizAwakeNo: ["Nee, ab inne Koje", "Nay, off to me bunk"],
    askIce: ["Schon Eisberge im Becher?", "Icebergs in yer mug already?"], askWantIce: ["Willste Eis, Matrose?", "D'ye want ice, matey?"],
    putIce: ["Eis an Bord! Rin in den Becher damit!", "Ice aboard! Put it in yer mug now!"], iceDone: ["Aye, is' drin!", "Aye, 'tis in!"],
    askDrunk: ["Haste einen sitzen?", "Be ye drunk?"], mathAsk: ["Rechne, oder ab über die Planke!", "Solve this or walk the plank!"], mathRight: ["Aye, stimmt!", "Aye, that be right!"],
    goneNote: ["Fass is' leer", "Barrel be empty"], emptyBanner: ["Leer, arrr!", "Empty, arrr!"], allEmpty: ["Alle Fässer leer, arrr!", "All barrels be empty, arrr!"],
    tasteTitle: ["So schmeckt die Beute", "How the loot tastes"], sorry: ["Arrr, tut mir leid!", "Arrr, sorry matey!"],
    blueMessage: ["Dein Grog is' fertig. Hector muss kurz Luft holen.", "Yer grog be ready. Hector needs to catch his breath."],
    sillyAsk: ["Noch mehr Seemannsgarn, Matrose?", "More useless yarns, matey?"], sillySkip: ["Alle Fragen über Bord!", "All questions overboard!"],
    sillyWater: ["Heute schon Wasser gesoffen?", "Had any water today, matey?"], sillyMate: ["Mate zählt, arrr", "Mate counts, arrr"],
    sillyTabs: ["Tabs oder Spaces, Landratte?", "Tabs or spaces, landlubber?"], sillyWrong: ["Falsch! Kielholen!", "Wrong! Walk the plank!"],
    sillyRobot: ["Biste 'n Blechmatrose?", "Be ye a tin sailor?"], sillyFriend: ["Arrr, Kamerad!", "Arrr, shipmate!"], sillyPity: ["Schade, arrr.", "Pity, arrr."],
    sillyBackup: ["Haste 'ne Kopie vonner Schatzkarte?", "Got a copy of yer treasure map?"], sillyWhich: ["Welche Karte?", "What map?"],
    sillyTerms: ["Haste den Piratenkodex gelesen?", "Have ye read the pirate code?"], sillyLie: ["Ich flunker'", "I be lyin'"],
    sillySleep: ["Wann warste zuletzt inner Koje?", "When were ye last in yer bunk?"], sillyToday: ["Heute, aye", "Today, aye"],
    sillyDns: ["Is' es der Klabautermann im DNS?", "Be it the kraken in the DNS?"], sillyAlways: ["Is' immer DNS", "'Tis always DNS"],
    sillyPine: ["Gehört Ananas in den Grog?", "Does pineapple belong in grog?"], sillyPump: ["Die Bilgenpumpe hört mit!", "The bilge pump be listenin'!"],
    sillyLess: ["Soll ich nächstes Mal 's Maul halten?", "Shall I pipe down next time?"], sillyNoted: ["Ins Logbuch, dann ins Meer.", "In the log, then in the sea."],
    sillyReal: ["Is' das hier Seemannsgarn?", "Be this a useless yarn?"], sillyMore: ["Noch viel mehr Seemannsgarn?", "Even more useless yarns?"],
    sillyThanks: ["Danke! Der Kurs bleibt gleich.", "Thanks! The course be unchanged."],
    thanks: ["Arrr! Danke für die Dublonen!", "Arrr! Thanks fer the doubloons!"]
};

// the Swedish chef of the Muppets
TEXT.bork = {
    langName: "Bork",
    loading: ["Børk! Die Fläschen kømmen …", "Børk! Zee bøttles are cømin' …"], ingredients: ["Was ist drin, bork?", "Vhat's in it, bork?"],
    back: ["Zurück, bork!", "Beck, bork!"], order: ["Bork! Mixen!", "Bork! Meex it!"], close: ["Zu, bork!", "Cløse, bork!"],
    waiting: ["Hurdy gurdy, warten …", "Hurdy gurdy, vaiting …"], mixing: ["Mixi mixi, bork bork …", "Meexy meexy, bork bork …"],
    armOut: ["Das Ärmchen kømmt!", "Zee ärm gøes øut!"], armIn: ["Das Ärmchen geht!", "Zee ärm cømes beck!"],
    done: ["Færtig, bork!", "Døne, bork!"], cheers: "Bork, bork, bork!",
    askAlcohol: ["Hurdy gurdy, was trinken?", "Hurdy gurdy, vhat tø drink?"],
    withAlcohol: ["Mit Alkohøl", "Vith alcohøl"], withoutAlcohol: ["Ohne Alkohøl", "Vithout alcohøl"],
    freeOnly: ["Alle Drinkis ohne Alkohøl, bork.", "All zee drinkis vithout alcohøl, bork."], freeChange: ["Neu wählen: øben links", "Chøøse again: tøp left"],
    wizard: ["Bork? Keine Idee?", "Bork? Nø idea?"], wizardOf: ["Fråge {n} von {all}, bork", "Questiøn {n} of {all}, bork"],
    wizardAny: ["Bork egal", "Bork ceres"], wizardBack: ["Zurück, bork!", "Beck, bork!"], wizardMenu: ["Alle Drinkis", "All zee drinkis"],
    wizardAgain: ["Nøchmal, bork!", "Again, bork!"], wizardResult: ["Smørrebrød! Für dich!", "Smørrebrød! Før yøu!"], wizardBest: ["Bestes Bork", "Best bork"],
    wizSweet: ["Süßi süßi, bork?", "Sveety sveety, bork?"], wizFizzy: ["Blubbi blubbi, bork?", "Bubbly bubbly, bork?"],
    wizStrong: ["Vie stark, bork?", "Høw strøng, bork?"], wizAwake: ["Wachi wachi, bork?", "Vakey vakey, bork?"], wizSpirit: ["Was in den Tøpf?", "Vhat in zee pøt?"],
    wizSweetYes: ["Ja, süßi!", "Ja, sveety!"], wizSweetNo: ["Nø, nicht süßi", "Nø, nøt sveety"],
    wizFizzyYes: ["Ja, blubbi!", "Ja, bubbly!"], wizFizzyNo: ["Nø blubbi", "Nø bubbly"], wizStrongYes: ["Børk! Stark!", "Børk! Strøng!"], wizStrongNo: ["Bissi bork", "Leettle bork"],
    wizAwakeYes: ["Ja, mit Køffein", "Ja, cåffeine"], wizAwakeNo: ["Nø Køffein", "Nø cåffeine"],
    askIce: ["Schøn Eis im Becher, bork?", "Ice in zee cup ålready, bork?"], askWantIce: ["Eisi eisi, bork?", "Vant zee ice, bork?"],
    putIce: ["Jetzt Eis in den Becher, bork!", "Nøw put zee ice in zee cup, bork!"], iceDone: ["Færtig, bork!", "Døne, bork!"],
    askDrunk: ["Betrunki, bork?", "Drunky, bork?"], mathAsk: ["Erst rechni rechni, bork!", "First zee mäths, bork!"], mathRight: ["Richti richti, bork!", "Cørrect, bork!"],
    goneNote: ["Zutåt fehlt, bork", "Nø ingredient, bork"], emptyBanner: ["Leer, bork!", "Empty, bork!"], allEmpty: ["Ålles leer, bork!", "Åll empty, bork!"],
    tasteTitle: ["Sø schmeckt's, bork", "Høw it tastes, bork"], sorry: ["Tut mir leid, bork!", "Sø sørry, bork!"],
    blueMessage: ["Dein Drink ist færtig. Hector braucht ein Päuschen, bork.", "Yøur drink is ready. Hector needs a leettle rest, bork."],
    sillyAsk: ["Nøch mehr Quatschi-Fragen, bork?", "Møre silly questiøns, bork?"], sillySkip: ["Ålle Fragen überspringen, bork", "Skip åll questiøns, bork"],
    sillyWater: ["Heute schøn Wasser getrunki?", "Drinky vater tøday, bork?"], sillyMate: ["Mate zählt, bork", "Mate cøunts, bork"],
    sillyTabs: ["Tabs øder Spaces, bork?", "Tabs ør spaces, bork?"], sillyWrong: ["Falschi, bork!", "Vrøng, bork!"],
    sillyRobot: ["Bist du ein Røbøter, bork?", "Are yøu a røbøt, bork?"], sillyFriend: ["Kølløge! Bork!", "Cølleague! Bork!"], sillyPity: ["Schåde, bork.", "Pity, bork."],
    sillyBackup: ["Ist dein Bäckup frisch, bork?", "Is yøur bäckup fresh, bork?"], sillyWhich: ["Welches Bäckup?", "Vhat bäckup?"],
    sillyTerms: ["Hast du die AGB gelesi, bork?", "Did yøu read zee terms, bork?"], sillyLie: ["Ich schwindli", "I am fibbing"],
    sillySleep: ["Wann hast du zuletzt geschlafi?", "Vhen did yøu last sleepy?"], sillyToday: ["Heute, bork", "Tøday, bork"],
    sillyDns: ["Ist es DNS, bork?", "Is it DNS, bork?"], sillyAlways: ["Immer DNS, bork", "Ålways DNS, bork"],
    sillyPine: ["Ånanas in den Cøcktail, bork?", "Pineåpple in zee cøcktail, bork?"], sillyPump: ["Die Pumpi hört mit, bork!", "Zee pump is listening, bork!"],
    sillyLess: ["Nächstes Mal weniger fragi?", "Ask less next time, bork?"], sillyNoted: ["Nøtiert und gelöscht, bork.", "Nøted and deleted, bork."],
    sillyReal: ["Ist das eine Quatschi-Frage?", "Is zis a silly questiøn?"], sillyMore: ["Nøch viel mehr Quatschi, bork?", "Even møre silly, bork?"],
    sillyThanks: ["Danke, nix ist anders, bork!", "Thanks, nøthing chånged, bork!"],
    thanks: ["Danke für die Spende, bork bork!", "Thanks før zee dønatiøn, bork bork!"]
};

// Quenya, the High Elvish of Tolkien, in Latin letters; one text for everybody, as in Klingon. The words are nearly all
// his own, most of them checked in the glossaries of Eldamo and Ardalambion: say it with a simpler word before you take
// one that fans have made up, like "cupta-" (to lie). The forms and sentences are made for this page, nobody checked them.
// "alwarë quettar" are "useless words", "anga" is iron: he left no word for a question, a robot or a pump.
TEXT.qya = {
    langName: "Quenya", langTitle: "Lambë",
    loading: "Yuldar tulir …", emptyBanner: "Lusta", ingredients: "Mi i yulma", back: "Á entulë", order: "Ánin anta!", close: "Namárië",
    waiting: "Sérë …", mixing: "Yuldalya tulë …", armOut: "I ranco lelya", armIn: "I ranco entulë",
    done: "Cárina!", cheers: "Merin sa haryalyë alassë!",
    guestTitle: "Limpë", askAlcohol: "Mana merilyë?", withAlcohol: "As limpë", withoutAlcohol: "Ú limpeo",
    wizard: "Ma istalyë ya merilyë?", wizardOf: "{n} / {all}", wizardAny: "Ilqua mára", wizardBack: "Á entulë",
    wizardMenu: "Ilyë yuldar", wizardAgain: "Ata", wizardResult: "Yuldalya", wizardBest: "I arya",
    wizSweet: "Ma merilyë lissë?", wizSweetYes: "Lissë", wizSweetNo: "Sára",
    wizFizzy: "Ma merilyë vingë?", wizFizzyYes: "As vingë", wizFizzyNo: "Ú vingeo",
    wizStrong: "Manen taura?", wizStrongYes: "Taura", wizStrongNo: "Limpa",
    wizAwake: "Ma merilyë cuivië?", wizAwakeYes: "Cuivië", wizAwakeNo: "Lórë",
    wizSpirit: "Mana limpë?", tasteTitle: "Tyávë",
    askIce: "Ma ëa helcë yulmalyassë?", askWantIce: "Ma merilyë helcë?", putIce: "Á anta helcë yulmalyan!", iceDone: "Cárina",
    askDrunk: "Ma nalyë quanta limpeo?", mathAsk: "Á notë ar lelya!", mathRight: "Téra!",
    sillyAsk: "Ma merilyë alwarë quettar?", sillySkip: "Öa ilyë quettar!", sillyWater: "Ma uyúlielyë nén síra?", sillyMate: "Mate nén ná",
    sillyTabs: "Mana arya?", sillyWrong: "Raica!", sillyRobot: "Ma nalyë angaina?", sillyFriend: "Meldonya!", sillyPity: "Ai!",
    sillyBackup: "Ma etécielyë ilqua ata?", sillyWhich: "Mana?", sillyTerms: "Ma ecendielyë ilyë quettar?", sillyLie: "Cuptan",
    sillySleep: "Mallumë lornelyë?", sillyToday: "Síra", sillyDns: "Ma DNS ná?", sillyAlways: "Illumë DNS",
    sillyPine: "Ma ananas mára yuldassë?", sillyPump: "I anga lasta.", sillyLess: "Ma nauvan quilda?", sillyNoted: "Técina. Sí vanwa.",
    sillyReal: "Ma quetta sina alwara ná?", sillyMore: "Ma merilyë ambë alwarë quettar?", sillyThanks: "Hantanyel. Lá ahyanë.",
    thanks: "Hantanyel annalyan!"
};

const NERD_CODE = ["python", "sql", "terminal"];   // upper and lower case matter, see css/congress.css

// [German, English] and "{}", see above
function funText(id, key, german) {
    let text = TEXT[id][key];
    if (Array.isArray(text)) text = text[(german === undefined ? germanBase() : german) ? 0 : 1];
    return text.replace("{}", function () { return TEXT[baseLang][key]; });
}

//--------- Names and ingredients of the drinks ---------------

// "Gin & Tonic" -> gin_and_tonic; "" if there is no letter in it
function identifier(name, between) {
    return String(name).toLowerCase().replace(/&/g, " and ").replace(/['’´`]/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim().replace(/ /g, between);
}

// [German, English]; which one is always the same for a drink
const NAME_FORMS = {bork: [
    [function (n) { return "Børk " + n; }, function (n) { return "Børk " + n; }],
    [function (n) { return n + ", bork!"; }, function (n) { return n + ", bork!"; }]
], pirate: [
    [function (n) { return "Käpt'n " + n; }, function (n) { return "Cap'n " + n; }],
    [function (n) { return n + ", arrr!"; }, function (n) { return n + ", arrr!"; }],
    [function (n) { return n + ", ahoi!"; }, function (n) { return n + ", ahoy!"; }]
], hbo: [
    [function (n) { return "Buch " + n; }, function (n) { return "Book of " + n; }],
    [function (n) { return "Psalm " + n; }, function (n) { return "Psalm " + n; }],
    [function (n) { return n + ", Amen"; }, function (n) { return n + ", amen"; }]
]};
NAME_FORMS.grc = NAME_FORMS.hbo;

// Only for the eyes: orders, statistics and everything that compares names use the real one.
function drinkTitle(name) {
    name = String(name === undefined || name === null ? "" : name);
    if (name === "AfD" || name === FLAG_DRINK || !identifier(name, "")) return name;
    switch (lang) {
        case "python": return identifier(name, "_").replace(/^(?=\p{N})/u, "_") + "()";
        case "sql": return "SELECT " + identifier(name, "_");
        case "terminal": return "sudo mix " + identifier(name, "-");
        case "pirate":
        case "hbo":
        case "grc":
        case "bork": {
            let sum = Array.from(name).reduce(function (s, c) { return s + c.codePointAt(0); }, 0), forms = NAME_FORMS[lang];
            return forms[sum % forms.length][germanBase() ? 0 : 1](name);
        }
    }
    return name;
}

// the same where the line may break: after "_" as well, not only in the middle of a word
function drinkLabel(name) {
    let title = drinkTitle(name);
    return title === name ? title : title.replace(/_(?=.)/g, "_\u200b");
}

// names: already in the language of the page. U+2060: no line break in and after "--"
function ingredientLine(names) {
    if (!names.length) return "";
    switch (lang) {
        case "python": return "[" + names.map(function (n) { return '"' + n.toLowerCase() + '"'; }).join(", ") + "]";
        case "sql": return "FROM " + names.map(function (n) { return identifier(n, "_") || n; }).join(names.length > 3 ? ", " : " JOIN ") + ";";
        case "terminal": return names.map(function (n) { return "-\u2060-\u2060" + (identifier(n, "-") || n); }).join(" ");
        case "pirate":
        case "bork": return names.length < 2 ? names[0] : names.slice(0, -1).join(", ") +
            (lang === "bork" ? (germanBase() ? " ønd " : " änd ") : germanBase() ? " un' " : " an' ") + names[names.length - 1];
    }
    return names.join(", ");
}

// In the terminal the list of ingredients looks like the messages of a starting computer.
const BOOT_MARKS = {wait: "[    ]", run: "[ .. ]", done: "[ OK ]", failed: "[FAIL]", stopped: "[STOP]", unknown: "[ ?? ]"};

function bootMark(state) {
    return lang === "terminal" ? '<span class="boot">' + BOOT_MARKS[state] + "</span>" : "";
}

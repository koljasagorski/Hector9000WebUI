// After "Are you drunk?" (js/wander.js), whatever the answer: a terrible math problem with two solutions. Both
// are right. Just for fun: it leads back to the drink, nothing is stored, counted or sent, and whoever does not
// answer gets on as well. The problems are invented, tools/math_svg.js draws them into media/math/.
// Texts: the real languages here, the others in js/languages.js (Klingon), nerds.js, mass.js and simple.js.

Object.assign(TEXT.de, {mathAsk: "Löse, um fortzufahren", mathRight: "Richtig!"});
Object.assign(TEXT.en, {mathAsk: "Solve this to continue", mathRight: "Correct!"});
Object.assign(TEXT.es, {mathAsk: "Resuelve esto para continuar", mathRight: "¡Correcto!"});
Object.assign(TEXT.it, {mathAsk: "Risolvi per continuare", mathRight: "Esatto!"});
Object.assign(TEXT.nl, {mathAsk: "Los dit op om door te gaan", mathRight: "Juist!"});
Object.assign(TEXT.tr, {mathAsk: "Devam etmek için bunu çöz", mathRight: "Doğru!"});
Object.assign(TEXT.hi, {mathAsk: "आगे बढ़ने के लिए इसे हल करें", mathRight: "सही जवाब!"});
Object.assign(TEXT.la, {mathAsk: "Solve hoc, ut pergas", mathRight: "Recte!"});
Object.assign(TEXT.eo, {mathAsk: "Solvu tion por daŭrigi", mathRight: "Ĝuste!"});

const MATH = {              // an object, so that tests can change the times
    problems: 6,            // media/math/1.svg with the solutions 1a.svg and 1b.svg, and so on
    waitMs: 15000,          // no answer for so long: back to the drink
    rightMs: 1500           // how long "Correct!" stays
};

var mathProblem = 0;        // the last one, so that the next one is another
var mathOpen = false;       // it waits for an answer
var mathSince = -Infinity;  // clock() when it came
var mathTimer = null;       // ends the wait, or "Correct!"

function startMath() {
    stopMath();
    let step = 1 + Math.floor(Math.random() * (MATH.problems - 1));
    mathProblem = mathProblem ? (mathProblem - 1 + step) % MATH.problems + 1 : 1 + Math.floor(Math.random() * MATH.problems);
    [["math-sum", ""], ["math-a", "a"], ["math-b", "b"]].forEach(function (e) {
        document.getElementById(e[0]).style.webkitMaskImage = 'url("media/math/' + mathProblem + e[1] + '.svg")';
    });
    guestText("math-text", "math", "mathAsk");
    mathOpen = true;
    mathSince = clock();
    document.getElementById("mod-math").className = "";
    mathTimer = setTimeout(endMath, MATH.waitMs);
}

// the second tap of a double tap on "yes" or "no"
function mathSettles() {
    return mathOpen && clock() - mathSince < GUEST.tapMs;
}

function mathAnswer() {
    if (!mathOpen || mathSettles() || DM_status !== DM_State.RUNNING || live) return;
    stopMath();
    guestText("math-text", "math", "mathRight");
    document.getElementById("mod-math").className = "right";
    mathTimer = setTimeout(endMath, MATH.rightMs);
}

function endMath() {
    stopMath();
    if (DM_status !== DM_State.RUNNING || live) return;
    document.getElementById("mod-math").className = "inv";
    document.getElementById("mod-drink").className = "";
}

// also when the window closes in between (hidePanels())
function stopMath() {
    clearTimeout(mathTimer);
    mathTimer = null;
    mathOpen = false;
}

// Swiping on the drinks turns the page, like the arrows at the sides: to the left comes the next one.
// Pointer events, so it works the same whether the touchscreen sends touches or acts as a mouse. A mouse
// sends a click after the swipe, and that must not open the drink below the finger.

const SWIPE = {part: 0.08};     // so much of the width of the display is a swipe, less is still a tap

var swipe = null;               // {id, x, y, moved, turned}, stays until the next touch: the click comes after it

function swipeStart(e) {
    if (!e.isPrimary) return;   // a second finger
    swipe = null;
    if (e.button !== 0 || !e.target.closest(".buttons, .side")) return;
    if (MM_status !== MM_State.CLOSED || guestBlocks() || wizard) return;
    swipe = {id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, turned: false};
}

function swipeMove(e) {
    if (!swipe || e.pointerId !== swipe.id || swipe.turned || !e.buttons) return;
    let x = e.clientX - swipe.x, y = e.clientY - swipe.y, far = window.innerWidth * SWIPE.part;
    if (Math.max(Math.abs(x), Math.abs(y)) < far) return;
    swipe.moved = true;
    if (Math.abs(x) < far || Math.abs(x) <= Math.abs(y)) return;
    swipe.turned = true;        // one page per swipe
    if (MM_status !== MM_State.CLOSED) return;      // a window came up meanwhile, turnPage() would close it
    if (document.documentElement.classList.contains("rot180")) x = -x;   // the page is turned, the pointer is not
    turnPage(x < 0 ? 1 : -1);
}

function swipeClick(e) {
    if (!swipe || !swipe.moved) return;
    swipe = null;
    e.stopPropagation();
    e.preventDefault();
}

// The browser must not take the movement for scrolling. Not with touch-action in the CSS: then Chromium
// still sees a fling after a fast swipe, and the next tap only stops that and does nothing else.
function swipeHold(e) {
    if (swipe && e.cancelable) e.preventDefault();
}

document.addEventListener("touchmove", swipeHold, {capture: true, passive: false});
document.addEventListener("pointerdown", swipeStart, true);
document.addEventListener("pointermove", swipeMove, true);
document.addEventListener("click", swipeClick, true);

// app.js
// The page side of things: builds the 3D body, listens for clicks and
// key presses, and tilts the calculator toward the mouse.
// All the actual maths happens in keypad.js and calculator.js.

const stage = document.getElementById("stage");
const shaker = document.getElementById("shaker");
const calc = document.getElementById("calc");
const glare = document.getElementById("glare");
const layers = document.getElementById("layers");
const display = document.getElementById("display");
const ghost = document.querySelector(".ghost");
const historyLine = document.getElementById("history");
const flagOp = document.getElementById("flag-op");
const flagError = document.getElementById("flag-error");
const keys = document.getElementById("keys");
const hint = document.getElementById("hint");

let state = newState();

// ---- build the thickness ----
// 12 thin copies of the body, each 2px further back and a little darker.
// Together they look like one solid block when it tilts.
const DEPTH = 12;
for (let i = 1; i <= DEPTH; i++) {
  const slice = document.createElement("div");
  const shade = Math.round(40 - i * 2.2); // 38 → 14: lighter at the front, darker at the back
  slice.className = "slice";
  slice.style.transform = `translateZ(${-i * 2}px)`;
  slice.style.background = `rgb(${shade}, ${shade + 4}, ${shade})`;
  layers.appendChild(slice);
}

// ---- show the current state on the LCD ----
const LCD_FONT_SIZE = 40;
let lastText = null;

function render() {
  // an error shows "Error" in big digits and the reason in the small line
  const text = state.error ? "Error" : state.display;
  historyLine.textContent = state.error ? state.display : state.history;
  flagError.classList.toggle("on", state.error);
  flagOp.textContent = state.operator ? SYMBOL[state.operator] : "";

  // only touch the big digits when they actually change
  if (text !== lastText) {
    lastText = text;
    display.textContent = text;

    // shrink the digits if the number is too wide for the screen
    display.style.fontSize = ghost.style.fontSize = LCD_FONT_SIZE + "px";
    const room = display.parentElement.clientWidth;
    const needed = display.offsetWidth;
    if (needed > room) {
      const size = Math.floor((LCD_FONT_SIZE * room) / needed);
      display.style.fontSize = ghost.style.fontSize = size + "px";
    }

    // fill the screen with as many whole unlit 8s as fit at this size
    ghost.textContent = "8";
    const oneDigit = ghost.offsetWidth;
    ghost.textContent = "8".repeat(Math.floor(room / oneDigit));
  }

  // light up the operator key that's waiting for its second number
  keys.querySelectorAll(".op").forEach((btn) => {
    btn.classList.toggle("active", state.operator === btn.dataset.key && state.fresh);
  });
}

function press(key) {
  const hadError = state.error;
  state = pressKey(state, key);
  render();

  // just hit an error? give it a little shake
  if (state.error && !hadError) {
    shaker.classList.remove("shake");
    void shaker.offsetWidth; // restarts the animation if it played recently
    shaker.classList.add("shake");
  }
}

// ---- mouse / touch presses ----
// We react the moment the button goes DOWN, like a real calculator key.
// (A "click" only counts if the mouse goes down AND up on the same key, and
// because the calculator tilts toward the mouse, the key can slide away in
// between, which made some clicks get lost.)
keys.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return; // left mouse button / finger only
  const button = event.target.closest("button");
  if (button) press(button.dataset.key);
});

// Keyboard users can still Tab to a key and press Space to "click" it.
// event.detail is 0 only for those keyboard clicks, so mouse presses aren't counted twice.
keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button && event.detail === 0) press(button.dataset.key);
});

// ---- keyboard ----
const KEYBOARD = {
  Enter: "=", "=": "=", Backspace: "DEL", Delete: "AC", Escape: "AC",
  "+": "+", "-": "-", "*": "*", x: "*", "/": "/", ".": ".", ",": ".",
};

document.addEventListener("keydown", (event) => {
  const key = /^[0-9]$/.test(event.key) ? event.key : KEYBOARD[event.key];
  if (!key) return;
  event.preventDefault(); // stops "/" opening the browser's search, etc.

  press(key);

  // press the matching button down on screen too
  const button = keys.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (button) {
    button.classList.add("pressed");
    setTimeout(() => button.classList.remove("pressed"), 110);
  }
});

// ---- smooth tilting ----
// Instead of snapping to the mouse, the calculator glides toward a "target"
// angle a little bit every frame (about 60 times a second). When it gets
// there, the loop stops, so it uses no power while nothing is moving.
const REST = { rx: 12, ry: 0 };
const target = { ...REST };
const current = { ...REST };
let animating = false;

function tiltTo(rx, ry) {
  target.rx = rx;
  target.ry = ry;
  if (!animating) {
    animating = true;
    requestAnimationFrame(step);
  }
}

function step() {
  // move 12% of the remaining distance each frame: fast at first, then gently settles
  current.rx += (target.rx - current.rx) * 0.12;
  current.ry += (target.ry - current.ry) * 0.12;

  calc.style.transform = `rotateX(${current.rx.toFixed(2)}deg) rotateY(${current.ry.toFixed(2)}deg)`;
  glare.style.transform = `translate(${(-current.ry * 5).toFixed(1)}px, ${((current.rx - 12) * 5).toFixed(1)}px)`;

  const stillMoving =
    Math.abs(target.rx - current.rx) > 0.01 || Math.abs(target.ry - current.ry) > 0.01;
  if (stillMoving) requestAnimationFrame(step);
  else animating = false;
}

document.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return; // fingers tap keys, they don't steer

  // Mouse over the calculator itself? Hold still, so the keys don't slide
  // away while you're aiming at them. It only tilts when you move around it.
  if (event.target.closest("#calc")) return;

  const x = event.clientX / window.innerWidth - 0.5;  // -0.5 (left) to 0.5 (right)
  const y = event.clientY / window.innerHeight - 0.5; // -0.5 (top) to 0.5 (bottom)
  tiltTo(12 - y * 26, x * 34);
}, { passive: true });

// mouse left the window: drift back to the resting angle
document.documentElement.addEventListener("mouseleave", () => tiltTo(REST.rx, REST.ry));

// ---- fit the calculator on small screens ----
// The calculator is 340 × 560px. If the window is smaller than that
// (plus some room for the text underneath), shrink it to fit.
function fitToScreen() {
  const widthScale = (window.innerWidth - 48) / 340;
  const heightScale = (window.innerHeight - 150) / 560;
  const scale = Math.max(0.45, Math.min(1, widthScale, heightScale)); // never bigger than normal
  stage.style.setProperty("--s", scale.toFixed(3));
}

fitToScreen();
window.addEventListener("resize", fitToScreen);

// ---- phones and tablets ----
if (window.matchMedia("(hover: none)").matches) {
  hint.textContent = "tap the keys to calculate";

  // iPhones only show the "pressed" look on buttons if a touch listener exists
  document.addEventListener("touchstart", () => {}, { passive: true });

  // Many Android phones report how they're tilted. If yours does,
  // the calculator tilts with it.
  window.addEventListener("deviceorientation", (event) => {
    if (event.gamma === null || event.beta === null) return;
    const clamp = (n) => Math.max(-30, Math.min(30, n));
    tiltTo(12 - clamp(event.beta - 45) * 0.4, clamp(event.gamma) * 0.7);
    hint.textContent = "tilt your phone · tap the keys";
  });
}

// draw the screen once the LCD font has loaded, so the digits are measured correctly
render();
document.fonts.ready.then(() => {
  lastText = null;
  render();
});

// app.js
// The page side of things: draws the 3D body, listens for clicks and
// key presses, tilts the calculator toward the mouse.
// All the actual maths happens in keypad.js and calculator.js.

const calc = document.getElementById("calc");
const floater = document.getElementById("floater");
const layers = document.getElementById("layers");
const display = document.getElementById("display");
const historyLine = document.getElementById("history");
const keys = document.getElementById("keys");

let state = newState();

// ---- build the thickness ----
// 16 thin copies of the body, each pushed a little further back.
// Together they look like one solid block when it tilts.
const DEPTH = 16;
for (let i = 1; i <= DEPTH; i++) {
  const slice = document.createElement("div");
  slice.className = "slice";
  slice.style.transform = `translateZ(${-i * 1.6}px)`;
  slice.style.filter = `brightness(${1 - i * 0.035})`;
  layers.appendChild(slice);
}

// ---- show the current state on the screen ----
function render() {
  display.textContent = state.display;
  historyLine.textContent = state.history || "\u00a0"; // \u00a0 is a space that keeps the line's height

  // shrink the text a bit when the number gets long
  const len = state.display.length;
  display.style.fontSize = len > 10 ? "30px" : len > 8 ? "38px" : "48px";
  display.classList.toggle("error", state.error);

  // light up the operator that's waiting for its second number
  keys.querySelectorAll(".op").forEach((btn) => {
    btn.classList.toggle("active", state.operator === btn.dataset.key && state.fresh);
  });
}

function press(key) {
  const before = state;
  state = pressKey(state, key);
  render();

  // just hit an error? give it a little shake
  if (state.error && !before.error) {
    floater.classList.remove("shake");
    void floater.offsetWidth; // restarts the animation if it's already played
    floater.classList.add("shake");
  }
}

// ---- mouse / touch clicks ----
keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) press(button.dataset.key);
});

// ---- keyboard ----
const KEYBOARD = {
  Enter: "=", "=": "=", Backspace: "DEL", Delete: "AC", Escape: "AC",
  "+": "+", "-": "-", "*": "*", x: "*", "/": "/", ".": ".", ",": ".",
};

document.addEventListener("keydown", (event) => {
  let key = /^[0-9]$/.test(event.key) ? event.key : KEYBOARD[event.key];
  if (!key) return;
  event.preventDefault(); // stops "/" opening the browser's search, etc.

  press(key);

  // press the matching button down on screen too
  const button = keys.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (button) {
    button.classList.add("pressed");
    setTimeout(() => button.classList.remove("pressed"), 130);
  }
});

// ---- tilt toward the mouse ----
document.addEventListener("pointermove", (event) => {
  const x = event.clientX / window.innerWidth - 0.5;  // -0.5 (left) to 0.5 (right)
  const y = event.clientY / window.innerHeight - 0.5; // -0.5 (top) to 0.5 (bottom)

  calc.style.setProperty("--ry", `${x * 36}deg`);
  calc.style.setProperty("--rx", `${12 - y * 26}deg`);
  calc.style.setProperty("--glare-x", `${50 + x * 80}%`);
  calc.style.setProperty("--glare-y", `${30 + y * 60}%`);
  floater.classList.add("tracking"); // stop the idle sway once the mouse takes over
});

document.addEventListener("pointerleave", () => {
  calc.style.setProperty("--ry", "0deg");
  calc.style.setProperty("--rx", "12deg");
  floater.classList.remove("tracking");
});

render();

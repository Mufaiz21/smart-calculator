// keypad.js
// Decides what happens every time a key is pressed.
//
// The whole calculator "memory" is one object (the state):
//   display  -> what's on the big screen right now, as text ("12.5")
//   stored   -> the first number, saved after you press an operator
//   operator -> "+", "-", "*" or "/" (null if none yet)
//   fresh    -> true when the next digit should start a new number
//   history  -> the small line above the display ("12 × 3 =")
//   error    -> true after something like dividing by zero
//
// pressKey() takes the current state and a key, and gives back the next state.
// It doesn't touch the web page at all, so test.js can check it in Node.

const MAX_DIGITS = 12; // the screen only fits this many
const SYMBOL = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function newState() {
  return { display: "0", stored: null, operator: null, fresh: false, history: "", error: false };
}

// turn a result into something that fits on the screen
function formatNumber(n) {
  const digits = (text) => text.replace(/[-.]/g, "").length;
  let text = String(n);
  if (digits(text) <= MAX_DIGITS && !text.includes("e")) return text;

  // a big number: switch to scientific notation, 1.234568e+18
  if (Math.abs(n) >= 10 ** MAX_DIGITS || (n !== 0 && Math.abs(n) < 1e-6)) {
    return n.toExponential(6).replace(/\.?0+e/, "e");
  }

  // a long decimal like 0.333333333333: round it until it fits
  const wholeDigits = String(Math.trunc(Math.abs(n))).length;
  return String(Number(n.toFixed(MAX_DIGITS - wholeDigits)));
}

// run the stored calculation with whatever is on the screen now
function runCalculation(state) {
  const a = state.stored;
  const b = parseNumber(state.display).value; // parseNumber lives in calculator.js
  const result = calculate(a, state.operator, b);

  if (!result.ok) {
    state.error = true;
    state.display = result.message.includes("zero") ? "Can't ÷ by 0" : "Error";
    return false;
  }
  if (!Number.isFinite(result.value)) {
    state.error = true;
    state.display = "Too big";
    return false;
  }

  state.history = `${formatNumber(a)} ${SYMBOL[state.operator]} ${formatNumber(b)} =`;
  state.display = formatNumber(result.value);
  return true;
}

function pressKey(current, key) {
  // work on a copy so the old state is never changed by accident
  let state = { ...current };

  // after an error, any key clears it, so the calculator never feels stuck.
  // A digit also starts the new number straight away.
  if (state.error) {
    state = newState();
    if (!/^[0-9.]$/.test(key)) return state;
  }

  // ---- digits ----
  if (/^[0-9]$/.test(key)) {
    if (state.fresh || state.display === "0") {
      state.display = key;
      state.fresh = false;
    } else if (state.display.replace(/[-.]/g, "").length < MAX_DIGITS) {
      state.display += key;
    }
    return state;
  }

  // ---- decimal point: only one allowed per number ----
  if (key === ".") {
    if (state.fresh) {
      state.display = "0.";
      state.fresh = false;
    } else if (!state.display.includes(".")) {
      state.display += ".";
    }
    return state;
  }

  // ---- + − × ÷ ----
  if (key in SYMBOL) {
    if (state.operator !== null && !state.fresh) {
      // "12 + 3 ×" → work out 12 + 3 first, then carry on with ×
      if (!runCalculation(state)) return state;
    }
    state.stored = parseNumber(state.display).value;
    state.operator = key;
    state.fresh = true;
    state.history = `${formatNumber(state.stored)} ${SYMBOL[key]}`;
    return state;
  }

  // ---- equals ----
  if (key === "=") {
    // nothing to do until we have: number, operator, number
    if (state.operator === null || state.fresh) return state;
    if (runCalculation(state)) {
      state.stored = null;
      state.operator = null;
      state.fresh = true; // typing a digit now starts a new sum
    }
    return state;
  }

  // ---- other keys ----
  switch (key) {
    case "AC":
      return newState();

    case "DEL":
      if (state.fresh) return state; // can't delete digits from a finished answer
      state.display = state.display.slice(0, -1);
      if (state.display === "" || state.display === "-") state.display = "0";
      return state;

    case "NEG":
      if (state.display === "0") return state;
      state.display = state.display.startsWith("-") ? state.display.slice(1) : "-" + state.display;
      state.fresh = false;
      return state;
  }

  return state; // unknown key: ignore it
}

if (typeof module !== "undefined") {
  module.exports = { newState, pressKey, formatNumber };
}

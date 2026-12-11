// ============================================================
//  calculator.js: the "brain" of the Smart Calculator
//
//  This file only does MATHS and CHECKING. It doesn't know about
//  web pages or terminals, so both versions can use it:
//    - app.js  (the web page)
//    - cli.js  (the terminal version)
// ============================================================

// ---------- the four basic operations: one small FUNCTION each ----------
// A function takes inputs (a, b), does one job, and RETURNs the answer.
function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  return a / b;
}

// ---------- VALIDATION: is this text a real number? ----------
// Whatever the user types arrives as TEXT (a string), e.g. "12.5".
// We must turn it into a NUMBER and make sure it really is one.
// Returns { ok: true, value: 12.5 } or { ok: false, message: "..." }
function parseNumber(text) {
  const trimmed = String(text).trim(); // remove spaces at the start and end

  // CONDITION: nothing typed?
  if (trimmed === "") {
    return { ok: false, message: "Please enter a number." };
  }

  const value = Number(trimmed); // "12.5" → 12.5, "abc" → NaN (Not a Number)

  // CONDITION: not a number, or infinitely big?
  if (Number.isNaN(value) || !Number.isFinite(value)) {
    return { ok: false, message: `"${trimmed}" is not a valid number.` };
  }

  return { ok: true, value: value };
}

// ---------- tidy up results ----------
// Computers store decimals in binary, so 0.1 + 0.2 gives 0.30000000000000004.
// Rounding to 10 decimal places hides that tiny error: 0.3.
function tidy(result) {
  return Number(result.toFixed(10));
}

// ---------- the main function: CONDITIONS choose the operation ----------
// operator is one of: "+", "-", "*", "/"
function calculate(a, operator, b) {
  let result; // a VARIABLE we fill in below

  // A switch is a neat way to write many if / else-if checks on one value.
  switch (operator) {
    case "+":
      result = add(a, b);
      break;
    case "-":
      result = subtract(a, b);
      break;
    case "*":
      result = multiply(a, b);
      break;
    case "/":
      // DIVISION BY ZERO: maths has no answer, so we refuse politely.
      if (b === 0) {
        return { ok: false, message: "You can't divide by zero." };
      }
      result = divide(a, b);
      break;
    default:
      return { ok: false, message: `Unknown operator "${operator}". Use + - * or /` };
  }

  return { ok: true, value: tidy(result) };
}

// Let Node.js (cli.js and test.js) use these functions.
// In the browser "module" doesn't exist, so this is skipped.
if (typeof module !== "undefined") {
  module.exports = { add, subtract, multiply, divide, parseNumber, calculate };
}

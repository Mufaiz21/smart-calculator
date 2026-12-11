// Quick tests for calculator.js. Run with:  node test.js
const { parseNumber, calculate } = require("./calculator.js");

let passed = 0;
function check(description, condition) {
  if (condition) { passed++; console.log("  ✓", description); }
  else { console.log("  ✗ FAILED:", description); process.exitCode = 1; }
}

console.log("OPERATIONS");
check("5 + 3 = 8", calculate(5, "+", 3).value === 8);
check("5 - 8 = -3", calculate(5, "-", 8).value === -3);
check("4 * 2.5 = 10", calculate(4, "*", 2.5).value === 10);
check("10 / 4 = 2.5", calculate(10, "/", 4).value === 2.5);
check("0.1 + 0.2 = 0.3 (no floating error)", calculate(0.1, "+", 0.2).value === 0.3);

console.log("DIVISION BY ZERO");
check("7 / 0 is refused", !calculate(7, "/", 0).ok);
check("0 / 5 = 0 is fine", calculate(0, "/", 5).value === 0);

console.log("VALIDATION");
check("'12.5' is a number", parseNumber("12.5").value === 12.5);
check("' -3 ' is a number", parseNumber(" -3 ").value === -3);
check("empty input is refused", !parseNumber("").ok);
check("spaces only is refused", !parseNumber("   ").ok);
check("'abc' is refused", !parseNumber("abc").ok);
check("'12abc' is refused", !parseNumber("12abc").ok);
check("unknown operator is refused", !calculate(1, "%", 2).ok);

console.log(`\n${passed} checks passed`);

// ---- keypad (the 3D calculator's buttons) ----
Object.assign(global, require("./calculator.js")); // keypad.js expects these to exist
const { newState, pressKey } = require("./keypad.js");
passed = 0;

function type(keys) {
  let s = newState();
  for (const k of keys) s = pressKey(s, k);
  return s;
}

console.log("\nKEYPAD");
check("12 + 7 = 19", type(["1", "2", "+", "7", "="]).display === "19");
check("chaining: 2 + 3 × 4 → 5 × 4 = 20", type(["2", "+", "3", "*", "4", "="]).display === "20");
check("only one decimal point: 1..5 → 1.5", type(["1", ".", ".", "5"]).display === "1.5");
check("2 + .5 = 2.5", type(["2", "+", ".", "5", "="]).display === "2.5");
check("8 ÷ 0 shows an error", type(["8", "/", "0", "="]).error === true);
check("after an error, a digit starts fresh", type(["8", "/", "0", "=", "4"]).display === "4");
check("after an error, any key clears it", type(["8", "/", "0", "=", "+"]).error === false);
check("± makes it negative", type(["5", "NEG"]).display === "-5");
check("⌫ deletes the last digit", type(["1", "2", "3", "DEL"]).display === "12");
check("AC clears everything", type(["9", "+", "AC"]).operator === null);
check("max 12 digits", type("1234567890123456".split("")).display.length === 12);
check("changing operator: 6 + × 2 = 12", type(["6", "+", "*", "2", "="]).display === "12");
check("history line shows the sum", type(["3", "*", "3", "="]).history === "3 × 3 =");
check("huge results get shortened", type(["9","9","9","9","9","9","9","9","9","*","9","9","9","9","9","9","9","9","9","="]).display === "9.99999998e+17" || type(["9","9","9","9","9","9","9","9","9","*","9","9","9","9","9","9","9","9","9","="]).display === "1e+18");
console.log(`\n${passed} keypad checks passed`);

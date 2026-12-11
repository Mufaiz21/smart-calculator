// ============================================================
//  cli.js: the Smart Calculator in the TERMINAL
//  Run it with:   node cli.js
//
//  This version shows LOOPS in action:
//    1. a loop that keeps asking until you type a valid number
//    2. a big loop that keeps calculating until you type "exit"
// ============================================================

const readline = require("readline"); // built into Node: reads what you type
const { parseNumber, calculate } = require("./calculator.js");

const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator](); // hands us one typed line at a time
const OPERATORS = ["+", "-", "*", "/"];

// Print a question, then wait for the next line the user types.
async function ask(question) {
  process.stdout.write(question);
  const next = await lines.next();
  if (next.done) return "exit"; // input ended (e.g. Ctrl+D), so treat it as exit
  return next.value;
}

// LOOP 1: keep asking for a number until the input is valid.
async function askForNumber(question) {
  while (true) {
    const answer = await ask(question);
    if (answer.trim().toLowerCase() === "exit") return null; // user wants to quit

    const parsed = parseNumber(answer);
    if (parsed.ok) return parsed.value; // valid! leave the loop
    console.log("  ⚠ " + parsed.message + " Try again.");
    // not valid → the loop goes round and asks again
  }
}

// Same idea for the operator.
async function askForOperator() {
  while (true) {
    const answer = (await ask("Operator (+ - * /): ")).trim();
    if (answer.toLowerCase() === "exit") return null;
    if (OPERATORS.includes(answer)) return answer;
    console.log("  ⚠ Please type one of: + - * /");
  }
}

async function main() {
  console.log("=================================");
  console.log("        SMART CALCULATOR");
  console.log("  type 'exit' at any time to quit");
  console.log("=================================");

  let count = 0; // a VARIABLE that counts calculations

  // LOOP 2: the main loop runs until the user types "exit".
  while (true) {
    const a = await askForNumber("\nFirst number: ");
    if (a === null) break; // break = jump out of the loop

    const operator = await askForOperator();
    if (operator === null) break;

    const b = await askForNumber("Second number: ");
    if (b === null) break;

    const result = calculate(a, operator, b);
    if (result.ok) {
      count++;
      console.log(`  ✅ ${a} ${operator} ${b} = ${result.value}`);
    } else {
      console.log("  ❌ " + result.message);
    }
  }

  console.log(`\nGoodbye! You did ${count} calculation(s).`);
  rl.close();
}

main();

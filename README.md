<div align="center">

# 🧮 MX-21 Smart Calculator

**A calculator you can almost pick up.**
A 3D calculator built with plain HTML, CSS and JavaScript. No libraries, no frameworks.

<a href="https://mufaiz21.github.io/smart-calculator/">
  <img src="https://img.shields.io/badge/▶_TRY_IT_LIVE-c6ff00?style=for-the-badge&logoColor=000" alt="Try it live" height="42"/>
</a>

<br/><br/>

<a href="https://mufaiz21.github.io/smart-calculator/">
  <img src="./screenshots/preview.png" alt="MX-21 Smart Calculator preview" width="720"/>
</a>

<br/>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Tests](https://img.shields.io/badge/tests-28_passing-c6ff00?style=flat-square)

</div>

---

## ✨ What makes it different

Most beginner calculators are a grid of flat buttons. I wanted this one to feel like a real object sitting on a desk.

- **Real 3D body.** The calculator is built from 12 stacked layers, so it has actual thickness when it turns.
- **Follows your mouse.** Move the cursor and it tilts toward you, with a light reflection that slides across the surface.
- **Keys that press.** Every button sinks into the body when you click it, or when you type on your keyboard.
- **A real LCD screen** with 7-segment digits, faint unlit segments behind them, and the full sum shown above the answer (`128 × 4.5 =`).
- **Shakes its head at you** if you try to divide by zero.
- **Silky smooth.** The tilt glides toward your mouse, all movement runs on the graphics card, and the animation loop sleeps when nothing moves.
- **Fits any screen.** It scales itself down on phones, and on many Android phones it tilts as you tilt the phone.
- **Works in the terminal too.** `node cli.js` runs a text version of the same calculator.

## 🎯 Features

| | |
|---|---|
| ➕ **Four operations** | Addition, subtraction, multiplication and division |
| 🛡️ **Input validation** | Only one decimal point, a 12-digit limit, and no letters or empty input |
| 🚫 **Division by zero** | Caught and shown as a friendly message instead of `Infinity` |
| 🔗 **Chained sums** | `2 + 3 × 4` works it out step by step, like a real calculator |
| 🎯 **Precise decimals** | `0.1 + 0.2` shows `0.3`, not `0.30000000000000004` |
| 🔢 **Huge numbers** | Results that don't fit switch to scientific notation (`1e+18`) |
| ⌨️ **Keyboard support** | Type instead of clicking (see below) |

## ⌨️ Keyboard shortcuts

| Key | Does |
|---|---|
| `0`–`9` `.` | Type numbers |
| `+` `-` `*` `/` | Operators (`x` also multiplies) |
| `Enter` or `=` | Equals |
| `Backspace` | Delete the last digit |
| `Esc` or `Delete` | Clear everything (AC) |

## 🛠️ Technologies used

| Technology | What I used it for |
|---|---|
| **HTML5** | The structure: the calculator body, screen and 19 keys |
| **CSS3** | The look: 3D transforms, the LCD screen, key press animations |
| **JavaScript** | The logic: calculations, validation, keyboard support, mouse tilt |
| **Node.js** | Running the 28 automated tests and the terminal version |
| **Git & GitHub** | Version control: saving every change and storing the code online |
| **GitHub Pages** | Free hosting: publishes the live demo on every push |

## 📸 Screenshots

<div align="center">

| Desktop | Phone |
|:-:|:-:|
| <img src="./screenshots/preview.png" alt="Calculator on a desktop" width="520"/> | <img src="./screenshots/mobile.png" alt="Calculator on a phone" width="220"/> |

</div>

## 🚀 Run it yourself

No installs needed for the web version:

```bash
git clone https://github.com/Mufaiz21/smart-calculator.git
cd smart-calculator
# then just open index.html in your browser
```

With [Node.js](https://nodejs.org) installed you can also run:

```bash
node cli.js    # the calculator in your terminal
node test.js   # run all 28 tests
```

## 📁 How the code is organised

I kept the logic separate from the page, so each file has one job:

```
smart-calculator/
├── calculator.js   → the maths: add, subtract, multiply, divide, validation
├── keypad.js       → what happens on each key press (the calculator's "memory")
├── app.js          → the page: 3D layers, mouse tilt, clicks and keyboard
├── index.html      → structure of the calculator
├── style.css       → the 3D look, the keys and the LCD screen
├── fonts/          → DSEG7, a free 7-segment calculator font (SIL Open Font License)
├── cli.js          → terminal version
└── test.js         → 28 automated checks
```

`calculator.js` and `keypad.js` never touch the web page. That's what lets the browser, the terminal version *and* the tests all share the exact same logic.

## 🙏 Credits

- 7-segment digits: [DSEG font](https://github.com/keshikan/DSEG) by keshikan (SIL Open Font License 1.1)




## 🗺️ Roadmap

- [x] Four operations with input validation
- [x] 3D body, LCD screen and keyboard support
- [ ] Percentage (%) and square root (√) keys
- [ ] Calculation history you can scroll through
- [ ] Light / dark colour themes




## 📚 What I learned building this

- **Variables:** tracking the calculator's state (the number on screen, the stored number, the chosen operator)
- **Functions:** one small function per job, so they're easy to test
- **Conditions:** `if` / `switch` to validate input and catch division by zero
- **Loops:** building the 3D layers, the terminal's "ask again until it's valid" loop, running tests
- **CSS 3D transforms:** `perspective`, `preserve-3d`, `translateZ` and `rotateX`/`rotateY`
- **Why `0.1 + 0.2 ≠ 0.3`** in most programming languages, and how to fix it on screen

---

## 👤 Author

**Mufaiz Ul Islam**

- GitHub: [@Mufaiz21](https://github.com/Mufaiz21)

I'm learning by building real projects and publishing them. Feedback and suggestions are welcome: open an [issue](https://github.com/Mufaiz21/smart-calculator/issues).

<div align="center">

If you liked it, a ⭐ would make my day!

</div>
/* ── DOM refs ────────────────────────────────────── */
const clockEl = document.getElementById("clock");
const hourHand = document.getElementById("hour");
const minHand = document.getElementById("minute");
const secHand = document.getElementById("second");
const timeText = document.getElementById("time-text");
const darkBtn = document.getElementById("dark-toggle");
const smoothBtn = document.getElementById("smooth-toggle");

/* ── State ───────────────────────────────────────── */
let smooth = false;
let dark = false;

/* ── Build tick marks ────────────────────────────── */
for (let i = 0; i < 60; i++) {
  const tick = document.createElement("div");
  tick.className = "tick" + (i % 5 === 0 ? " major" : " minor");
  tick.style.transform = `rotate(${i * 6}deg)`;

  const mark = document.createElement("div");
  mark.className = "tick-mark";
  tick.appendChild(mark);
  clockEl.appendChild(tick);
}

/* ── Build hour numbers ──────────────────────────── */
const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const RADIUS = 116; // distance from center

HOURS.forEach((n, i) => {
  const angle = (i * 30 - 90) * (Math.PI / 180); // start at 12 o'clock
  const x = 150 + RADIUS * Math.cos(angle);
  const y = 150 + RADIUS * Math.sin(angle);

  const el = document.createElement("div");
  el.className = "num";
  el.style.left = x + "px";
  el.style.top = y + "px";
  el.textContent = n;
  clockEl.appendChild(el);
});

/* ── Rotate a hand ───────────────────────────────── */
function setHand(el, degrees) {
  if (smooth) {
    // Smooth glide for hour and minute; fast-snap for second
    el.style.transition =
      el === secHand
        ? "transform 0.08s linear"
        : "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)";
  } else {
    el.style.transition = "none";
  }
  el.style.transform = `rotate(${degrees}deg)`;
}

/* ── Main tick ───────────────────────────────────── */
function tick() {
  const now = new Date();
  const ms = now.getMilliseconds();

  const s = now.getSeconds() + (smooth ? ms / 1000 : 0);
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  setHand(hourHand, h * 30);
  setHand(minHand, m * 6);
  setHand(secHand, s * 6);

  const pad = (n) => String(Math.floor(n)).padStart(2, "0");
  timeText.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

/* ── Dark mode toggle ────────────────────────────── */
darkBtn.addEventListener("click", () => {
  dark = !dark;
  document.body.classList.toggle("dark", dark);
  darkBtn.setAttribute("aria-pressed", dark);
  darkBtn.querySelector(".btn-icon").textContent = dark ? "☀️" : "🌙";
  darkBtn.querySelector(".btn-label").textContent = dark
    ? "Light mode"
    : "Dark mode";
});

/* ── Smooth sweep toggle ─────────────────────────── */
smoothBtn.addEventListener("click", () => {
  smooth = !smooth;
  smoothBtn.setAttribute("aria-pressed", smooth);
});

/* ── Start ───────────────────────────────────────── */
tick();
setInterval(tick, 1000);

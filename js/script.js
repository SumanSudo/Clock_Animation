const clockEl = document.getElementById("clock");
const hourHand = document.getElementById("hour");
const minHand = document.getElementById("minute");
const secHand = document.getElementById("second");
const timeText = document.getElementById("time-text");
const darkBtn = document.getElementById("dark-toggle");
const smoothBtn = document.getElementById("smooth-toggle");
const lightBtn = document.querySelector(".light-btn");
const canvas = document.getElementById("clock-canvas");
const ctx = canvas.getContext("2d");

const tickSound = new Audio("./assets/tick.mp3");
tickSound.volume = 1;
tickSound.preload = "auto";
let lastSecond = -1;

let smooth = false;
let dark = false;

for (let i = 0; i < 60; i++) {
  const tick = document.createElement("div");
  tick.className = "tick" + (i % 5 === 0 ? " major" : " minor");
  tick.style.transform = `rotate(${i * 6}deg)`;

  const mark = document.createElement("div");
  mark.className = "tick-mark";
  tick.appendChild(mark);
  clockEl.appendChild(tick);
}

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

function tick() {
  const now = new Date();
  const ms = now.getMilliseconds();

  const s = now.getSeconds() + (smooth ? ms / 1000 : 0);
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  setHand(hourHand, h * 30);
  setHand(minHand, m * 6);
  setHand(secHand, s * 6);

  if (now.getSeconds() !== lastSecond) {
    if (lastSecond !== -1) {
      playTick();
    }
    lastSecond = now.getSeconds();

    const pad = (n) => String(Math.floor(n)).padStart(2, "0");
    timeText.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }
}

darkBtn.addEventListener("click", () => {
  dark = !dark;
  document.body.classList.toggle("dark", dark);
  darkBtn.setAttribute("aria-pressed", dark);
  darkBtn.querySelector(".btn-icon").textContent = dark ? "☀️" : "🌙";
  darkBtn.querySelector(".btn-label").textContent = dark
    ? "Light mode"
    : "Dark mode";
});

smoothBtn.addEventListener("click", () => {
  smooth = !smooth;
  smoothBtn.setAttribute("aria-pressed", smooth);
});

const colors = [
  "#ffffff",
  "#1a1a26",
  "#ffd93d",
  "#6bcB77",
  "#4d96ff",
  "#b983ff",
  "#ff8fab",
  "#ff9f1c",
];
let colorIndex = 0;

lightBtn.addEventListener("click", () => {
  clockEl.style.backgroundColor = colors[colorIndex];
  colorIndex = (colorIndex + 1) % colors.length;
});

function playTick() {
  tickSound.currentTime = 0;
  tickSound.play().catch((err) => {
    // prevents crash if browser blocks autoplay
    console.log("Sound blocked until user interaction");
  });
}

function loop() {
  tick();
  requestAnimationFrame(loop);
}

function drawPixel(x, y) {
  ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

function plotCirclePoints(xc, yc, x, y) {
  drawPixel(xc + x, yc + y);
  drawPixel(xc - x, yc + y);
  drawPixel(xc + x, yc - y);
  drawPixel(xc - x, yc - y);

  drawPixel(xc + y, yc + x);
  drawPixel(xc - y, yc + x);
  drawPixel(xc + y, yc - x);
  drawPixel(xc - y, yc - x);
}

function midpointCircle(xc, yc, r) {
  let x = 0;
  let y = r;
  let p = 1 - r;

  while (x <= y) {
    plotCirclePoints(xc, yc, x, y);

    x++;

    if (p < 0) {
      p += 2 * x + 1;
    } else {
      y--;
      p += 2 * (x - y) + 1;
    }
  }
}

ctx.fillStyle = "var(--tick-major)";
midpointCircle(150, 150, 148);

loop();

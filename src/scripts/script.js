/**
 * @file script.js
 * @description Front-end dashboard logic for visualizing and interacting with budget data.
 * Handles DOM updates, rendering, and user interactions with the financial dashboard.
 *
 * @author Borislav Sabotinov
 */
const { SHEET_ID, BUDGET_SHEET_NAME, GREETING_SHEET_NAME, API_KEY } = CONFIG;

const BUDGET_SHEET = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${BUDGET_SHEET_NAME}?key=${API_KEY}`;
const GREETING_SHEET = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${GREETING_SHEET_NAME}?key=${API_KEY}`;

// ----------------- Images -----------------
let images = [];
let currentIndex = 0;
const imgEl = document.getElementById("photo");

async function loadImages() {
  const res = await fetch("/images-list");
  const files = await res.json();
  images = files.map(f => `/images/photos/${f}`);
}

loadImages().then(() => {
  setInterval(() => {
    currentIndex = (currentIndex + 1) % images.length;
    imgEl.src = images[currentIndex];
  }, 40_000);
});

// ----------------- Budget -----------------
let lastRowCount = 0;
let userInteracted = false;
document.addEventListener("click", () => (userInteracted = true));

async function loadBudget() {
  const res = await fetch(BUDGET_SHEET);
  const data = await res.json();
  const rows = data.values || [];
  const tbody = document.querySelector("#budget-table tbody");
  tbody.innerHTML = "";
  let description;
  const total = rows[1]?.[3] || 0; // D2 cell

  rows
    .slice(1)
    .reverse()
    .forEach((row, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td>`;
      tbody.appendChild(tr);

      let spent = document.querySelector("#sumNow");
      spent.innerHTML = total;

      description = row[1];
      if (idx < rows.length - 1 - lastRowCount) {
        const ping = new Audio("/sounds/ping.wav");
        ping.play().catch(e => console.warn("Audio play failed:", e));
        checkAndPlaySound(description);
      }
    });

  lastRowCount = rows.length - 1;
}

// ----------------- Greetings -----------------
async function loadGreeting() {
  const res = await fetch(GREETING_SHEET);
  const data = await res.json();

  if (!data.values || data.values.length === 0) {
    console.error("No greetings found.");
    return;
  }

  const greetingsList = data.values.flat().filter(g => g.trim() !== "");
  const randomGreeting = greetingsList[Math.floor(Math.random() * greetingsList.length)];

  const greetingEl = document.querySelector("#greeting");
  greetingEl.textContent = randomGreeting;
}

// ----------------- Sounds -----------------
const alertSound = new Audio("/sounds/drinks_warning.mp3");

function checkAndPlaySound(description) {
  if (description.includes("QT") || description.includes("JUICELAND")) {
    alertSound.play().catch(err => console.error("Audio play failed:", err));
  }
}

// ----------------- Home Progress -----------------
function updateHome(position, name, orig, current, totalMonths, startDate = "2025-08-16") {
  const homeName = document.querySelector(`#home-${position}-name`);
  homeName.innerHTML = name; 
  const now = new Date();
  const start = new Date(startDate);

  const elapsedDays = Math.floor((now - start) / (1000*60*60*24));
  const totalDays = Math.round(totalMonths * 30.44); 
  const daysLeft = Math.max(totalDays - elapsedDays, 0);

  const basePct = ((orig - current) / orig) * 100;
  const elapsedFraction = Math.min(elapsedDays / totalDays, 1);
  const pct = basePct + elapsedFraction * (100 - basePct);

  const timeEl = document.getElementById(`home-${position}-time`);
  const progEl = document.getElementById(`home-${position}-progress`);

  if (timeEl && progEl) {
    const yearsLeft = Math.floor(daysLeft / 365);
    const monthsLeft = Math.floor((daysLeft % 365) / 30);
    timeEl.textContent = `${yearsLeft}y ${monthsLeft}m`;
    progEl.style.width = pct.toFixed(2) + "%";
  }
}

// ----------------- Init -----------------
document.addEventListener("DOMContentLoaded", () => {
  loadBudget();
  loadGreeting();
  setInterval(loadBudget, 10000);

  updateHome(1, "maplewood", 487500, 402345.12, 178);
  updateHome(2, "oakridge", 372000, 349221.58, 242);
  updateHome(3, "pinecrest", 268400, 210987.77, 193);
});

// ----------------- Daily Refresh -----------------
setInterval(() => {
  updateHome(1, "maplewood", 487500, 402345.12, 178);
  updateHome(2, "oakridge", 372000, 349221.58, 242);
  updateHome(3, "pinecrest", 268400, 210987.77, 193);
}, 1000 * 60 * 60 * 24);

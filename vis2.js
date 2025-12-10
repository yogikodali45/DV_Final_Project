let currentIndex = 0;
let dataset = [];
let scoreA = 0;
let scoreB = 0;

const dateLabel = document.getElementById("dateLabel");
const orb = document.getElementById("orb");
const girl = document.getElementById("girl");
const boy = document.getElementById("boy");
const scoreDisplay = document.getElementById("scoreDisplay");
const paramSelect = document.getElementById("paramSelect");

const params = {
    steps: ["A_steps", "B_steps"],
    calories: ["A_calories_in", "B_calories_in"],
    resting_hr: ["A_resting_hr", "B_resting_hr"],
    energy: ["A_energy", "B_energy"]
};

// Load CSV
fetch("data/final_dataset.csv")
    .then(res => res.text())
    .then(text => {
        dataset = parseCSV(text);
        startAnimation();
    });

function parseCSV(text) {
    const lines = text.trim().split("\n");
    const headers = lines[0].split(",");
    return lines.slice(1).map(row => {
        const cols = row.split(",");
        let obj = {};
        headers.forEach((h, i) => obj[h] = cols[i]);
        return obj;
    });
}

function startAnimation() {
    updateFrame();
    setInterval(updateFrame, 1500);
}

function updateFrame(reset = false) {
    const row = dataset[currentIndex];
    const selected = paramSelect.value;
    const [colA, colB] = params[selected];

    const valA = Number(row[colA]);
    const valB = Number(row[colB]);

    dateLabel.textContent = row.Date;

    // STRONG MOVEMENT for clear tug-of-war effect
    const diff = valB - valA;
    let pct = 50 + diff * 4;

    pct = Math.max(2, Math.min(98, pct));

    // Move orb
    orb.style.transform = `translate(${pct - 50}%, -50%)`;

    // Character leaning
    if (pct < 50) {
        girl.classList.add("pull-left");
        boy.classList.remove("pull-right");
    } else if (pct > 50) {
        boy.classList.add("pull-right");
        girl.classList.remove("pull-left");
    } else {
        girl.classList.remove("pull-left");
        boy.classList.remove("pull-right");
    }

    // Scoring
    if (!reset) {
        if (valA > valB) scoreA++;
        if (valB > valA) scoreB++;
    }

    scoreDisplay.textContent = `Score A: ${scoreA} | Score B: ${scoreB}`;

    currentIndex = (currentIndex + 1) % dataset.length;
}

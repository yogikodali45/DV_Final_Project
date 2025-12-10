let data = [];
let index = 0;

// Load CSV from vis3/data folder
fetch("data/personB_full.csv")
    .then(res => res.text())
    .then(text => {
        const rows = text.trim().split("\n").map(r => r.split(","));
        const header = rows[0];

        const idx = {
            date: header.indexOf("Date"),
            workout: header.indexOf("B_workout_min"),
            sleep: header.indexOf("B_sleep_hours"),
            steps: header.indexOf("B_steps"),
            weight: header.indexOf("B_weight"),
            protein: header.indexOf("B_protein_g"),
            carbs: header.indexOf("B_carbs_g")
        };

        for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            data.push({
                Date: r[idx.date],
                Workout: r[idx.workout],
                Sleep: r[idx.sleep],
                Steps: r[idx.steps],
                Weight: r[idx.weight],
                Protein: r[idx.protein],
                Carbs: r[idx.carbs]
            });
        }

        startCycle();
    });

function updateViz(d) {
    document.getElementById("stepsVal").innerText   = d.Steps;
    document.getElementById("sleepVal").innerText   = d.Sleep;
    document.getElementById("workoutVal").innerText = d.Workout;
    document.getElementById("weightVal").innerText  = d.Weight;
    document.getElementById("proteinVal").innerText = d.Protein;
    document.getElementById("carbVal").innerText    = d.Carbs;

    // DATE UPDATE
    document.getElementById("dateDisplay").innerText = d.Date;
}

function startCycle() {
    updateViz(data[index]);
    setInterval(() => {
        index = (index + 1) % data.length;
        updateViz(data[index]);
    }, 2000);
}

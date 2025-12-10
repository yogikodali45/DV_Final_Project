// ===== LOAD CSV FROM DATA FOLDER =====
d3.csv("./data/viz4_final_data.csv").then(data => {

    // Convert numbers
    data.forEach(d => {
        d.A_water_intake = +d.A_water_intake;
        d.A_recovery_score = +d.A_recovery_score;
        d.A_stress_level = +d.A_stress_level;
        d.A_activity_load = +d.A_activity_load;

        d.B_water_intake = +d.B_water_intake;
        d.B_recovery_score = +d.B_recovery_score;
        d.B_stress_level = +d.B_stress_level;
        d.B_activity_load = +d.B_activity_load;
    });

    // ===== POPULATE DATE DROPDOWN =====
    const dateSelect = document.getElementById("dateSelect");
    data.forEach(d => {
        const option = document.createElement("option");
        option.value = d.Date;
        option.textContent = d.Date;
        dateSelect.appendChild(option);
    });

    dateSelect.addEventListener("change", () => {
        const selected = data.find(r => r.Date === dateSelect.value);
        updateVis(selected);
    });

    // ===== CREATE SVG =====
    const width = 520, height = 520;
    const svg = d3.select("#viz4-svg-container")
        .append("svg")
        .attr("class", "viz4-svg")
        .attr("width", width)
        .attr("height", height);

    const cx = width / 2, cy = height / 2;

    // ===== ARC CONFIGURATION =====
    const configs = [
        { label: "HYDRATION ARC", radius: 200, A: d => d.A_water_intake, B: d => d.B_water_intake, max: 4 },
        { label: "RECOVERY ARC", radius: 165, A: d => d.A_recovery_score, B: d => d.B_recovery_score, max: 12 },
        { label: "STRESS ARC", radius: 130, A: d => d.A_stress_level, B: d => d.B_stress_level, max: 10 },
        { label: "ACTIVITY ARC", radius: 95, A: d => d.A_activity_load, B: d => d.B_activity_load, max: 80 }
    ];

    const arc = d3.arc()
        .innerRadius(d => d.radius - 10)
        .outerRadius(d => d.radius)
        .startAngle(0);

    const groups = svg.selectAll(".arc-group")
        .data(configs)
        .enter()
        .append("g")
        .attr("class", "arc-group")
        .attr("transform", `translate(${cx}, ${cy})`);

    groups.append("text")
        .attr("class", "metric-label")
        .attr("x", d => -d.radius)
        .attr("y", d => -d.radius + 10)
        .text(d => d.label);

    // ===== UPDATE VISUALIZATION =====
    function updateVis(d) {

        // Draw arcs for each metric
        groups.each(function(cfg) {
            const A = cfg.A(d);
            const B = cfg.B(d);

            const Aangle = (A / cfg.max) * Math.PI * 2;
            const Bangle = (B / cfg.max) * Math.PI * 2;

            d3.select(this).selectAll(".arc-a")
                .data([cfg])
                .join("path")
                .attr("class", "arc-a")
                .attr("d", arc.endAngle(Aangle));

            d3.select(this).selectAll(".arc-b")
                .data([cfg])
                .join("path")
                .attr("class", "arc-b")
                .attr("d", arc.endAngle(Bangle));
        });

        // Update insights
        generateInsights(d);
    }

    // ===== SMART INSIGHT ENGINE =====
    function generateInsights(d) {
        const list = document.getElementById("insight-list");
        const mainText = document.getElementById("insight-main");

        list.innerHTML = "";
        mainText.textContent = `Daily health comparison for ${d.Date}.`;

        // ————————— Hydration Insight —————————
        if (d.A_water_intake < d.B_water_intake) {
            add(`Person B is significantly better hydrated today, which may support stronger recovery.`);
        } else if (d.A_water_intake > d.B_water_intake) {
            add(`Person A maintains better hydration today, which may help balance stress levels.`);
        } else {
            add(`Both individuals show equal hydration, giving them a stable physiological baseline.`);
        }

        // ————————— Recovery Insight —————————
        if (d.A_recovery_score > d.B_recovery_score) {
            add(`Person A shows stronger recovery efficiency, possibly supported by lower stress or consistent hydration.`);
        } else if (d.A_recovery_score < d.B_recovery_score) {
            add(`Person B recovers more effectively today, suggesting more restorative rest patterns.`);
        } else {
            add(`Recovery levels are identical for both, indicating similar rest quality.`);
        }

        // ————————— Stress Insight —————————
        if (d.A_stress_level > d.B_stress_level) {
            add(`Person A experiences higher stress today, which is notable despite lower activity load.`);
        } else if (d.A_stress_level < d.B_stress_level) {
            add(`Person B shows elevated stress levels, likely related to their higher activity load.`);
        } else {
            add(`Both individuals display similar stress levels today.`);
        }

        // ————————— Activity Load Insight —————————
        if (d.A_activity_load > d.B_activity_load) {
            add(`Person A shows greater activity load today, which may support their stronger recovery.`);
        } else if (d.A_activity_load < d.B_activity_load) {
            add(`Person B maintains a higher activity load, consistent with their stronger hydration habits.`);
        } else {
            add(`Activity patterns are equal for both individuals today.`);
        }

        // Utility function
        function add(msg) {
            const li = document.createElement("li");
            li.textContent = msg;
            list.appendChild(li);
        }
    }

    // Initial render
    updateVis(data[0]);
});

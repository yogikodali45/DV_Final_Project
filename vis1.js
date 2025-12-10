// =========================
// SPIRAL + EMOJI UNIVERSE
// PERSON A — Visualization 1
// =========================

// Load the CSV inside vis1/data/
d3.csv("data/final_dataset.csv").then(data => {

    // Extract required fields for Person A
    const cleaned = data.map(d => ({
        date: d.Date,
        glucose: +d.A_fasting_glucose,
        sleep: +d.A_sleep_hours,
        steps: +d.A_steps,
        calories: +d.A_calories_in,
    }));

    // SVG Setup
    const width = window.innerWidth;
    const height = window.innerHeight * 0.85;

    const svg = d3.select("#universe")
        .attr("width", width)
        .attr("height", height);

    // Spiral parameters
    const centerX = width / 2;
    const centerY = height / 2;
    const total = cleaned.length;
    const coilSpacing = 7;
    const angleStep = 0.25;

    // Convert data points → spiral coordinates
    const nodes = cleaned.map((d, i) => {
        const angle = i * angleStep;
        const radius = coilSpacing * i;
        return {
            ...d,
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    });

    // Tooltip reference
    const tooltip = d3.select("#tooltip");

    // Select emoji for each data point using health rules
    function selectEmoji(d) {
        const glucose = d.glucose;
        const sleep = d.sleep;
        const steps = d.steps;

        if (glucose < 95 && sleep >= 7 && steps > 8000) return "😁"; // very healthy
        if (glucose < 110 && sleep >= 6) return "🙂"; // normal
        if (sleep < 6) return "😴"; // low sleep
        if (glucose >= 120) return "😵"; // high glucose
        if (steps < 4000) return "🥱"; // low activity

        return "😊"; // default
    }

    // Draw emojis
    const elements = svg.selectAll("text")
        .data(nodes)
        .enter()
        .append("text")
        .text(d => selectEmoji(d))
        .attr("x", d => d.x)
        .attr("y", d => d.y)
        .style("font-size", "28px")
        .style("filter", "drop-shadow(0 0 10px gold)")
        .style("cursor", "pointer")
        .on("mouseover", (event, d) => {
            tooltip
                .style("left", (event.pageX + 20) + "px")
                .style("top", (event.pageY - 20) + "px")
                .style("opacity", 1)
                .html(`
                    <strong>Date:</strong> ${d.date}<br>
                    <strong>Glucose:</strong> ${d.glucose}<br>
                    <strong>Sleep:</strong> ${d.sleep} hrs<br>
                    <strong>Steps:</strong> ${d.steps}<br>
                    <strong>Calories:</strong> ${d.calories}
                `);
        })
        .on("mouseout", () => {
            tooltip.style("opacity", 0);
        });

    // ==============
    // ROTATION LOGIC
    // ==============
    let angleOffset = 0;
    let rotationSpeed = 0.0025;
    let rotating = true;

    d3.timer(() => {
        if (!rotating) return;

        angleOffset += rotationSpeed;

        elements.attr("transform", d => {
            const dx = d.x - centerX;
            const dy = d.y - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const baseAngle = Math.atan2(dy, dx);

            const newX = centerX + dist * Math.cos(baseAngle + angleOffset);
            const newY = centerY + dist * Math.sin(baseAngle + angleOffset);

            return `translate(${newX - d.x}, ${newY - d.y})`;
        });
    });

    // Pause/Resume Buttons
    d3.select("#pauseBtn").on("click", () => rotating = false);
    d3.select("#resumeBtn").on("click", () => rotating = true);

});



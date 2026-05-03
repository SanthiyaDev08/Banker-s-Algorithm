let n, m;

function generateInputs() {
    n = parseInt(document.getElementById("processes").value);
    m = parseInt(document.getElementById("resources").value);

    // ❌ validation
    if (isNaN(n) || isNaN(m) || n <= 0 || m <= 0) {
        alert("Enter valid number of processes and resources!");
        return;
    }

    let html = "";

    // 🔹 Allocation Matrix
    html += "<h3>Allocation Matrix</h3>";
    html += "<table>";
    for (let i = 0; i < n; i++) {
        html += "<tr>";
        for (let j = 0; j < m; j++) {
            html += `<td><input type="number" id="alloc${i}${j}" min="0"></td>`;
        }
        html += "</tr>";
    }
    html += "</table>";

    // 🔹 Max Matrix
    html += "<h3>Max Matrix</h3>";
    html += "<table>";
    for (let i = 0; i < n; i++) {
        html += "<tr>";
        for (let j = 0; j < m; j++) {
            html += `<td><input type="number" id="max${i}${j}" min="0"></td>`;
        }
        html += "</tr>";
    }
    html += "</table>";

    // 🔹 Total Resources (IMPORTANT CHANGE)
    html += "<h3>Total Resources</h3>";
    html += "<div>";
    for (let j = 0; j < m; j++) {
        html += `<input type="number" id="total${j}" min="0" placeholder="R${j}"> `;
    }
    html += "</div>";

    document.getElementById("tables").innerHTML = html;
}
function calculate() {
    let alloc = [], max = [], need = [], avail = [], total = [];

    // 🔹 STEP 1: Read Allocation & Max and compute Need
    for (let i = 0; i < n; i++) {
        alloc[i] = [];
        max[i] = [];
        need[i] = [];

        for (let j = 0; j < m; j++) {
            let a = document.getElementById(`alloc${i}${j}`).value;
            let b = document.getElementById(`max${i}${j}`).value;

            // ❌ validation
            if (a === "" || b === "") {
                alert("Fill all Allocation and Max values!");
                return;
            }

            alloc[i][j] = parseInt(a);
            max[i][j] = parseInt(b);

            // ❌ invalid logic
            if (alloc[i][j] > max[i][j]) {
                alert(`Allocation cannot exceed Max for P${i}`);
                return;
            }

            // ✅ Need calculation
            need[i][j] = max[i][j] - alloc[i][j];
        }
    }

    // 🔹 STEP 2: Read Total Resources
    for (let j = 0; j < m; j++) {
        let val = document.getElementById(`total${j}`).value;

        if (val === "") {
            alert("Fill Total Resources!");
            return;
        }

        total[j] = parseInt(val);
    }

    // 🔹 STEP 3: Compute Available = Total - Allocation sum
    for (let j = 0; j < m; j++) {
        let sum = 0;

        for (let i = 0; i < n; i++) {
            sum += alloc[i][j];
        }

        avail[j] = total[j] - sum;

        // ❌ invalid system state
        if (avail[j] < 0) {
            alert("Invalid input! Allocation exceeds total resources.");
            return;
        }
    }

    // 🔹 STEP 4: Banker’s Safety Algorithm
    let finish = Array(n).fill(false);
    let safeSeq = [];
    let count = 0;

    while (count < n) {
        let found = false;

        for (let i = 0; i < n; i++) {
            if (!finish[i]) {
                let canRun = true;

                for (let j = 0; j < m; j++) {
                    if (need[i][j] > avail[j]) {
                        canRun = false;
                        break;
                    }
                }

                // ✅ If process can run
                if (canRun) {
                    for (let j = 0; j < m; j++) {
                        avail[j] += alloc[i][j];
                    }

                    safeSeq.push("P" + i);
                    finish[i] = true;
                    count++;
                    found = true;
                }
            }
        }

        // ❌ No process can run → unsafe
        if (!found) {
            document.getElementById("result").innerText = "UNSAFE STATE ❌";
            return;
        }
    }

    // 🔹 STEP 5: Display Result
    let availText = "Available: ";
    for (let j = 0; j < m; j++) {
        availText += avail[j] + " ";
    }

    document.getElementById("result").innerText =
        availText + "\nSAFE STATE ✅ Sequence: " + safeSeq.join(" → ");
}
document.addEventListener("DOMContentLoaded", function() {
    const servicesTable = document.getElementById("servicesTable").getElementsByTagName("tbody")[0];
    const addServiceBtn = document.getElementById("addService");
    const subtotalEl = document.getElementById("subtotal");
    const hstEl = document.getElementById("hst");
    const totalEl = document.getElementById("total");
    const downloadBtn = document.getElementById("downloadBtn");

    function updateTotals() {
        let subtotal = 0;
        document.querySelectorAll(".cost").forEach(input => {
            subtotal += parseFloat(input.value) || 0;
        });
        let hst = subtotal * 0.13;
        let total = subtotal + hst;
        subtotalEl.textContent = subtotal.toFixed(2);
        hstEl.textContent = hst.toFixed(2);
        totalEl.textContent = total.toFixed(2);
    }

    addServiceBtn.addEventListener("click", function() {
        const newRow = servicesTable.insertRow();
        newRow.innerHTML = `
            <td><input type="text" name="serviceDesc[]"></td>
            <td><input type="number" name="serviceCost[]" class="cost" step="0.01"></td>
            <td><button type="button" class="removeService">Remove</button></td>
        `;
    });

    servicesTable.addEventListener("input", updateTotals);
    servicesTable.addEventListener("click", function(e) {
        if (e.target.classList.contains("removeService")) {
            e.target.closest("tr").remove();
            updateTotals();
        }
    });

    // Signature pad functionality
    const canvas = document.getElementById("signature-pad");
    const ctx = canvas.getContext("2d");
    let drawing = false;

    canvas.addEventListener("mousedown", e => {
        drawing = true;
        ctx.beginPath();
        ctx.moveTo(e.offsetX, e.offsetY);
    });

    canvas.addEventListener("mousemove", e => {
        if (drawing) {
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.strokeStyle = "#fff";
            ctx.stroke();
        }
    });

    canvas.addEventListener("mouseup", () => { drawing = false; });
    canvas.addEventListener("mouseout", () => { drawing = false; });

    document.getElementById("clearSignature").addEventListener("click", () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    document.getElementById("saveSignature").addEventListener("click", () => {
        const dataURL = canvas.toDataURL();
        const link = document.createElement("a");
        link.href = dataURL;
        link.download = "signature.png";
        link.click();
    });

    // Download form as JSON
    downloadBtn.addEventListener("click", function() {
        const formData = new FormData(document.getElementById("workOrderForm"));
        let obj = {};
        formData.forEach((value, key) => {
            if (!obj[key]) {
                obj[key] = value;
            } else {
                if (!Array.isArray(obj[key])) obj[key] = [obj[key]];
                obj[key].push(value);
            }
        });

        const blob = new Blob([JSON.stringify(obj, null, 2)], {type: "application/json"});
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "workorder.json";
        a.click();
        URL.revokeObjectURL(url);
    });
});

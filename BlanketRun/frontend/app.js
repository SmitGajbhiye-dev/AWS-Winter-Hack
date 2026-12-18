
const API_BASE = "https://d6ve7f3j5p76nfu5z6ld3uygsq0ilnnm.lambda-url.ap-southeast-2.on.aws/api";

let data = {
    donations: [],
    requests: [],
    deliveries: []
};

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Something went wrong.");
    }

    return result;
}

async function loadData() {
    try {
        data = await apiRequest("/state");
        renderAll();
    } catch (error) {
        console.error(error);
        alert("Could not connect to BlanketRun backend. Make sure Flask is running.");
    }
}

function updateDashboard() {
    const total = data.donations.reduce((sum, d) => sum + d.quantity, 0);
    const available = data.donations.reduce((sum, d) => sum + d.available, 0);
    const open = data.requests.filter(r => r.status === "Open").length;
    const delivered = data.deliveries.filter(d => d.status === "Delivered").length;

    document.getElementById("totalDonations").textContent = total;
    document.getElementById("availableStock").textContent = available;
    document.getElementById("openRequests").textContent = open;
    document.getElementById("deliveriesCount").textContent = delivered;
}

function renderDonations() {
    const table = document.getElementById("donationTable");
    table.innerHTML = "";

    data.donations.forEach(donation => {
        const row = document.createElement("tr");

        const name = document.createElement("td");
        name.textContent = "❄ " + donation.item;

        const quantity = document.createElement("td");
        quantity.textContent = `${donation.available} / ${donation.quantity}`;

        const status = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "status";
        badge.textContent = donation.available > 0 ? "Available" : "Out of stock";
        status.appendChild(badge);

        row.append(name, quantity, status);
        table.appendChild(row);
    });
}

function renderRequests() {
    const container = document.getElementById("requestList");
    container.innerHTML = "";

    data.requests.forEach(shelterRequest => {
        const card = document.createElement("div");
        card.className = "request-card";

        const heading = document.createElement("strong");
        heading.textContent = shelterRequest.shelter;

        const description = document.createElement("p");
        description.textContent =
            `${shelterRequest.quantity} ${shelterRequest.item} · ${shelterRequest.status}`;

        card.append(heading, description);

        if (shelterRequest.status === "Open") {
            const button = document.createElement("button");
            button.className = "secondary-btn";
            button.textContent = "Match & Reserve";

            button.addEventListener("click", () => {
                reserveDonation(shelterRequest.id);
            });

            card.appendChild(button);
        }

        container.appendChild(card);
    });
}

function renderDeliveries() {
    const container = document.getElementById("deliveryList");
    container.innerHTML = "";

    if (data.deliveries.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No deliveries yet. Match a shelter request to begin.";
        message.style.color = "#8491a5";
        message.style.fontSize = "12px";
        container.appendChild(message);
        return;
    }

    data.deliveries.forEach(delivery => {
        const row = document.createElement("div");
        row.className = "delivery-row";

        const info = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = delivery.shelter;

        const details = document.createElement("br");
        const small = document.createElement("small");
        small.textContent = `${delivery.quantity} ${delivery.item}`;

        info.append(name, details, small);

        const button = document.createElement("button");
        button.className = "secondary-btn";
        button.textContent = delivery.status;

        if (delivery.status === "Reserved") {
            button.addEventListener("click", () => {
                markDelivered(delivery.id);
            });
        } else {
            button.disabled = true;
        }

        row.append(info, button);
        container.appendChild(row);
    });
}

async function reserveDonation(requestId) {
    const shelterRequest = data.requests.find(r => r.id === requestId);

    if (!shelterRequest) return;

    const confirmed = confirm(
        `Reserve ${shelterRequest.quantity} ${shelterRequest.item} for ${shelterRequest.shelter}?`
    );

    if (!confirmed) return;

    try {
        const result = await apiRequest(
            `/requests/${encodeURIComponent(requestId)}/reserve`,
            { method: "POST" }
        );

        await loadData();
        alert(result.message);
    } catch (error) {
        alert(error.message);
        await loadData();
    }
}

async function markDelivered(deliveryId) {
    try {
        const result = await apiRequest(
            `/deliveries/${encodeURIComponent(deliveryId)}`,
            { method: "PATCH" }
        );

        await loadData();
        alert(result.message);
    } catch (error) {
        alert(error.message);
    }
}

function renderAll() {
    updateDashboard();
    renderDonations();
    renderRequests();
    renderDeliveries();
}

// Donation modal
const donationModal = document.getElementById("donationModal");

document.getElementById("addDonationBtn").addEventListener("click", () => {
    donationModal.classList.remove("hidden");
});

document.getElementById("closeDonation").addEventListener("click", () => {
    donationModal.classList.add("hidden");
});

document.getElementById("donationForm").addEventListener("submit", async event => {
    event.preventDefault();

    const item = document.getElementById("donationItem").value;
    const quantity = Number(document.getElementById("donationQuantity").value);

    if (!Number.isInteger(quantity) || quantity <= 0) return;

    try {
        await apiRequest("/donations", {
            method: "POST",
            body: JSON.stringify({ item, quantity })
        });

        await loadData();
        event.target.reset();
        donationModal.classList.add("hidden");
        alert("Donation successfully added!");
    } catch (error) {
        alert(error.message);
    }
});

// Shelter request modal
const requestModal = document.getElementById("requestModal");

document.getElementById("addRequestBtn").addEventListener("click", () => {
    requestModal.classList.remove("hidden");
});

document.getElementById("closeRequest").addEventListener("click", () => {
    requestModal.classList.add("hidden");
});

document.getElementById("requestForm").addEventListener("submit", async event => {
    event.preventDefault();

    const shelter = document.getElementById("shelterName").value.trim();
    const item = document.getElementById("requestItem").value;
    const quantity = Number(document.getElementById("requestQuantity").value);

    if (!shelter || !Number.isInteger(quantity) || quantity <= 0) return;

    try {
        await apiRequest("/requests", {
            method: "POST",
            body: JSON.stringify({ shelter, item, quantity })
        });

        await loadData();
        event.target.reset();
        requestModal.classList.add("hidden");
        alert("Shelter request successfully added!");
    } catch (error) {
        alert(error.message);
    }
});

// Load application data from Flask
loadData();

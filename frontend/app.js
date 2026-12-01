const API_BASE_URL = "http://127.0.0.1:8000";

requireAuth();

const TOKEN = getToken();

const AUTH_HEADERS = {
    "Authorization": `Bearer ${TOKEN}`
};

async function checkSystemHealth() {

    const statusText =
        document.querySelector(".status");

    try {

        const response = await fetch(
            `${API_BASE_URL}/health`
        );

        if (!response.ok) {
            throw new Error("Health check failed");
        }

        const data = await response.json();

        if (data.status === "healthy") {

            statusText.innerHTML = `
                <span class="status-dot"></span>
                System Online
            `;

        } else {

            statusText.innerHTML = `
                <span class="status-dot status-error"></span>
                Database Disconnected
            `;
        }

    } catch (error) {

        console.error(error);

        statusText.innerHTML = `
            <span class="status-dot status-error"></span>
            API Offline
        `;
    }
}

async function loadDashboard() {
    const message = document.getElementById("message");

    try {
        message.textContent = "Loading dashboard...";

        const response = await fetch(
            `${API_BASE_URL}/production-batches/dashboard/summary`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load dashboard data");
        }

        const data = await response.json();

        document.getElementById("totalRawMaterials").textContent =
            data.total_raw_materials;

        document.getElementById("lowStockMaterials").textContent =
            data.low_stock_materials;

        document.getElementById("totalProducts").textContent =
            data.total_products;

        document.getElementById("totalBatches").textContent =
            data.total_batches;

        document.getElementById("qcPendingBatches").textContent =
            data.qc_pending_batches;

        document.getElementById("finishedStock").textContent =
            data.total_finished_product_stock;

        document.getElementById("plannedBatches").textContent =
            data.planned_batches;

        document.getElementById("inProgressBatches").textContent =
            data.in_progress_batches;

        document.getElementById("qcPendingStatus").textContent =
            data.qc_pending_batches;

        document.getElementById("completedBatches").textContent =
            data.completed_batches;

        document.getElementById("qcFailedBatches").textContent =
            data.qc_failed_batches;

        document.getElementById("lastUpdated").textContent =
            `Last updated: ${new Date().toLocaleTimeString()}`;

        message.textContent =
            "Dashboard data loaded successfully.";

    } catch (error) {
        console.error(error);

        message.textContent =
            "Unable to connect to ChemiCo API. Make sure FastAPI is running.";
    }
}

function viewLowStock() {
    window.open(
        `${API_BASE_URL}/docs#/Raw%20Materials/get_low_stock_materials_raw_materials_low_stock_get`,
        "_blank"
    );
}


document.addEventListener("DOMContentLoaded", () => {
    const refreshBtn = document.getElementById("refreshBtn");
    if (refreshBtn) {
        refreshBtn.addEventListener("click", () => {
            loadDashboard();
            checkSystemHealth();
        });
    }

    loadDashboard();
    checkSystemHealth();
});
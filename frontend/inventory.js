requireAuth();

const TOKEN = getToken();

const AUTH_HEADERS = {
    "Authorization": `Bearer ${TOKEN}`
};

const API_BASE_URL = "http://127.0.0.1:8000";

async function loadInventory() {

    const table = document.getElementById("inventoryTable");
    const materialCount = document.getElementById("materialCount");
    const lowStockContainer =
        document.getElementById("lowStockContainer");

    try {

        const response = await fetch(
            `${API_BASE_URL}/raw-materials/`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load inventory");
        }

        const materials = await response.json();

        materialCount.textContent =
            `${materials.length} materials`;

        table.innerHTML = "";

        materials.forEach(material => {

            const isLowStock =
                material.minimum_stock > 0 &&
                material.current_stock <= material.minimum_stock;

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${material.code}</td>

                <td>
                    <strong>${material.name}</strong>
                </td>

                <td>${material.unit}</td>

                <td>
                    ${material.current_stock}
                </td>

                <td>
                    ${material.minimum_stock}
                </td>

                <td>
                    <span class="${isLowStock
                        ? "badge badge-warning"
                        : "badge badge-ok"}">
                        ${isLowStock
                            ? "LOW STOCK"
                            : "OK"}
                    </span>
                </td>
            `;

            table.appendChild(row);
        });


        const lowStockResponse = await fetch(
            `${API_BASE_URL}/raw-materials/low-stock`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!lowStockResponse.ok) {
            throw new Error("Failed to load low stock materials");
        }

        const lowStockMaterials =
            await lowStockResponse.json();


        if (lowStockMaterials.length === 0) {

            lowStockContainer.innerHTML =
                `<p class="empty-message">
                    No materials require replenishment.
                </p>`;

        } else {

            lowStockContainer.innerHTML =
                lowStockMaterials.map(material => `
                    <div class="low-stock-item">
                        <strong>${material.name}</strong>
                        <span>
                            ${material.current_stock}
                            ${material.unit}
                            remaining
                        </span>
                    </div>
                `).join("");
        }

    } catch (error) {

        console.error(error);

        table.innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load inventory.
                </td>
            </tr>
        `;

        lowStockContainer.innerHTML =
            "Unable to connect to ChemiCo API.";
    }
}


document
    .getElementById("refreshBtn")
    .addEventListener("click", loadInventory);


loadInventory();
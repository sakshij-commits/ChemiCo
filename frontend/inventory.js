requireAuth();

const TOKEN = getToken();

const AUTH_HEADERS = {
    "Authorization": `Bearer ${TOKEN}`,
    "Content-Type": "application/json"
};

const API_BASE_URL = "http://127.0.0.1:8000";


/* ================================
   LOAD INVENTORY
================================ */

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


/* ================================
   ADD MATERIAL MODAL
================================ */

function openAddMaterialModal() {

    const modal =
        document.getElementById("addMaterialModal");

    modal.classList.add("active");

    document.getElementById("addMaterialForm").reset();

    document.getElementById("addMaterialMessage").textContent = "";
    document.getElementById("addMaterialMessage").className =
        "modal-message";
}


function closeAddMaterialModal() {

    document
        .getElementById("addMaterialModal")
        .classList.remove("active");
}


/* ================================
   ADD MATERIAL
================================ */

async function addMaterial(event) {

    event.preventDefault();

    const message =
        document.getElementById("addMaterialMessage");

    const data = {
        name: document.getElementById("materialName").value.trim(),
        code: document.getElementById("materialCode").value.trim(),
        unit: document.getElementById("materialUnit").value.trim(),
        minimum_stock: Number(
            document.getElementById("minimumStock").value
        ),
        current_stock: Number(
            document.getElementById("initialStock").value
        ),
        description:
            document.getElementById("materialDescription").value.trim()
    };


    try {

        message.textContent = "Adding material...";
        message.className = "modal-message";


        const response = await fetch(
            `${API_BASE_URL}/raw-materials/`,
            {
                method: "POST",
                headers: AUTH_HEADERS,
                body: JSON.stringify(data)
            }
        );


        const result = await response.json();

        if (!response.ok) {

            let errorMessage = "Failed to update stock";

            if (result.detail) {
                errorMessage =
                    typeof result.detail === "string"
                        ? result.detail
                        : JSON.stringify(result.detail);
            }

            throw new Error(errorMessage);
        }


        message.textContent =
            "Material added successfully.";

        message.className =
            "modal-message success";


        await loadInventory();


        setTimeout(() => {
            closeAddMaterialModal();
        }, 800);


    } catch (error) {

        console.error(error);

        message.textContent =
            error.message;

        message.className =
            "modal-message error";
    }
}


/* ================================
   UPDATE STOCK MODAL
================================ */

function openStockModal() {

    const modal =
        document.getElementById("stockModal");

    const select =
        document.getElementById("stockMaterial");

    select.innerHTML =
        `<option value="">Loading materials...</option>`;

    modal.classList.add("active");

    loadMaterialsForStock();
}


function closeStockModal() {

    document
        .getElementById("stockModal")
        .classList.remove("active");
}


/* ================================
   LOAD MATERIALS INTO STOCK SELECT
================================ */

async function loadMaterialsForStock() {

    const select =
        document.getElementById("stockMaterial");

    try {

        const response = await fetch(
            `${API_BASE_URL}/raw-materials/`,
            {
                headers: AUTH_HEADERS
            }
        );


        if (!response.ok) {
            throw new Error("Failed to load materials");
        }


        const materials =
            await response.json();


        select.innerHTML =
            `<option value="">Select material</option>`;


        materials.forEach(material => {

            const option =
                document.createElement("option");

            option.value = material.id;

            option.textContent =
                `${material.code} — ${material.name}`;

            select.appendChild(option);
        });


    } catch (error) {

        console.error(error);

        select.innerHTML =
            `<option value="">
                Unable to load materials
            </option>`;
    }
}


/* ================================
   UPDATE STOCK
================================ */

async function updateStock(event) {

    event.preventDefault();

    const message =
        document.getElementById("stockMessage");


    const materialId =
        document.getElementById("stockMaterial").value;

    const transactionType =
        document.getElementById("stockType").value;

    const quantity =
        Number(
            document.getElementById("stockQuantity").value
        );

    const reference =
        document.getElementById("stockReference").value.trim();


    if (!materialId) {

        message.textContent =
            "Please select a material.";

        message.className =
            "modal-message error";

        return;
    }


    try {

        message.textContent =
            "Updating stock...";

        message.className =
            "modal-message";


        const response = await fetch(
            `${API_BASE_URL}/raw-materials/${materialId}/stock`,
            {
                method: "PATCH",
                headers: AUTH_HEADERS,
                body: JSON.stringify({
                    quantity: quantity,
                    operation: transactionType === "IN"
                        ? "add"
                        : "remove"
                })
            }
        );


        const result =
            await response.json();


        if (!response.ok) {

            throw new Error(
                result.detail || "Failed to update stock"
            );
        }


        message.textContent =
            "Stock updated successfully.";

        message.className =
            "modal-message success";


        await loadInventory();


        setTimeout(() => {
            closeStockModal();
        }, 800);


    } catch (error) {

        console.error(error);

        message.textContent =
            error.message;

        message.className =
            "modal-message error";
    }
}


/* ================================
   FORM EVENTS
================================ */

document
    .getElementById("addMaterialForm")
    .addEventListener("submit", addMaterial);


document
    .getElementById("stockForm")
    .addEventListener("submit", updateStock);


/* ================================
   CLOSE MODAL WHEN CLICKING OUTSIDE
================================ */

document
    .getElementById("addMaterialModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            closeAddMaterialModal();
        }
    });


document
    .getElementById("stockModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            closeStockModal();
        }
    });


/* ================================
   REFRESH
================================ */

document
    .getElementById("refreshBtn")
    .addEventListener("click", loadInventory);


/* ================================
   INITIAL LOAD
================================ */

loadInventory();
const API_BASE_URL = "http://127.0.0.1:8000";

requireAuth();

const TOKEN = localStorage.getItem("access_token");

const AUTH_HEADERS = {
    "Authorization": `Bearer ${TOKEN}`,
    "Content-Type": "application/json"
};


// =========================
// Load Products
// =========================

async function loadProducts() {
    const table = document.getElementById("productTable");
    const count = document.getElementById("productCount");

    try {
        const response = await fetch(
            `${API_BASE_URL}/products/`,
            {
                method: "GET",
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        const products = await response.json();

        count.textContent = `${products.length} products`;

        if (products.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5">
                        No products found.
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = products.map(product => `
            <tr>
                <td>${product.code}</td>
                <td>${product.name}</td>
                <td>${product.unit}</td>
                <td>0</td>
                <td>
                    <span class="status-badge">
                        ${product.is_active ? "Active" : "Inactive"}
                    </span>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Load products error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="5">
                    Failed to load products.
                </td>
            </tr>
        `;
    }
}


// =========================
// Modal Controls
// =========================

function openProductModal() {
    const modal = document.getElementById("addProductModal");

    if (!modal) {
        console.error("addProductModal not found");
        return;
    }

    modal.classList.add("active");
}

function closeProductModal() {
    const modal = document.getElementById("addProductModal");
    const form = document.getElementById("addProductForm");

    if (modal) {
        modal.classList.remove("active");
    }

    if (form) {
        form.reset();
    }
}


// =========================
// Add Product
// =========================

async function addProduct(event) {
    event.preventDefault();

    console.log("Add Product form submitted");

    const name = document.getElementById("productName").value.trim();
    const code = document.getElementById("productCode").value.trim();
    const unit = document.getElementById("productUnit").value.trim();
    const description = document.getElementById("productDescription").value.trim();

    if (!name || !code || !unit) {
        alert("Please fill in all required fields.");
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/products/`,
            {
                method: "POST",
                headers: AUTH_HEADERS,
                body: JSON.stringify({
                    name: name,
                    code: code,
                    unit: unit,
                    description: description || null
                })
            }
        );

        const data = await response.json();

        console.log("Create product response:", response.status, data);

        if (!response.ok) {
            throw new Error(
                data.detail || "Failed to create product"
            );
        }

        alert("Product created successfully.");

        closeProductModal();
        await loadProducts();

    } catch (error) {
        console.error("Create product error:", error);
        alert(error.message);
    }
}


// =========================
// Page Setup
// =========================

document.addEventListener("DOMContentLoaded", () => {

    console.log("Products page loaded");

    const addButton = document.getElementById("addProductBtn");
    const closeButton = document.getElementById("closeProductModal");
    const cancelButton = document.getElementById("cancelProductBtn");
    const form = document.getElementById("addProductForm");
    const refreshButton = document.getElementById("refreshBtn");
    const modal = document.getElementById("addProductModal");

    if (!addButton) {
        console.error("addProductBtn not found");
    } else {
        addButton.addEventListener("click", openProductModal);
    }

    if (!closeButton) {
        console.error("closeProductModal not found");
    } else {
        closeButton.addEventListener("click", closeProductModal);
    }

    if (!cancelButton) {
        console.error("cancelProductBtn not found");
    } else {
        cancelButton.addEventListener("click", closeProductModal);
    }

    if (!form) {
        console.error("addProductForm not found");
    } else {
        form.addEventListener("submit", addProduct);
    }

    if (refreshButton) {
        refreshButton.addEventListener("click", loadProducts);
    }

    if (modal) {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeProductModal();
            }
        });
    }

    loadProducts();
});
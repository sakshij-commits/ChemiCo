requireAuth();

const TOKEN = getToken();

const AUTH_HEADERS = {
    "Authorization": `Bearer ${TOKEN}`
};

const API_BASE_URL = "http://127.0.0.1:8000";

async function loadProducts() {

    const table =
        document.getElementById("productTable");

    const productCount =
        document.getElementById("productCount");

    try {

        const response = await fetch(
            `${API_BASE_URL}/products/`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        const products = await response.json();

        productCount.textContent =
            `${products.length} products`;

        table.innerHTML = "";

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


        for (const product of products) {

            let stock = 0;

            try {

                const inventoryResponse = await fetch(
                    `${API_BASE_URL}/product-inventory/${product.id}`,
                    {
                        headers: AUTH_HEADERS
                    }
                );

                if (inventoryResponse.ok) {

                    const inventory =
                        await inventoryResponse.json();

                    stock = inventory.current_stock;
                }

            } catch (error) {

                console.error(
                    "Unable to load product inventory:",
                    error
                );
            }


            const row =
                document.createElement("tr");

            row.innerHTML = `
                <td>
                    ${product.code}
                </td>

                <td>
                    <strong>${product.name}</strong>
                </td>

                <td>
                    ${product.unit}
                </td>

                <td>
                    ${stock} ${product.unit}
                </td>

                <td>
                    <span class="badge badge-ok">
                        ACTIVE
                    </span>
                </td>
            `;

            table.appendChild(row);
        }

    } catch (error) {

        console.error(error);

        table.innerHTML = `
            <tr>
                <td colspan="5">
                    Unable to load products.
                </td>
            </tr>
        `;

        productCount.textContent = "Error";
    }
}


document
    .getElementById("refreshBtn")
    .addEventListener(
        "click",
        loadProducts
    );


loadProducts();
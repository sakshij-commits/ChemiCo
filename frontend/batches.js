requireAuth();

const TOKEN = getToken();

const AUTH_HEADERS = {
    "Authorization": `Bearer ${TOKEN}`
};

const API_BASE_URL = "http://127.0.0.1:8000";

async function loadBatches() {

    const table = document.getElementById("batchTable");
    const batchCount = document.getElementById("batchCount");

    try {

        const response = await fetch(
            `${API_BASE_URL}/production-batches/`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load production batches");
        }

        const batches = await response.json();

        batchCount.textContent =
            `${batches.length} batches`;

        table.innerHTML = "";

        if (batches.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="7">
                        No production batches found.
                    </td>
                </tr>
            `;

            return;
        }


        for (const batch of batches) {

            let productName = "Unknown";

            try {

                const productResponse = await fetch(
                    `${API_BASE_URL}/products/${batch.product_id}`,
                    {
                        headers: AUTH_HEADERS
                    }
                );

                if (productResponse.ok) {

                    const product =
                        await productResponse.json();

                    productName = product.name;
                }

            } catch (error) {

                console.error(
                    "Unable to load product:",
                    error
                );
            }


            const row = document.createElement("tr");

            const statusClass =
                batch.status.toLowerCase().replace("_", "-");

            row.innerHTML = `
                <td>
                    <strong>${batch.batch_number}</strong>
                </td>

                <td>
                    ${productName}
                </td>

                <td>
                    ${batch.planned_quantity}
                    ${batch.unit}
                </td>

                <td>
                    ${batch.produced_quantity ?? "-"}
                    ${batch.produced_quantity
                        ? batch.unit
                        : ""}
                </td>

                <td>
                    <span class="batch-status ${statusClass}">
                        ${batch.status.replace("_", " ")}
                    </span>
                </td>

                <td>
                    ${new Date(
                        batch.created_at
                    ).toLocaleDateString()}
                </td>

                <td>
                    <button
                        class="view-button"
                        onclick="viewTraceability(${batch.id})">
                        Trace
                    </button>
                </td>
            `;

            table.appendChild(row);
        }

    } catch (error) {

        console.error(error);

        table.innerHTML = `
            <tr>
                <td colspan="7">
                    Unable to load production batches.
                </td>
            </tr>
        `;

        batchCount.textContent = "Error";
    }
}


async function viewTraceability(batchId) {

    const details =
        document.getElementById("batchDetails");

    details.innerHTML =
        "Loading batch traceability...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/production-batches/${batchId}/traceability`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(
                "Failed to load traceability"
            );
        }

        const data = await response.json();

        const batch = data.batch;

        let materialsHTML = "";

        data.materials.forEach(material => {

            materialsHTML += `
                <div class="trace-row">
                    <span>
                        ${material.raw_material_name}
                        (${material.raw_material_code})
                    </span>

                    <strong>
                        ${material.consumed_quantity}
                        ${material.unit}
                    </strong>
                </div>
            `;
        });


        let qcHTML = "";

        if (data.qc_reports.length === 0) {

            qcHTML = `
                <p class="empty-message">
                    No QC reports available.
                </p>
            `;

        } else {

            data.qc_reports.forEach(report => {

                qcHTML += `
                    <div class="trace-row">
                        <span>
                            ${report.test_name}
                            — ${report.parameter}
                        </span>

                        <strong>
                            ${report.result}
                        </strong>
                    </div>
                `;
            });
        }


        details.innerHTML = `

            <div class="trace-summary">

                <div>
                    <span>Batch</span>
                    <strong>
                        ${batch.batch_number}
                    </strong>
                </div>

                <div>
                    <span>Product</span>
                    <strong>
                        ${data.product_name}
                    </strong>
                </div>

                <div>
                    <span>Recipe</span>
                    <strong>
                        Version ${data.recipe_version}
                    </strong>
                </div>

                <div>
                    <span>Status</span>
                    <strong>
                        ${batch.status.replace("_", " ")}
                    </strong>
                </div>

            </div>


            <h4 class="trace-heading">
                Consumed Materials
            </h4>

            ${materialsHTML}


            <h4 class="trace-heading">
                Quality Control
            </h4>

            ${qcHTML}
        `;

    } catch (error) {

        console.error(error);

        details.innerHTML =
            "Unable to load batch traceability.";
    }
}


document.addEventListener("DOMContentLoaded", () => {
    const refreshBtn = document.getElementById("refreshBtn");
    if (refreshBtn) {
        refreshBtn.addEventListener("click", loadBatches);
    }
    loadBatches();
});
const API_BASE_URL = "http://127.0.0.1:8000";

requireAuth();

const TOKEN = localStorage.getItem("access_token");

function showMessage(title, message) {
    document.getElementById("messageModalTitle").textContent = title;
    document.getElementById("messageModalText").textContent = message;

    document.getElementById("messageModal").classList.add("active");
}

function closeMessageModal() {
    document.getElementById("messageModal").classList.remove("active");
}

document.getElementById("closeMessageModal").addEventListener(
    "click",
    closeMessageModal
);

document.getElementById("messageOkBtn").addEventListener(
    "click",
    closeMessageModal
);

const AUTH_HEADERS = {
    "Authorization": `Bearer ${TOKEN}`,
    "Content-Type": "application/json"
};


// ================= ELEMENTS =================

const batchTable = document.getElementById("batchTable");
const batchCount = document.getElementById("batchCount");


// Create Batch
const createBatchModal = document.getElementById("createBatchModal");
const createBatchForm = document.getElementById("createBatchForm");

const addBatchBtn = document.getElementById("addBatchBtn");
const closeBatchModal = document.getElementById("closeBatchModal");
const cancelBatchBtn = document.getElementById("cancelBatchBtn");

const batchProduct = document.getElementById("batchProduct");
const batchRecipe = document.getElementById("batchRecipe");


// QC
const qcModal = document.getElementById("qcModal");
const qcForm = document.getElementById("qcForm");

const closeQcModal = document.getElementById("closeQcModal");
const cancelQcBtn = document.getElementById("cancelQcBtn");

const qcMessage = document.getElementById("qcMessage");

let currentQcBatchId = null;


// ================= LOAD BATCHES =================

async function loadBatches() {

    try {

        const response = await fetch(
            `${API_BASE_URL}/production-batches/`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load batches");
        }

        const batches = await response.json();

        batchCount.textContent = `${batches.length} batches`;

        if (batches.length === 0) {

            batchTable.innerHTML = `
                <tr>
                    <td colspan="7">
                        No production batches found.
                    </td>
                </tr>
            `;

            return;
        }


        batchTable.innerHTML = batches.map(batch => `

            <tr>

                <td>${batch.batch_number}</td>

                <td>${batch.product_id}</td>

                <td>
                    ${batch.planned_quantity} ${batch.unit}
                </td>

                <td>
                    ${batch.produced_quantity ?? 0} ${batch.unit}
                </td>

                <td>
                    ${batch.status}
                </td>

                <td>
                    ${new Date(batch.created_at).toLocaleString()}
                </td>

                <td>

                    ${
                        batch.status === "PLANNED"

                        ? `

                            <button
                                class="primary-action-button"
                                onclick="startBatch(${batch.id})"
                            >
                                Start Batch
                            </button>

                        `

                        : batch.status === "IN_PROGRESS"

                        ? `

                            <button
                                class="primary-action-button"
                                onclick="openCompleteBatchModal(${batch.id}, ${batch.planned_quantity})"
                            >
                                Complete Batch
                            </button>

                        `

                        : batch.status === "QC_PENDING"

                        ? `

                            <button
                                class="primary-action-button"
                                onclick="openQcModal(${batch.id})"
                            >
                                QC Report
                            </button>

                        `

                        : `

                            <button
                                class="secondary-action-button"
                                onclick="viewBatch(${batch.id})"
                            >
                                View
                            </button>

                        `
                    }

                </td>

            </tr>

        `).join("");


    } catch (error) {

        console.error(error);

        batchTable.innerHTML = `
            <tr>
                <td colspan="7">
                    Failed to load production batches.
                </td>
            </tr>
        `;
    }
}


// ================= LOAD PRODUCTS =================

async function loadProductsForBatch() {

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

        batchProduct.innerHTML = `
            <option value="">Select Product</option>

            ${products.map(product => `

                <option value="${product.id}">
                    ${product.name} (${product.code})
                </option>

            `).join("")}
        `;


    } catch (error) {

        console.error(error);

        alert("Failed to load products.");
    }
}


// ================= LOAD RECIPES =================

async function loadRecipes(productId) {

    batchRecipe.innerHTML = `
        <option value="">Loading recipes...</option>
    `;

    if (!productId) {

        batchRecipe.innerHTML = `
            <option value="">Select Recipe</option>
        `;

        return;
    }


    try {

        const response = await fetch(
            `${API_BASE_URL}/recipes/`,
            {
                headers: AUTH_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load recipes");
        }

        const recipes = await response.json();

        const productRecipes = recipes.filter(
            recipe =>
                String(recipe.product_id) === String(productId)
        );


        if (productRecipes.length === 0) {

            batchRecipe.innerHTML = `
                <option value="">
                    No recipes available
                </option>
            `;

            return;
        }


        batchRecipe.innerHTML = `
            <option value="">Select Recipe</option>

            ${productRecipes.map(recipe => `

                <option
                    value="${recipe.id}"
                    data-unit="${recipe.unit}"
                >

                    Version ${recipe.version} —
                    Batch Size:
                    ${recipe.batch_size}
                    ${recipe.unit}

                </option>

            `).join("")}
        `;


    } catch (error) {

        console.error(error);

        batchRecipe.innerHTML = `
            <option value="">
                Failed to load recipes
            </option>
        `;
    }
}


// ================= CREATE BATCH =================

async function createBatch(event) {

    event.preventDefault();


    const batchNumber =
        document.getElementById("batchNumber")
            .value
            .trim();


    const productId =
        Number(batchProduct.value);


    const recipeId =
        Number(batchRecipe.value);


    const plannedQuantity =
        Number(
            document.getElementById("plannedQuantity").value
        );


    if (
        !batchNumber ||
        !productId ||
        !recipeId ||
        !plannedQuantity
    ) {

        alert("Please fill all fields.");

        return;
    }


    const selectedRecipe =
        batchRecipe.options[
            batchRecipe.selectedIndex
        ];


    const unit =
        selectedRecipe.dataset.unit;


    if (!unit) {

        alert(
            "Could not determine the recipe unit."
        );

        return;
    }


    try {

        const response = await fetch(
            `${API_BASE_URL}/production-batches/`,
            {
                method: "POST",

                headers: AUTH_HEADERS,

                body: JSON.stringify({

                    batch_number:
                        batchNumber,

                    product_id:
                        productId,

                    recipe_id:
                        recipeId,

                    planned_quantity:
                        plannedQuantity,

                    unit:
                        unit
                })
            }
        );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Failed to create batch"
            );
        }

        showMessage(
            "Batch Created",
            "Production batch created successfully."
        );

        createBatchModal
            .classList
            .remove("active");


        createBatchForm.reset();


        batchRecipe.innerHTML = `
            <option value="">
                Select Recipe
            </option>
        `;


        loadBatches();


    } catch (error) {

        console.error(error);

        alert(error.message);
    }
}


// ================= START BATCH =================

async function startBatch(batchId) {

    const confirmed = confirm(
        "Start this production batch?\n\n" +
        "Raw materials will be deducted from inventory."
    );


    if (!confirmed) {
        return;
    }


    try {

        const response = await fetch(
            `${API_BASE_URL}/production-batches/${batchId}/start`,
            {
                method: "POST",
                headers: AUTH_HEADERS
            }
        );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Failed to start batch"
            );
        }

        showMessage(
            "Batch Started",
            "Production batch started successfully."
        );

        loadBatches();


    } catch (error) {

        console.error(error);

        alert(error.message);
    }
}


// ================= COMPLETE BATCH MODAL =================

function openCompleteBatchModal(
    batchId,
    plannedQuantity
) {

    const completeModal =
        document.getElementById(
            "completeBatchModal"
        );


    if (!completeModal) {

        // Temporary fallback until modal is added
        const producedValue = prompt(
            `Enter produced quantity (maximum ${plannedQuantity}):`,
            plannedQuantity
        );

        if (producedValue === null) {
            return;
        }

        submitCompleteBatch(
            batchId,
            Number(producedValue),
            plannedQuantity
        );

        return;
    }


    window.currentCompleteBatchId =
        batchId;

    window.currentCompletePlannedQuantity =
        plannedQuantity;


    const input =
        document.getElementById(
            "producedQuantity"
        );


    input.value = plannedQuantity;

    input.max = plannedQuantity;


    completeModal.classList.add("active");
}


// ================= SUBMIT COMPLETE BATCH =================

async function submitCompleteBatch(
    batchId,
    producedQuantity,
    plannedQuantity
) {

    if (
        !producedQuantity ||
        producedQuantity <= 0
    ) {

        alert(
            "Produced quantity must be greater than 0."
        );

        return;
    }


    if (
        producedQuantity > plannedQuantity
    ) {

        alert(
            `Produced quantity cannot exceed planned quantity (${plannedQuantity}).`
        );

        return;
    }


    try {

        const response = await fetch(
            `${API_BASE_URL}/production-batches/${batchId}/complete`,
            {
                method: "POST",

                headers: AUTH_HEADERS,

                body: JSON.stringify({

                    produced_quantity:
                        producedQuantity

                })
            }
        );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Failed to complete batch"
            );
        }

        showMessage(
            "Batch Completed",
            `Batch completed and moved to QC.\nProduced: ${producedQuantity}`
        );

        const completeModal =
            document.getElementById(
                "completeBatchModal"
            );


        if (completeModal) {

            completeModal
                .classList
                .remove("active");
        }


        loadBatches();


    } catch (error) {

        console.error(error);

        alert(error.message);
    }
}


// ================= QC MODAL =================

function openQcModal(batchId) {

    currentQcBatchId = batchId;

    qcForm.reset();

    qcMessage.textContent = "";

    qcMessage.style.display = "none";

    qcModal.classList.add("active");
}


// ================= SUBMIT QC =================

async function submitQcReport(event) {

    event.preventDefault();


    if (!currentQcBatchId) {

        alert("No batch selected.");

        return;
    }


    const testName =
        document.getElementById(
            "qcTestName"
        ).value.trim();


    const parameter =
        document.getElementById(
            "qcParameter"
        ).value.trim();


    const measuredValue =
        Number(
            document.getElementById(
                "qcMeasuredValue"
            ).value
        );


    const unit =
        document.getElementById(
            "qcUnit"
        ).value.trim();


    const specification =
        document.getElementById(
            "qcSpecification"
        ).value.trim();


    const result =
        document.getElementById(
            "qcResult"
        ).value;


    const remarks =
        document.getElementById(
            "qcRemarks"
        ).value.trim();


    try {

        const response = await fetch(
            `${API_BASE_URL}/qc-reports/`,
            {
                method: "POST",

                headers: AUTH_HEADERS,

                body: JSON.stringify({

                    batch_id:
                        currentQcBatchId,

                    test_name:
                        testName,

                    parameter:
                        parameter,

                    measured_value:
                        measuredValue,

                    unit:
                        unit,

                    specification:
                        specification,

                    result:
                        result,

                    remarks:
                        remarks || null
                })
            }
        );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Failed to submit QC report"
            );
        }


        showMessage(
            "QC Passed",
            "QC passed. Batch completed and product inventory updated."
        );


        qcModal.classList.remove("active");

        qcForm.reset();

        currentQcBatchId = null;

        loadBatches();


    } catch (error) {

        console.error(error);

        qcMessage.textContent =
            error.message;

        qcMessage.style.display =
            "block";
    }
}


// ================= VIEW BATCH =================

async function viewBatch(batchId) {

    try {

        const response = await fetch(
            `${API_BASE_URL}/production-batches/${batchId}/traceability`,
            {
                headers: AUTH_HEADERS
            }
        );


        if (!response.ok) {

            throw new Error(
                "Failed to load batch details"
            );
        }


        const data =
            await response.json();


        const batch =
            data.batch;


        const detailsElement =
            document.getElementById(
                "batchDetails"
            );


        if (detailsElement) {

            detailsElement.innerHTML = `

                <div>
                    <strong>Batch:</strong>
                    ${batch.batch_number}
                </div>

                <div>
                    <strong>Status:</strong>
                    ${batch.status}
                </div>

                <div>
                    <strong>Product:</strong>
                    ${data.product_name}
                </div>

                <div>
                    <strong>Product Code:</strong>
                    ${data.product_code}
                </div>

                <div>
                    <strong>Recipe Version:</strong>
                    ${data.recipe_version}
                </div>

            `;
        }


    } catch (error) {

        console.error(error);

        alert(
            "Failed to load batch details."
        );
    }
}


// ================= CREATE BATCH MODAL =================

addBatchBtn.addEventListener(
    "click",
    async () => {

        createBatchModal
            .classList
            .add("active");

        await loadProductsForBatch();
    }
);


closeBatchModal.addEventListener(
    "click",
    () => {

        createBatchModal
            .classList
            .remove("active");
    }
);


cancelBatchBtn.addEventListener(
    "click",
    () => {

        createBatchModal
            .classList
            .remove("active");
    }
);


batchProduct.addEventListener(
    "change",
    () => {

        loadRecipes(
            batchProduct.value
        );
    }
);


createBatchForm.addEventListener(
    "submit",
    createBatch
);


// ================= COMPLETE BATCH MODAL =================

const completeBatchModal =
    document.getElementById(
        "completeBatchModal"
    );


const completeBatchForm =
    document.getElementById(
        "completeBatchForm"
    );


const closeCompleteBatchModal =
    document.getElementById(
        "closeCompleteBatchModal"
    );


const cancelCompleteBatchBtn =
    document.getElementById(
        "cancelCompleteBatchBtn"
    );


if (completeBatchModal) {

    closeCompleteBatchModal.addEventListener(
        "click",
        () => {

            completeBatchModal
                .classList
                .remove("active");
        }
    );


    cancelCompleteBatchBtn.addEventListener(
        "click",
        () => {

            completeBatchModal
                .classList
                .remove("active");
        }
    );


    completeBatchForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            const producedQuantity =
                Number(
                    document.getElementById(
                        "producedQuantity"
                    ).value
                );


            await submitCompleteBatch(

                window.currentCompleteBatchId,

                producedQuantity,

                window.currentCompletePlannedQuantity

            );
        }
    );
}


// ================= QC MODAL EVENTS =================

closeQcModal.addEventListener(
    "click",
    () => {

        qcModal.classList.remove(
            "active"
        );
    }
);


cancelQcBtn.addEventListener(
    "click",
    () => {

        qcModal.classList.remove(
            "active"
        );
    }
);


qcForm.addEventListener(
    "submit",
    submitQcReport
);


// ================= REFRESH =================

document.getElementById(
    "refreshBtn"
).addEventListener(
    "click",
    loadBatches
);


// ================= INITIAL LOAD =================

loadBatches();
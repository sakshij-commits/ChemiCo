from datetime import datetime
from app.core.dependencies import get_current_user
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import (
    Product,
    RawMaterial,
    InventoryTransaction,
    ProductInventory,
    ProductInventoryTransaction,
    Recipe,
    RecipeItem,
    ProductionBatch,
    BatchMaterial,
    QCReport
)

from app.schemas import (
    ProductionBatchCreate,
    ProductionBatchResponse,
    BatchMaterialResponse,
    ProductionBatchStartResponse,
    ProductionBatchComplete,
    BatchTraceabilityResponse,
    DashboardSummaryResponse
)   

router = APIRouter(
    prefix="/production-batches",
    tags=["Production Batches"]
)


@router.post("/", response_model=ProductionBatchResponse)
@router.post("/", response_model=ProductionBatchResponse)
def create_production_batch(
    batch_data: ProductionBatchCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    product = (
        db.query(Product)
        .filter(Product.id == batch_data.product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    recipe = (
        db.query(Recipe)
        .filter(Recipe.id == batch_data.recipe_id)
        .first()
    )

    if not recipe:
        raise HTTPException(
            status_code=404,
            detail="Recipe not found"
        )

    if recipe.product_id != product.id:
        raise HTTPException(
            status_code=400,
            detail="Recipe does not belong to the selected product"
        )

    existing_batch = (
        db.query(ProductionBatch)
        .filter(
            ProductionBatch.batch_number == batch_data.batch_number
        )
        .first()
    )

    if existing_batch:
        raise HTTPException(
            status_code=400,
            detail="Batch number already exists"
        )

    if batch_data.unit != recipe.unit:
        raise HTTPException(
            status_code=400,
            detail="Batch unit does not match recipe unit"
        )

    new_batch = ProductionBatch(
        batch_number=batch_data.batch_number,
        product_id=batch_data.product_id,
        recipe_id=batch_data.recipe_id,
        planned_quantity=batch_data.planned_quantity,
        unit=batch_data.unit,
        status="PLANNED"
    )

    db.add(new_batch)
    db.flush()

    scale_factor = (
        batch_data.planned_quantity / recipe.batch_size
    )

    recipe_items = (
        db.query(RecipeItem)
        .filter(RecipeItem.recipe_id == recipe.id)
        .all()
    )

    if not recipe_items:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Recipe contains no raw materials"
        )

    for recipe_item in recipe_items:
        required_quantity = (
            recipe_item.quantity * scale_factor
        )

        batch_material = BatchMaterial(
            batch_id=new_batch.id,
            raw_material_id=recipe_item.raw_material_id,
            required_quantity=required_quantity,
            consumed_quantity=None,
            unit=recipe_item.unit
        )

        db.add(batch_material)

    db.commit()
    db.refresh(new_batch)

    return new_batch


@router.get(
    "/{batch_id}/traceability",
    response_model=BatchTraceabilityResponse
)
def get_batch_traceability(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    product = db.query(Product).filter(
        Product.id == batch.product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    recipe = db.query(Recipe).filter(
        Recipe.id == batch.recipe_id
    ).first()

    if not recipe:
        raise HTTPException(
            status_code=404,
            detail="Recipe not found"
        )

    if not recipe.is_active:
        raise HTTPException(
            status_code=400,
            detail="Cannot create production batch using an inactive recipe"
        )

    batch_materials = db.query(BatchMaterial).filter(
        BatchMaterial.batch_id == batch_id
    ).all()

    materials = []

    for batch_material in batch_materials:
        raw_material = db.query(RawMaterial).filter(
            RawMaterial.id == batch_material.raw_material_id
        ).first()

        materials.append({
            "id": batch_material.id,
            "batch_id": batch_material.batch_id,
            "raw_material_id": batch_material.raw_material_id,
            "raw_material_name": raw_material.name,
            "raw_material_code": raw_material.code,
            "required_quantity": batch_material.required_quantity,
            "consumed_quantity": batch_material.consumed_quantity,
            "unit": batch_material.unit
        })

    qc_reports = db.query(QCReport).filter(
        QCReport.batch_id == batch_id
    ).all()

    return {
        "batch": batch,
        "product_name": product.name,
        "product_code": product.code,
        "recipe_version": recipe.version,
        "materials": materials,
        "qc_reports": qc_reports
    }

@router.get(
    "/dashboard/summary",
    response_model=DashboardSummaryResponse
)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    total_raw_materials = db.query(RawMaterial).count()

    low_stock_materials = db.query(RawMaterial).filter(
        RawMaterial.minimum_stock > 0,
        RawMaterial.current_stock <= RawMaterial.minimum_stock
    ).count()

    total_products = db.query(Product).filter(
        Product.is_active == True
    ).count()

    total_batches = db.query(ProductionBatch).count()

    planned_batches = db.query(ProductionBatch).filter(
        ProductionBatch.status == "PLANNED"
    ).count()

    in_progress_batches = db.query(ProductionBatch).filter(
        ProductionBatch.status == "IN_PROGRESS"
    ).count()

    qc_pending_batches = db.query(ProductionBatch).filter(
        ProductionBatch.status == "QC_PENDING"
    ).count()

    completed_batches = db.query(ProductionBatch).filter(
        ProductionBatch.status == "COMPLETED"
    ).count()

    qc_failed_batches = db.query(ProductionBatch).filter(
        ProductionBatch.status == "QC_FAILED"
    ).count()

    product_inventories = db.query(ProductInventory).all()

    total_finished_product_stock = sum(
        inventory.current_stock
        for inventory in product_inventories
    )

    return {
        "total_raw_materials": total_raw_materials,
        "low_stock_materials": low_stock_materials,
        "total_products": total_products,
        "total_batches": total_batches,
        "planned_batches": planned_batches,
        "in_progress_batches": in_progress_batches,
        "qc_pending_batches": qc_pending_batches,
        "completed_batches": completed_batches,
        "qc_failed_batches": qc_failed_batches,
        "total_finished_product_stock": total_finished_product_stock
    }

@router.get(
    "/{batch_id}/materials",
    response_model=list[BatchMaterialResponse]
)
def get_batch_materials(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    batch = (
        db.query(ProductionBatch)
        .filter(ProductionBatch.id == batch_id)
        .first()
    )

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    materials = (
        db.query(BatchMaterial)
        .filter(BatchMaterial.batch_id == batch_id)
        .all()
    )

    return materials

@router.get("/", response_model=list[ProductionBatchResponse])
def get_production_batches(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return db.query(ProductionBatch).all()


@router.get(
    "/{batch_id}",
    response_model=ProductionBatchResponse
)
def get_production_batch(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    batch = (
        db.query(ProductionBatch)
        .filter(ProductionBatch.id == batch_id)
        .first()
    )

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    return batch

@router.post(
    "/{batch_id}/start",
    response_model=ProductionBatchStartResponse
)
def start_production_batch(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    batch = (
        db.query(ProductionBatch)
        .filter(ProductionBatch.id == batch_id)
        .first()
    )

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    if batch.status != "PLANNED":
        raise HTTPException(
            status_code=400,
            detail=f"Batch cannot be started because its status is {batch.status}"
        )

    batch_materials = (
        db.query(BatchMaterial)
        .filter(BatchMaterial.batch_id == batch_id)
        .all()
    )

    if not batch_materials:
        raise HTTPException(
            status_code=400,
            detail="No raw materials assigned to this batch"
        )

    # Step 1: Check stock for every required raw material
    for batch_material in batch_materials:

        raw_material = (
            db.query(RawMaterial)
            .filter(
                RawMaterial.id == batch_material.raw_material_id
            )
            .first()
        )

        if not raw_material:
            raise HTTPException(
                status_code=404,
                detail=(
                    f"Raw material {batch_material.raw_material_id} "
                    "not found"
                )
            )

        if raw_material.current_stock < batch_material.required_quantity:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Insufficient stock for {raw_material.name}. "
                    f"Required: {batch_material.required_quantity} "
                    f"{batch_material.unit}, "
                    f"Available: {raw_material.current_stock} "
                    f"{raw_material.unit}"
                )
            )

    # Step 2: Deduct materials and create inventory transactions
    for batch_material in batch_materials:

        raw_material = (
            db.query(RawMaterial)
            .filter(
                RawMaterial.id == batch_material.raw_material_id
            )
            .first()
        )

        raw_material.current_stock -= (
            batch_material.required_quantity
        )

        batch_material.consumed_quantity = (
            batch_material.required_quantity
        )

        transaction = InventoryTransaction(
            raw_material_id=raw_material.id,
            transaction_type="OUT",
            quantity=batch_material.required_quantity,
            stock_after=raw_material.current_stock,
            reference=batch.batch_number
        )

        db.add(transaction)

    # Step 3: Update batch status
    batch.status = "IN_PROGRESS"
    batch.started_at = datetime.utcnow()

    db.commit()
    db.refresh(batch)

    return {
        "message": "Production batch started successfully",
        "batch_id": batch.id,
        "batch_number": batch.batch_number,
        "status": batch.status
    }

@router.post(
    "/{batch_id}/complete",
    response_model=ProductionBatchResponse
)

@router.post(
    "/{batch_id}/complete",
    response_model=ProductionBatchResponse
)
def complete_production_batch(
    batch_id: int,
    batch_data: ProductionBatchComplete,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    if batch.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=400,
            detail=f"Batch cannot be completed because its status is {batch.status}"
        )

    if batch_data.produced_quantity > batch.planned_quantity:
        raise HTTPException(
            status_code=400,
            detail="Produced quantity cannot be greater than planned quantity"
        )

    batch.produced_quantity = batch_data.produced_quantity
    batch.status = "QC_PENDING"
    batch.completed_at = datetime.utcnow()

    db.commit()
    db.refresh(batch)

    return batch
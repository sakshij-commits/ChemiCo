from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.database import get_db
from app.models import (
    ProductionBatch,
    QCReport,
    ProductInventory,
    ProductInventoryTransaction
)
from app.schemas import QCReportCreate, QCReportResponse


router = APIRouter(
    prefix="/qc-reports",
    tags=["Quality Control"]
)

@router.post("/", response_model=QCReportResponse)
def create_qc_report(
    qc_data: QCReportCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == qc_data.batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    if batch.status != "QC_PENDING":
        raise HTTPException(
            status_code=400,
            detail="QC report can only be created for a batch in QC_PENDING status"
        )

    result = qc_data.result.upper()

    if result not in ["PASS", "FAIL"]:
        raise HTTPException(
            status_code=400,
            detail="QC result must be PASS or FAIL"
        )

    new_report = QCReport(
        batch_id=qc_data.batch_id,
        test_name=qc_data.test_name,
        parameter=qc_data.parameter,
        measured_value=qc_data.measured_value,
        unit=qc_data.unit,
        specification=qc_data.specification,
        result=result,
        remarks=qc_data.remarks
    )

    db.add(new_report)

    if result == "PASS":
        product_inventory = db.query(ProductInventory).filter(
            ProductInventory.product_id == batch.product_id
        ).first()

        if not product_inventory:
            product_inventory = ProductInventory(
                product_id=batch.product_id,
                current_stock=0
            )
            db.add(product_inventory)
            db.flush()

        product_inventory.current_stock += batch.produced_quantity

        inventory_transaction = ProductInventoryTransaction(
            product_id=batch.product_id,
            transaction_type="IN",
            quantity=batch.produced_quantity,
            stock_after=product_inventory.current_stock,
            reference=batch.batch_number
        )

        db.add(inventory_transaction)

        batch.status = "COMPLETED"

    else:
        batch.status = "QC_FAILED"

    db.commit()
    db.refresh(new_report)

    return new_report

@router.get(
    "/batch/{batch_id}",
    response_model=list[QCReportResponse]
)
def get_batch_qc_reports(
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

    return (
        db.query(QCReport)
        .filter(QCReport.batch_id == batch_id)
        .all()
    )
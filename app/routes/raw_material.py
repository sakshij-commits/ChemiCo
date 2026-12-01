from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.database import get_db
from app.models import RawMaterial, InventoryTransaction
from app.core.dependencies import get_current_user

from app.schemas import (
    RawMaterialCreate,
    RawMaterialResponse,
    StockUpdate,
    InventoryTransactionResponse
)


router = APIRouter(
    prefix="/raw-materials",
    tags=["Raw Materials"]
)


@router.post("/", response_model=RawMaterialResponse)
def create_raw_material(
    raw_material: RawMaterialCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    existing_material = (
        db.query(RawMaterial)
        .filter(RawMaterial.code == raw_material.code)
        .first()
    )

    if existing_material:
        raise HTTPException(
            status_code=400,
            detail="Raw material with this code already exists"
        )

    new_material = RawMaterial(
        name=raw_material.name,
        code=raw_material.code,
        unit=raw_material.unit,
        current_stock=raw_material.current_stock,
        minimum_stock=raw_material.minimum_stock,
        description=raw_material.description
    )

    db.add(new_material)
    db.commit()
    db.refresh(new_material)

    if new_material.current_stock > 0:
        transaction = InventoryTransaction(
            raw_material_id=new_material.id,
            transaction_type="IN",
            quantity=new_material.current_stock,
            stock_after=new_material.current_stock,
            reference="Initial stock"
        )

        db.add(transaction)
        db.commit()

    return new_material


@router.get("/", response_model=list[RawMaterialResponse])
def get_raw_materials(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    return db.query(RawMaterial).all()

@router.get("/low-stock", response_model=list[RawMaterialResponse])
def get_low_stock_materials(db: Session = Depends(get_db)):
    return db.query(RawMaterial).filter(
        RawMaterial.minimum_stock > 0,
        RawMaterial.current_stock <= RawMaterial.minimum_stock
    ).all()

@router.get(
    "/{raw_material_id}/transactions",
    response_model=list[InventoryTransactionResponse]
)
def get_inventory_transactions(
    raw_material_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    raw_material = (
        db.query(RawMaterial)
        .filter(RawMaterial.id == raw_material_id)
        .first()
    )

    if not raw_material:
        raise HTTPException(
            status_code=404,
            detail="Raw material not found"
        )

    transactions = (
        db.query(InventoryTransaction)
        .filter(
            InventoryTransaction.raw_material_id == raw_material_id
        )
        .order_by(InventoryTransaction.created_at.desc())
        .all()
    )

    return transactions


@router.get("/{raw_material_id}", response_model=RawMaterialResponse)
def get_raw_material(
    raw_material_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    raw_material = (
        db.query(RawMaterial)
        .filter(RawMaterial.id == raw_material_id)
        .first()
    )

    if not raw_material:
        raise HTTPException(
            status_code=404,
            detail="Raw material not found"
        )

    return raw_material


@router.patch("/{raw_material_id}/stock", response_model=RawMaterialResponse)
def update_stock(
    raw_material_id: int,
    stock_update: StockUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    raw_material = (
        db.query(RawMaterial)
        .filter(RawMaterial.id == raw_material_id)
        .first()
    )

    if not raw_material:
        raise HTTPException(
            status_code=404,
            detail="Raw material not found"
        )

    if stock_update.operation not in ["add", "remove"]:
        raise HTTPException(
            status_code=400,
            detail="Operation must be either 'add' or 'remove'"
        )

    if stock_update.operation == "add":
        raw_material.current_stock += stock_update.quantity
        transaction_type = "IN"

    else:
        if stock_update.quantity > raw_material.current_stock:
            raise HTTPException(
                status_code=400,
                detail="Insufficient stock"
            )

        raw_material.current_stock -= stock_update.quantity
        transaction_type = "OUT"

    transaction = InventoryTransaction(
        raw_material_id=raw_material.id,
        transaction_type=transaction_type,
        quantity=stock_update.quantity,
        stock_after=raw_material.current_stock,
        reference="Manual stock update"
    )

    db.add(transaction)
    db.commit()
    db.refresh(raw_material)

    return raw_material


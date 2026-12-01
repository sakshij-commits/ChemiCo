from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.database import get_db
from app.models import Product, ProductInventory, ProductInventoryTransaction
from app.schemas import (
    ProductInventoryResponse,
    ProductInventoryTransactionResponse
)


router = APIRouter(
    prefix="/product-inventory",
    tags=["Finished Product Inventory"]
)


@router.get(
    "/{product_id}",
    response_model=ProductInventoryResponse
)
def get_product_inventory(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    inventory = (
        db.query(ProductInventory)
        .filter(ProductInventory.product_id == product_id)
        .first()
    )

    if not inventory:
        return ProductInventoryResponse(
            id=0,
            product_id=product_id,
            current_stock=0
        )

    return inventory


@router.get(
    "/{product_id}/transactions",
    response_model=list[ProductInventoryTransactionResponse]
)
def get_product_inventory_transactions(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return (
        db.query(ProductInventoryTransaction)
        .filter(
            ProductInventoryTransaction.product_id == product_id
        )
        .order_by(
            ProductInventoryTransaction.created_at.desc()
        )
        .all()
    )
from pydantic import BaseModel


class ProductInventoryResponse(BaseModel):
    id: int
    product_id: int
    current_stock: float

    class Config:
        from_attributes = True


class ProductInventoryTransactionResponse(BaseModel):
    id: int
    product_id: int
    transaction_type: str
    quantity: float
    stock_after: float
    reference: str | None

    class Config:
        from_attributes = True
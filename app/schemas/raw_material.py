from datetime import datetime

from pydantic import BaseModel, Field

class RawMaterialCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str = Field(..., min_length=2, max_length=50)
    unit: str = Field(..., min_length=1, max_length=20)
    current_stock: float = Field(default=0, ge=0)
    minimum_stock: float = Field(default=0, ge=0)
    description: str | None = None


class RawMaterialResponse(BaseModel):
    id: int
    name: str
    code: str
    unit: str
    current_stock: float
    minimum_stock: float
    description: str | None

    class Config:
        from_attributes = True

class StockUpdate(BaseModel):
    quantity: float = Field(..., gt=0)
    operation: str

class InventoryTransactionResponse(BaseModel):
    id: int
    raw_material_id: int
    transaction_type: str
    quantity: float
    stock_after: float
    reference: str | None
    created_at: datetime

    class Config:
        from_attributes = True
from pydantic import BaseModel, Field


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str = Field(..., min_length=2, max_length=50)
    unit: str = Field(..., min_length=1, max_length=20)
    description: str | None = None


class ProductResponse(BaseModel):
    id: int
    name: str
    code: str
    unit: str
    description: str | None
    is_active: bool

    class Config:
        from_attributes = True
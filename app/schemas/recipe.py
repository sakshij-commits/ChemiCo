from pydantic import BaseModel, Field


class RecipeItemCreate(BaseModel):
    raw_material_id: int
    quantity: float = Field(..., gt=0)
    unit: str = Field(..., min_length=1, max_length=20)


class RecipeCreate(BaseModel):
    product_id: int
    version: str = Field(default="1.0", max_length=20)
    batch_size: float = Field(..., gt=0)
    unit: str = Field(..., min_length=1, max_length=20)
    items: list[RecipeItemCreate]


class RecipeItemResponse(BaseModel):
    id: int
    raw_material_id: int
    quantity: float
    unit: str

    class Config:
        from_attributes = True


class RecipeResponse(BaseModel):
    id: int
    product_id: int
    version: str
    batch_size: float
    unit: str
    is_active: bool
    items: list[RecipeItemResponse]

    class Config:
        from_attributes = True
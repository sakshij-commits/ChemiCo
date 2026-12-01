from pydantic import BaseModel


class BatchMaterialResponse(BaseModel):
    id: int
    batch_id: int
    raw_material_id: int
    raw_material_name: str
    raw_material_code: str
    required_quantity: float
    consumed_quantity: float | None
    unit: str

    class Config:
        from_attributes = True
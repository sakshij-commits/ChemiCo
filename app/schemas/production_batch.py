from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.batch_material import BatchMaterialResponse
from app.schemas.qc_report import QCReportResponse

class ProductionBatchCreate(BaseModel):
    batch_number: str = Field(..., min_length=2, max_length=50)
    product_id: int
    recipe_id: int
    planned_quantity: float = Field(..., gt=0)
    unit: str = Field(..., min_length=1, max_length=20)


class ProductionBatchResponse(BaseModel):
    id: int
    batch_number: str
    product_id: int
    recipe_id: int
    planned_quantity: float
    produced_quantity: float | None
    unit: str
    status: str
    created_at: datetime
    started_at: datetime | None
    completed_at: datetime | None

    class Config:
        from_attributes = True

class ProductionBatchStartResponse(BaseModel):
    message: str
    batch_id: int
    batch_number: str
    status: str

class ProductionBatchComplete(BaseModel):
    produced_quantity: float = Field(..., gt=0)

class BatchTraceabilityResponse(BaseModel):
    batch: ProductionBatchResponse
    product_name: str
    product_code: str
    recipe_version: str
    materials: list[BatchMaterialResponse]
    qc_reports: list[QCReportResponse]

class DashboardSummaryResponse(BaseModel):
    total_raw_materials: int
    low_stock_materials: int
    total_products: int
    total_batches: int
    planned_batches: int
    in_progress_batches: int
    qc_pending_batches: int
    completed_batches: int
    qc_failed_batches: int
    total_finished_product_stock: float
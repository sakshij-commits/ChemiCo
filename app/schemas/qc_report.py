from datetime import datetime

from pydantic import BaseModel, Field


class QCReportCreate(BaseModel):
    batch_id: int
    test_name: str = Field(..., min_length=2, max_length=100)
    parameter: str = Field(..., min_length=2, max_length=100)
    measured_value: float
    unit: str = Field(..., min_length=1, max_length=20)
    specification: str = Field(..., min_length=1, max_length=100)
    result: str = Field(..., min_length=2, max_length=20)
    remarks: str | None = None


class QCReportResponse(BaseModel):
    id: int
    batch_id: int
    test_name: str
    parameter: str
    measured_value: float
    unit: str
    specification: str
    result: str
    remarks: str | None
    tested_at: datetime

    class Config:
        from_attributes = True
from datetime import datetime

from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class QCReport(Base):
    __tablename__ = "qc_reports"

    id = Column(Integer, primary_key=True, index=True)

    batch_id = Column(
        Integer,
        ForeignKey("production_batches.id"),
        nullable=False
    )

    test_name = Column(
        String(100),
        nullable=False
    )

    parameter = Column(
        String(100),
        nullable=False
    )

    measured_value = Column(
        Float,
        nullable=False
    )

    unit = Column(
        String(20),
        nullable=False
    )

    specification = Column(
        String(100),
        nullable=False
    )

    result = Column(
        String(20),
        nullable=False
    )

    remarks = Column(
        Text,
        nullable=True
    )

    tested_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    batch = relationship(
        "ProductionBatch"
    )
from sqlalchemy import Column, Integer, Float, String, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class BatchMaterial(Base):
    __tablename__ = "batch_materials"

    id = Column(Integer, primary_key=True, index=True)

    batch_id = Column(
        Integer,
        ForeignKey("production_batches.id"),
        nullable=False
    )

    raw_material_id = Column(
        Integer,
        ForeignKey("raw_materials.id"),
        nullable=False
    )

    required_quantity = Column(
        Float,
        nullable=False
    )

    consumed_quantity = Column(
        Float,
        nullable=True
    )

    unit = Column(
        String(20),
        nullable=False
    )

    batch = relationship(
        "ProductionBatch"
    )

    raw_material = relationship(
        "RawMaterial"
    )
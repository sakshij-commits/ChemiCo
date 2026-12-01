from datetime import datetime

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class InventoryTransaction(Base):
    __tablename__ = "inventory_transactions"

    id = Column(Integer, primary_key=True, index=True)

    raw_material_id = Column(
        Integer,
        ForeignKey("raw_materials.id"),
        nullable=False
    )

    transaction_type = Column(
        String(20),
        nullable=False
    )

    quantity = Column(
        Float,
        nullable=False
    )

    stock_after = Column(
        Float,
        nullable=False
    )

    reference = Column(
        String(100),
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    raw_material = relationship(
        "RawMaterial",
        back_populates="inventory_transactions"
    )
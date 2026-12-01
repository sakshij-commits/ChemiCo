from sqlalchemy import Column, Integer, String, Float, Text
from sqlalchemy.orm import relationship

from app.database import Base


class RawMaterial(Base):
    __tablename__ = "raw_materials"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    code = Column(String(50), unique=True, nullable=False, index=True)

    unit = Column(String(20), nullable=False)

    current_stock = Column(Float, default=0, nullable=False)

    minimum_stock = Column(Float, default=0, nullable=False)

    description = Column(Text, nullable=True)

    inventory_transactions = relationship(
        "InventoryTransaction",
        back_populates="raw_material"
    )
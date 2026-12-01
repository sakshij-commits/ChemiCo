from datetime import datetime

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class ProductionBatch(Base):
    __tablename__ = "production_batches"

    id = Column(Integer, primary_key=True, index=True)

    batch_number = Column(
        String(50),
        unique=True,
        nullable=False,
        index=True
    )

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        nullable=False
    )

    recipe_id = Column(
        Integer,
        ForeignKey("recipes.id"),
        nullable=False
    )

    planned_quantity = Column(
        Float,
        nullable=False
    )

    produced_quantity = Column(
        Float,
        nullable=True
    )

    unit = Column(
        String(20),
        nullable=False
    )

    status = Column(
        String(30),
        nullable=False,
        default="PLANNED"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    started_at = Column(
        DateTime,
        nullable=True
    )

    completed_at = Column(
        DateTime,
        nullable=True
    )

    product = relationship(
        "Product"
    )

    recipe = relationship(
        "Recipe"
    )
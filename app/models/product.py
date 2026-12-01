from sqlalchemy import Column, Integer, String, Text, Boolean
from sqlalchemy.orm import relationship

from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    code = Column(String(50), unique=True, nullable=False, index=True)

    unit = Column(String(20), nullable=False)

    description = Column(Text, nullable=True)

    is_active = Column(Boolean, default=True, nullable=False)

    recipes = relationship(
        "Recipe",
        back_populates="product"
    )
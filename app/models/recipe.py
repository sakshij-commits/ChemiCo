from sqlalchemy import Column, Integer, String, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship

from app.database import Base


class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        nullable=False
    )

    version = Column(
        String(20),
        nullable=False,
        default="1.0"
    )

    batch_size = Column(
        Float,
        nullable=False
    )

    unit = Column(
        String(20),
        nullable=False
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )

    product = relationship(
        "Product",
        back_populates="recipes"
    )

    items = relationship(
        "RecipeItem",
        back_populates="recipe",
        cascade="all, delete-orphan"
    )


class RecipeItem(Base):
    __tablename__ = "recipe_items"

    id = Column(Integer, primary_key=True, index=True)

    recipe_id = Column(
        Integer,
        ForeignKey("recipes.id"),
        nullable=False
    )

    raw_material_id = Column(
        Integer,
        ForeignKey("raw_materials.id"),
        nullable=False
    )

    quantity = Column(
        Float,
        nullable=False
    )

    unit = Column(
        String(20),
        nullable=False
    )

    recipe = relationship(
        "Recipe",
        back_populates="items"
    )

    raw_material = relationship(
        "RawMaterial"
    )
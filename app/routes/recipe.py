from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product, RawMaterial, Recipe, RecipeItem
from app.schemas import RecipeCreate, RecipeResponse
from app.core.dependencies import get_current_user

router = APIRouter(
    prefix="/recipes",
    tags=["Recipes"]
)


@router.post("/", response_model=RecipeResponse)
def create_recipe(
    recipe_data: RecipeCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    product = (
        db.query(Product)
        .filter(Product.id == recipe_data.product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if not recipe_data.items:
        raise HTTPException(
            status_code=400,
            detail="Recipe must contain at least one raw material"
        )

    existing_recipe = (
        db.query(Recipe)
        .filter(
            Recipe.product_id == recipe_data.product_id,
            Recipe.version == recipe_data.version
        )
        .first()
    )

    if existing_recipe:
        raise HTTPException(
            status_code=400,
            detail="Recipe version already exists for this product"
        )

    new_recipe = Recipe(
        product_id=recipe_data.product_id,
        version=recipe_data.version,
        batch_size=recipe_data.batch_size,
        unit=recipe_data.unit
    )

    db.add(new_recipe)
    db.flush()

    for item_data in recipe_data.items:
        raw_material = (
            db.query(RawMaterial)
            .filter(RawMaterial.id == item_data.raw_material_id)
            .first()
        )

        if not raw_material:
            db.rollback()
            raise HTTPException(
                status_code=404,
                detail=f"Raw material {item_data.raw_material_id} not found"
            )

        new_item = RecipeItem(
            recipe_id=new_recipe.id,
            raw_material_id=item_data.raw_material_id,
            quantity=item_data.quantity,
            unit=item_data.unit
        )

        db.add(new_item)

    db.commit()
    db.refresh(new_recipe)

    return new_recipe


@router.get("/", response_model=list[RecipeResponse])
def get_recipes(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return db.query(Recipe).all()


@router.get("/{recipe_id}", response_model=RecipeResponse)
def get_recipe(
    recipe_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    recipe = (
        db.query(Recipe)
        .filter(Recipe.id == recipe_id)
        .first()
    )

    if not recipe:
        raise HTTPException(
            status_code=404,
            detail="Recipe not found"
        )

    return recipe
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI
from sqlalchemy import text
from app.database import engine, Base

from app.routes import (
    raw_material_router,
    product_router,
    recipe_router,
    production_batch_router,
    qc_report_router,
    product_inventory_router,
    auth_router
)

from app.models.user import User
from app.models.raw_material import RawMaterial
from app.models.inventory_transaction import InventoryTransaction
from app.models.product import Product
from app.models.recipe import Recipe, RecipeItem
from app.models.production_batch import ProductionBatch
from app.models.batch_material import BatchMaterial
from app.models.qc_report import QCReport
from app.models.product_inventory import ProductInventory
from app.models.product_inventory_transaction import ProductInventoryTransaction

Base.metadata.create_all(bind=engine)
print("Registered tables:", Base.metadata.tables.keys())

app = FastAPI(
    title="ChemiCo API",
    description="Chemical Batch Production & Inventory Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(raw_material_router)
app.include_router(product_router)
app.include_router(recipe_router)
app.include_router(production_batch_router)
app.include_router(qc_report_router)
app.include_router(product_inventory_router)
frontend_path = Path(__file__).resolve().parent.parent / "frontend"

app.mount(
    "/frontend",
    StaticFiles(directory=frontend_path, html=True),
    name="frontend"
)

@app.get("/")
def root():
    return {
        "message": "Welcome to ChemiCo API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected"
        }

    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e)
        }
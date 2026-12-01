from app.routes.raw_material import router as raw_material_router
from app.routes.product import router as product_router
from app.routes.recipe import router as recipe_router
from app.routes.production_batch import router as production_batch_router
from app.routes.qc_report import router as qc_report_router
from app.routes.product_inventory import (
    router as product_inventory_router
)
from .auth import router as auth_router
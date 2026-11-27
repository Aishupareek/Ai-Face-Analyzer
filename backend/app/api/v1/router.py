from fastapi import APIRouter
from app.api.v1.endpoints import health, model, skin, config, face_shape

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(model.router, prefix="/model", tags=["Model Management"])
api_router.include_router(skin.router, prefix="/skin", tags=["Skin Analysis"])
api_router.include_router(face_shape.router, prefix="/face-shape", tags=["Face Shape AI"])
api_router.include_router(config.router, prefix="/config", tags=["Configuration"])

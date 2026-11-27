from fastapi import APIRouter
from app.schemas.model import ModelStatusResponse
from app.services.detector_service import detector_service

router = APIRouter()

@router.get("/status", response_model=ModelStatusResponse, summary="Inspect AI Model Status")
async def get_model_status():
    """
    Returns whether the trained YOLO model is loaded, the current confidence threshold,
    supported classes, and non-sensitive system status.
    """
    return detector_service.get_status()

@router.post("/reload", response_model=ModelStatusResponse, summary="Hot-Reload Model Weights")
async def reload_model():
    """
    Re-checks the weights file and reloads the model if new weights were saved,
    without requiring a full backend restart.
    """
    detector_service.reload_model()
    return detector_service.get_status()

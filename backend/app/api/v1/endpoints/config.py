from fastapi import APIRouter
from app.core.config import settings
from app.schemas.model import ConfigResponse

router = APIRouter()

@router.get("", response_model=ConfigResponse, summary="Client Configuration and Limits")
async def get_config():
    """Returns frontend client constraints such as max upload sizes, image formats, and default thresholds."""
    return ConfigResponse(
        max_file_size_mb=settings.MAX_IMAGE_SIZE_MB,
        allowed_types=settings.ALLOWED_IMAGE_TYPES,
        confidence_threshold=settings.CONFIDENCE_THRESHOLD,
        iou_threshold=settings.IOU_THRESHOLD,
        supported_classes=settings.SUPPORTED_CLASSES,
        min_dimension=settings.MIN_IMAGE_DIMENSION,
        max_dimension=settings.MAX_IMAGE_DIMENSION,
    )

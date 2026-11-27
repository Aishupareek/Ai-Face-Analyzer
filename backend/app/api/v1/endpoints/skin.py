import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Query, HTTPException, status
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.services.image_service import ImageService, ImageProcessingError
from app.services.detector_service import detector_service
from app.schemas.skin import (
    SkinAnalysisResponse,
    SkinAnalysisUnavailableResponse
)

router = APIRouter()

@router.post(
    "/analyze",
    response_model=SkinAnalysisResponse,
    responses={
        503: {"model": SkinAnalysisUnavailableResponse, "description": "Skin feature detector model is unconfigured"},
        400: {"description": "Invalid image payload or corrupted file"},
        413: {"description": "Image exceeds maximum allowed file size"},
        415: {"description": "Unsupported media format"}
    },
    summary="Detect Visible Skin Features"
)
async def analyze_skin(
    image: UploadFile = File(..., description="Frontal face image file (JPEG, PNG, or WebP)"),
    confidence_threshold: Optional[float] = Query(
        default=None,
        ge=0.05,
        le=0.95,
        description="Optional custom model confidence cutoff"
    )
):
    """
    Analyzes an uploaded image for supported visible skin features (e.g. acne-like spots).
    
    Privacy assurance:
    - Images are processed in-memory and are never stored or logged to disk.
    - If the backend model is not trained/configured, this endpoint clearly returns an
      unconfigured status and never invents synthetic predictions.
    """
    # 1. Check if model is loaded
    if not detector_service.is_loaded:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "success": False,
                "status_state": detector_service.status_state,
                "error_code": "MODEL_NOT_CONFIGURED",
                "message": "AI skin-feature detector model weights are not currently configured on this server.",
                "model_status_url": f"{settings.API_V1_PREFIX}/model/status",
                "instructions": (
                    "To enable AI skin feature detections, train a YOLO model using the pipeline in "
                    "ml/training/train.py or Google Colab, and place the resulting 'skin_yolo.pt' file "
                    "into backend/app/models/. Facial geometry and landmark analysis remain fully active."
                )
            }
        )

    # 2. Read bytes and validate file
    try:
        content_type = image.content_type or "application/octet-stream"
        file_bytes = await image.read()
        
        # Enforce file constraints
        ImageService.validate_file(file_bytes, content_type)
        
        # Decode and orient image
        pil_image = ImageService.decode_and_correct_orientation(file_bytes)
        
        # Assess image quality
        quality_assessment = ImageService.assess_quality(pil_image)
        
    except ImageProcessingError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to parse uploaded image: {str(e)}"
        )
    finally:
        # Avoid leaving raw bytes in memory
        await image.close()

    # 3. Perform real YOLO model inference
    try:
        detections, summary, model_info = detector_service.predict(
            image=pil_image,
            confidence_threshold=confidence_threshold
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Model inference failed: {str(e)}"
        )

    analysis_id = f"skin_{uuid.uuid4().hex}"
    timestamp = datetime.now(timezone.utc).isoformat()

    return SkinAnalysisResponse(
        success=True,
        analysis_id=analysis_id,
        timestamp=timestamp,
        image_quality=quality_assessment,
        detections=detections,
        summary=summary,
        model_info=model_info
    )

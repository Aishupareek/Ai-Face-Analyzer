from typing import List, Dict, Optional
from pydantic import BaseModel, Field

class NormalizedBox(BaseModel):
    x_min: float = Field(..., description="Normalized minimum x coordinate (0.0 to 1.0)")
    y_min: float = Field(..., description="Normalized minimum y coordinate (0.0 to 1.0)")
    x_max: float = Field(..., description="Normalized maximum x coordinate (0.0 to 1.0)")
    y_max: float = Field(..., description="Normalized maximum y coordinate (0.0 to 1.0)")

class PixelBox(BaseModel):
    x_min: int = Field(..., description="Pixel coordinate x_min")
    y_min: int = Field(..., description="Pixel coordinate y_min")
    x_max: int = Field(..., description="Pixel coordinate x_max")
    y_max: int = Field(..., description="Pixel coordinate y_max")

class SkinFeatureDetection(BaseModel):
    id: str = Field(..., description="Unique detection identifier")
    class_name: str = Field(..., description="Detected visual feature class name")
    confidence: float = Field(..., description="Raw model confidence score (0.0 to 1.0)")
    confidence_label: str = Field(..., description="Human-readable confidence disclosure")
    box_normalized: NormalizedBox = Field(..., description="Bounding box in normalized coordinates")
    box_pixels: PixelBox = Field(..., description="Bounding box in pixel coordinates")

class ImageQualityAssessment(BaseModel):
    width: int
    height: int
    aspect_ratio: float
    brightness_level: str = Field(..., description="'too_dark', 'optimal', or 'overexposed'")
    estimated_brightness_mean: float
    blur_status: str = Field(..., description="'sharp' or 'potentially_blurry'")
    blur_score: float = Field(..., description="Laplacian variance sharpness score")
    quality_warnings: List[str] = Field(default_factory=list)

class SkinAnalysisSummary(BaseModel):
    total_detections: int
    class_breakdown: Dict[str, int]
    dominant_feature: Optional[str] = None

class ModelExecutionInfo(BaseModel):
    model_version: str
    device: str
    confidence_threshold: float
    inference_time_ms: float

class SkinAnalysisResponse(BaseModel):
    success: bool
    status_state: str = "Model Ready"
    analysis_id: str
    timestamp: str
    image_quality: ImageQualityAssessment
    detections: List[SkinFeatureDetection]
    summary: SkinAnalysisSummary
    model_info: ModelExecutionInfo
    disclaimer: str = Field(
        default="This visual feature analysis is powered by an experimental computer vision model for cosmetic awareness and education only. It does not provide medical diagnoses, clinical assessments, or treatment prescriptions.",
        description="Non-medical disclaimer"
    )

class SkinAnalysisUnavailableResponse(BaseModel):
    success: bool = False
    status_state: str = "Model Unconfigured"
    error_code: str = "MODEL_NOT_CONFIGURED"
    message: str
    model_status_url: str = "/api/v1/model/status"
    instructions: str

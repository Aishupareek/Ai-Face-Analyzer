from typing import List
from pydantic import BaseModel, Field

class ModelStatusResponse(BaseModel):
    model_available: bool = Field(..., description="Whether a trained YOLO model is loaded and ready for inference")
    status_state: str = Field(default="Model Unconfigured", description="Operational status: 'Model Loading' | 'Model Ready' | 'Model Unconfigured' | 'Model Loading Failed' | 'Inference Error'")
    model_version: str = Field(..., description="Active model version identifier")
    model_file_present: bool = Field(..., description="Whether weights file is present on the server")
    model_filename: str = Field(..., description="Sanitized filename of the model weights (no internal paths exposed)")
    device: str = Field(..., description="Inference device (cpu or cuda)")
    classes: List[str] = Field(default_factory=list, description="Classes supported by the model")
    confidence_threshold: float = Field(..., description="Current inference confidence threshold")
    status_message: str = Field(..., description="Detailed explanation of the model status and next steps")

class ConfigResponse(BaseModel):
    max_file_size_mb: int
    allowed_types: List[str]
    confidence_threshold: float
    iou_threshold: float
    supported_classes: List[str]
    min_dimension: int
    max_dimension: int

import io
import math
from typing import Tuple, List
from PIL import Image, ImageOps
import numpy as np
import cv2

from app.core.config import settings
from app.schemas.skin import ImageQualityAssessment

class ImageProcessingError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        self.message = message
        self.status_code = status_code
        super().__init__(message)

class ImageService:
    @staticmethod
    def validate_file(file_bytes: bytes, content_type: str) -> None:
        """Enforces file-type and file-size constraints."""
        max_bytes = settings.MAX_IMAGE_SIZE_MB * 1024 * 1024
        if len(file_bytes) > max_bytes:
            raise ImageProcessingError(
                f"File size exceeds maximum permitted limit of {settings.MAX_IMAGE_SIZE_MB}MB. "
                f"Uploaded size: {len(file_bytes) / (1024 * 1024):.2f}MB.",
                status_code=413
            )
        
        if content_type not in settings.ALLOWED_IMAGE_TYPES:
            allowed = ", ".join(settings.ALLOWED_IMAGE_TYPES)
            raise ImageProcessingError(
                f"Unsupported image MIME type: '{content_type}'. Allowed types are: {allowed}.",
                status_code=415
            )

    @staticmethod
    def decode_and_correct_orientation(file_bytes: bytes) -> Image.Image:
        """
        Decodes raw bytes into a PIL Image and automatically applies EXIF rotation
        so images from phones/webcams are correctly oriented.
        """
        try:
            image = Image.open(io.BytesIO(file_bytes))
            # Handle EXIF orientation
            image = ImageOps.exif_transpose(image)
            # Ensure RGB
            if image.mode != "RGB":
                image = image.convert("RGB")
            
            width, height = image.size
            if width < settings.MIN_IMAGE_DIMENSION or height < settings.MIN_IMAGE_DIMENSION:
                raise ImageProcessingError(
                    f"Image dimensions ({width}x{height}) are too small. "
                    f"Minimum required dimension is {settings.MIN_IMAGE_DIMENSION}px.",
                    status_code=400
                )
            if width > settings.MAX_IMAGE_DIMENSION or height > settings.MAX_IMAGE_DIMENSION:
                # Downsample overly large images to avoid OOM
                image.thumbnail((settings.MAX_IMAGE_DIMENSION, settings.MAX_IMAGE_DIMENSION), Image.Resampling.LANCZOS)
                
            return image
        except ImageProcessingError:
            raise
        except Exception as e:
            raise ImageProcessingError(f"Failed to decode image data: {str(e)}", status_code=400)

    @staticmethod
    def assess_quality(image: Image.Image) -> ImageQualityAssessment:
        """
        Analyzes lighting brightness, variance, and blurriness using Laplacian variance.
        Produces non-diagnostic guidance warnings.
        """
        width, height = image.size
        aspect_ratio = round(width / float(height), 2)
        
        # Convert to numpy array
        np_image = np.array(image)
        gray = cv2.cvtColor(np_image, cv2.COLOR_RGB2GRAY)
        
        # 1. Brightness check (Mean luminance 0-255)
        mean_brightness = float(np.mean(gray))
        warnings: List[str] = []
        
        if mean_brightness < 60.0:
            brightness_level = "too_dark"
            warnings.append("Lighting appears dim or underexposed; facial features and skin spots may be difficult to resolve.")
        elif mean_brightness > 210.0:
            brightness_level = "overexposed"
            warnings.append("Lighting appears harsh or washed out; high glare can obscure skin textures.")
        else:
            brightness_level = "optimal"
            
        # 2. Sharpness / Blur check using Laplacian variance
        laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        if laplacian_var < 50.0:
            blur_status = "potentially_blurry"
            warnings.append("Image appears slightly soft or blurry; ensure the camera is in focus and the face is held steady.")
        else:
            blur_status = "sharp"
            
        # General non-diagnostic environmental warnings
        warnings.append("Note: Heavy makeup, cast shadows, dynamic filters, or low-resolution webcams can affect visual detection accuracy.")

        return ImageQualityAssessment(
            width=width,
            height=height,
            aspect_ratio=aspect_ratio,
            brightness_level=brightness_level,
            estimated_brightness_mean=round(mean_brightness, 1),
            blur_status=blur_status,
            blur_score=round(laplacian_var, 1),
            quality_warnings=warnings
        )

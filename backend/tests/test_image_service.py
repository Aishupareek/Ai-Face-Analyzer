import io
import pytest
from PIL import Image
from app.services.image_service import ImageService, ImageProcessingError

def create_test_image(width=200, height=200, color=(128, 128, 128), fmt="JPEG"):
    img = Image.new("RGB", (width, height), color=color)
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()

def test_validate_file_valid():
    img_bytes = create_test_image()
    # Should not raise exception
    ImageService.validate_file(img_bytes, "image/jpeg")

def test_validate_file_invalid_type():
    img_bytes = b"sample text content"
    with pytest.raises(ImageProcessingError) as exc_info:
        ImageService.validate_file(img_bytes, "text/plain")
    assert exc_info.value.status_code == 415

def test_validate_file_oversized():
    # 11 MB of dummy bytes
    oversized = b"0" * (11 * 1024 * 1024)
    with pytest.raises(ImageProcessingError) as exc_info:
        ImageService.validate_file(oversized, "image/jpeg")
    assert exc_info.value.status_code == 413

def test_decode_and_dimension_check():
    # Normal image
    img_bytes = create_test_image(300, 300)
    img = ImageService.decode_and_correct_orientation(img_bytes)
    assert img.size == (300, 300)
    assert img.mode == "RGB"

def test_decode_too_small():
    # 50x50 image below 100px min limit
    small_bytes = create_test_image(50, 50)
    with pytest.raises(ImageProcessingError) as exc_info:
        ImageService.decode_and_correct_orientation(small_bytes)
    assert exc_info.value.status_code == 400
    assert "too small" in exc_info.value.message

def test_quality_assessment():
    # Optimal brightness image
    img_bytes = create_test_image(300, 300, color=(120, 120, 120))
    img = ImageService.decode_and_correct_orientation(img_bytes)
    assessment = ImageService.assess_quality(img)
    assert assessment.width == 300
    assert assessment.height == 300
    assert assessment.brightness_level == "optimal"
    assert len(assessment.quality_warnings) > 0

def test_quality_assessment_dark():
    # Very dark image
    img_bytes = create_test_image(300, 300, color=(10, 10, 10))
    img = ImageService.decode_and_correct_orientation(img_bytes)
    assessment = ImageService.assess_quality(img)
    assert assessment.brightness_level == "too_dark"

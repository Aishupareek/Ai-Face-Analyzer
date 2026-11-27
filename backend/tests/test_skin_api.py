import io
import pytest
from PIL import Image
import httpx
from app.main import app
from app.services.detector_service import detector_service

def create_dummy_jpeg():
    img = Image.new("RGB", (250, 250), color=(180, 140, 120))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    return buf

@pytest.mark.anyio
async def test_model_status_endpoint():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/model/status")
        assert response.status_code == 200
        data = response.json()
        assert "model_available" in data
        assert "confidence_threshold" in data
        assert "status_message" in data
        assert "model_filename" in data
        assert "\\" not in data["model_filename"]
        assert "/" not in data["model_filename"]

@pytest.mark.anyio
async def test_skin_analyze_when_unconfigured():
    if not detector_service.is_loaded:
        buf = create_dummy_jpeg()
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
            response = await client.post(
                "/api/v1/skin/analyze",
                files={"image": ("test.jpg", buf, "image/jpeg")}
            )
            assert response.status_code == 503
            data = response.json()
            assert data["success"] is False
            assert data["error_code"] == "MODEL_NOT_CONFIGURED"
            assert "instructions" in data
            assert "train a YOLO model" in data["instructions"]

@pytest.mark.anyio
async def test_skin_analyze_invalid_file_type():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/api/v1/skin/analyze",
            files={"image": ("test.txt", io.BytesIO(b"not an image"), "text/plain")}
        )
        assert response.status_code in (503, 415)

@pytest.mark.anyio
async def test_skin_analyze_confidence_threshold_query_validation():
    buf = create_dummy_jpeg()
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/api/v1/skin/analyze?confidence_threshold=1.5",
            files={"image": ("test.jpg", buf, "image/jpeg")}
        )
        assert response.status_code == 422

@pytest.mark.anyio
async def test_skin_analyze_when_loaded():
    if detector_service.is_loaded:
        buf = create_dummy_jpeg()
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
            response = await client.post(
                "/api/v1/skin/analyze",
                files={"image": ("test.jpg", buf, "image/jpeg")}
            )
            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert data["status_state"] == "Model Ready"
            assert "detections" in data
            assert "summary" in data
            assert "model_info" in data

@pytest.mark.anyio
async def test_model_reload_endpoint():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post("/api/v1/model/reload")
        assert response.status_code == 200
        data = response.json()
        assert "status_state" in data
        assert "model_available" in data

@pytest.mark.anyio
async def test_active_model_vs_supported_classes():
    """
    Confirms that while settings.SUPPORTED_CLASSES contains 7 classes (including Pigmentation),
    the active 6-class model checkpoint reports exactly 6 active classes without assuming 7 classes.
    """
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        # Check system config endpoint
        cfg_resp = await client.get("/api/v1/config")
        assert cfg_resp.status_code == 200
        cfg_data = cfg_resp.json()
        assert "Pigmentation" in cfg_data["supported_classes"]
        assert len(cfg_data["supported_classes"]) == 7

        # Check model status endpoint
        status_resp = await client.get("/api/v1/model/status")
        assert status_resp.status_code == 200
        status_data = status_resp.json()
        if status_data["model_available"]:
            # Active model is the original 6-class checkpoint
            assert len(status_data["classes"]) == 6
            assert "Pigmentation" not in status_data["classes"]
            assert status_data["classes"] == [
                "Acne", "Pimples", "Dark spots", "Blackheads", "Whiteheads", "Acne scars"
            ]



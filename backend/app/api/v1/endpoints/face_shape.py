import io
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from PIL import Image

from app.services.image_service import ImageService, ImageProcessingError
from app.services.face_shape_service import face_shape_service

router = APIRouter()

@router.get("/status", summary="Face Shape ML Model Status")
async def get_face_shape_status():
    return {
        "model_loaded": face_shape_service.is_loaded,
        "classes": face_shape_service.classes,
        "device": face_shape_service.device,
        "message": (
            "Custom Face Shape AI model is loaded and ready for deep learning predictions."
            if face_shape_service.is_loaded
            else "No 'face_shape_model.pt' found. Geometric ratio calculation is active."
        )
    }

@router.post("/predict", summary="Predict Face Shape Using Trained Neural Network")
async def predict_face_shape(image: UploadFile = File(...)):
    if not face_shape_service.is_loaded:
        return {
            "is_model_loaded": False,
            "message": "Face Shape neural network weights ('face_shape_model.pt') are not yet loaded. Using geometric heuristic.",
        }

    try:
        content_type = image.content_type or "image/jpeg"
        file_bytes = await image.read()
        ImageService.validate_file(file_bytes, content_type)
        pil_image = ImageService.decode_and_correct_orientation(file_bytes)
    except ImageProcessingError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    finally:
        await image.close()

    result = face_shape_service.predict(pil_image)
    if result is None:
        raise HTTPException(status_code=500, detail="Inference failure in face shape model")

    return result

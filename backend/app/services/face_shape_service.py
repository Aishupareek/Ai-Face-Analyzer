import os
import logging
from typing import Dict, Optional, Tuple
from PIL import Image

logger = logging.getLogger("face_shape_classifier")

class FaceShapeModelService:
    def __init__(self):
        self.model = None
        self.classes = ["Heart", "Oblong", "Oval", "Round", "Square"]
        self.is_loaded = False
        self.device = "cpu"
        self.model_path = os.path.join(
            os.path.dirname(os.path.dirname(__file__)), "models", "face_shape_model.pt"
        )
        self._initialize_model()

    def _initialize_model(self):
        if not os.path.exists(self.model_path):
            self.is_loaded = False
            logger.info("FaceShapeModelService initialized: No 'face_shape_model.pt' found yet.")
            return

        try:
            import torch
            import torch.nn as nn
            from torchvision import models

            self.device = "cuda" if torch.cuda.is_available() else "cpu"
            checkpoint = torch.load(self.model_path, map_location=self.device)

            self.classes = checkpoint.get("classes", self.classes)
            arch = checkpoint.get("model_arch", "mobilenet_v3_small")

            if arch == "mobilenet_v3_small":
                model = models.mobilenet_v3_small(weights=None)
                in_features = model.classifier[3].in_features
                model.classifier[3] = nn.Sequential(
                    nn.Dropout(p=0.3),
                    nn.Linear(in_features, len(self.classes))
                )
            elif arch == "resnet18":
                model = models.resnet18(weights=None)
                in_features = model.fc.in_features
                model.fc = nn.Sequential(
                    nn.Dropout(p=0.3),
                    nn.Linear(in_features, len(self.classes))
                )
            else:
                logger.error(f"Unsupported face shape architecture: {arch}")
                self.is_loaded = False
                return

            model.load_state_dict(checkpoint["state_dict"])
            model = model.to(self.device)
            model.eval()

            self.model = model
            self.is_loaded = True
            logger.info(f"Loaded trained Face Shape AI model from {self.model_path} on {self.device}.")
        except Exception as e:
            self.is_loaded = False
            logger.error(f"Failed to load Face Shape model: {e}")

    def reload_model(self) -> bool:
        self._initialize_model()
        return self.is_loaded

    def predict(self, image: Image.Image) -> Optional[Dict]:
        if not self.is_loaded or self.model is None:
            return None

        try:
            import torch
            from torchvision import transforms

            # If landscape image (e.g. 16:9 webcam), center-crop to prevent horizontal squashing
            w, h = image.size
            if w > h * 1.15:
                crop_dim = h
                left = (w - crop_dim) // 2
                image = image.crop((left, 0, left + crop_dim, h))

            val_transforms = transforms.Compose([
                transforms.Resize((224, 224)),
                transforms.ToTensor(),
                transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
            ])

            tensor_input = val_transforms(image).unsqueeze(0).to(self.device)

            with torch.no_grad():
                logits = self.model(tensor_input)
                probs = torch.softmax(logits, dim=1).squeeze(0).cpu().tolist()

            max_prob = max(probs)
            max_idx = probs.index(max_prob)
            predicted_shape = self.classes[max_idx]

            class_probs = {cls_name: round(probs[i], 4) for i, cls_name in enumerate(self.classes)}

            return {
                "ai_predicted_shape": predicted_shape,
                "ai_confidence": round(max_prob, 4),
                "probabilities": class_probs,
                "is_model_loaded": True
            }
        except Exception as e:
            logger.error(f"Inference error in FaceShapeModelService: {e}")
            return None

face_shape_service = FaceShapeModelService()

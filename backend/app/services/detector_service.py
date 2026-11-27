import os
import time
import uuid
import logging
from typing import List, Optional, Tuple
from PIL import Image

from app.core.config import settings
from app.schemas.skin import (
    SkinFeatureDetection,
    NormalizedBox,
    PixelBox,
    SkinAnalysisSummary,
    ModelExecutionInfo,
)
from app.schemas.model import ModelStatusResponse

logger = logging.getLogger("skin_detector")

class DetectorService:
    def __init__(self):
        self.model = None
        self.device = "cpu"
        self.is_loaded = False
        self.status_state = "Model Loading"
        self.load_error: Optional[str] = None
        self.classes: List[str] = list(settings.SUPPORTED_CLASSES)
        self._initialize_model()

    def _initialize_model(self) -> None:
        """Attempts to load custom trained weights if present."""
        self.status_state = "Model Loading"
        model_path = settings.MODEL_PATH
        if not os.path.exists(model_path):
            self.is_loaded = False
            self.status_state = "Model Unconfigured"
            self.load_error = (
                f"No custom trained weights found at configured model path. "
                f"To enable AI skin feature detection, train a YOLO model using ml/training/train.py "
                f"or Google Colab, and place the resulting 'skin_yolo.pt' file into backend/app/models/."
            )
            logger.info("DetectorService initialized without active weights (model unconfigured).")
            return

        try:
            from ultralytics import YOLO
            import torch
            
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
            self.model = YOLO(model_path)
            # Retrieve class names from YOLO model as definitive source of truth
            if hasattr(self.model, "names") and isinstance(self.model.names, dict):
                # Ensure ordered mapping by class index (0, 1, 2, ...)
                self.classes = [self.model.names[i] for i in sorted(self.model.names.keys())]
            self.is_loaded = True
            self.status_state = "Model Ready"
            self.load_error = None
            logger.info(
                f"DetectorService loaded YOLO model successfully from configured weights on device={self.device}. "
                f"Active model classes ({len(self.classes)}): {self.classes}. "
                f"System supported classes ({len(settings.SUPPORTED_CLASSES)}): {settings.SUPPORTED_CLASSES}."
            )
        except Exception as e:
            self.is_loaded = False
            self.status_state = "Model Loading Failed"
            self.load_error = f"Failed to initialize YOLO model from weights: {str(e)}"
            logger.error(f"Model initialization error: {self.load_error}")


    def reload_model(self) -> bool:
        """Allows hot-reloading weights without server restart."""
        self._initialize_model()
        return self.is_loaded

    def get_status(self) -> ModelStatusResponse:
        """Returns safe model status without exposing internal server paths."""
        filename = os.path.basename(settings.MODEL_PATH)
        file_present = os.path.exists(settings.MODEL_PATH)
        
        if self.is_loaded:
            status_msg = (
                f"YOLO model is loaded and ready for inference on {self.device}. "
                f"Active model classes ({len(self.classes)}): {', '.join(self.classes)}."
            )
        else:
            status_msg = (
                self.load_error or 
                "No trained weights file detected. Facial geometry analysis remains fully available in the browser."
            )

        return ModelStatusResponse(
            model_available=self.is_loaded,
            status_state=self.status_state,
            model_version=settings.MODEL_VERSION,
            model_file_present=file_present,
            model_filename=filename,
            device=self.device,
            classes=self.classes,
            confidence_threshold=settings.CONFIDENCE_THRESHOLD,
            status_message=status_msg
        )

    @staticmethod
    def _compute_box_iou(b1: List[float], b2: List[float]) -> float:
        """Computes IoU between two boxes [x1, y1, x2, y2]."""
        x1 = max(b1[0], b2[0])
        y1 = max(b1[1], b2[1])
        x2 = min(b1[2], b2[2])
        y2 = min(b1[3], b2[3])

        inter_w = max(0.0, x2 - x1)
        inter_h = max(0.0, y2 - y1)
        inter_area = inter_w * inter_h

        a1 = max(0.0, b1[2] - b1[0]) * max(0.0, b1[3] - b1[1])
        a2 = max(0.0, b2[2] - b2[0]) * max(0.0, b2[3] - b2[1])

        union_area = a1 + a2 - inter_area
        return inter_area / union_area if union_area > 1e-9 else 0.0

    def _nms_merge_candidates(self, candidates: List[dict], iou_thresh: float = 0.45) -> List[dict]:
        """Class-aware Non-Maximum Suppression to deduplicate patch predictions."""
        if not candidates:
            return []

        by_class: dict = {}
        for c in candidates:
            by_class.setdefault(c['cls_idx'], []).append(c)

        merged = []
        for cls_idx, items in by_class.items():
            sorted_items = sorted(items, key=lambda x: x['conf'], reverse=True)
            while sorted_items:
                best = sorted_items.pop(0)
                merged.append(best)
                remaining = []
                for other in sorted_items:
                    iou = self._compute_box_iou(best['xyxy'], other['xyxy'])
                    if iou < iou_thresh:
                        remaining.append(other)
                sorted_items = remaining

        return sorted(merged, key=lambda x: x['conf'], reverse=True)

    @staticmethod
    def _generate_tiles(img_w: int, img_h: int, patch_size: int = 320, overlap_pct: float = 0.25) -> List[Tuple[int, int, int, int]]:
        """Generates pixel coordinates [x1, y1, x2, y2] for overlapping square patches."""
        stride = max(1, int(round(patch_size * (1.0 - overlap_pct))))

        x_starts = []
        x = 0
        while x + patch_size < img_w:
            x_starts.append(x)
            x += stride
        x_starts.append(max(0, img_w - patch_size))
        x_starts = sorted(list(set(x_starts)))

        y_starts = []
        y = 0
        while y + patch_size < img_h:
            y_starts.append(y)
            y += stride
        y_starts.append(max(0, img_h - patch_size))
        y_starts = sorted(list(set(y_starts)))

        tiles = []
        for ys in y_starts:
            for xs in x_starts:
                tiles.append((xs, ys, min(img_w, xs + patch_size), min(img_h, ys + patch_size)))

        return tiles

    def predict_full_image(
        self,
        image: Image.Image,
        confidence_threshold: Optional[float] = None
    ) -> Tuple[List[SkinFeatureDetection], SkinAnalysisSummary, ModelExecutionInfo]:
        """
        Baseline single-image inference passing the entire image directly to YOLOv8.
        Preserved as definitive benchmark baseline.
        """
        if not self.is_loaded or self.model is None:
            raise RuntimeError("Inference attempted while model weights are not loaded.")

        conf = confidence_threshold if confidence_threshold is not None else settings.CONFIDENCE_THRESHOLD
        width, height = image.size
        
        start_time = time.perf_counter()
        
        try:
            results = self.model.predict(
                source=image,
                conf=conf,
                iou=settings.IOU_THRESHOLD,
                imgsz=1024,
                device=self.device,
                verbose=False
            )
            self.status_state = "Model Ready"
        except Exception as pred_err:
            self.status_state = "Inference Error"
            logger.error(f"YOLO full-image inference error: {pred_err}")
            raise
        
        inference_time_ms = round((time.perf_counter() - start_time) * 1000, 2)
        
        detections: List[SkinFeatureDetection] = []
        class_counts = {}
        
        for r in results:
            boxes = r.boxes
            if boxes is None:
                continue
            
            for box in boxes:
                xyxy = box.xyxy[0].tolist()
                x1, y1, x2, y2 = xyxy
                
                raw_conf = float(box.conf[0])
                cls_idx = int(box.cls[0])
                
                class_name = self.classes[cls_idx] if cls_idx < len(self.classes) else f"class_{cls_idx}"
                class_counts[class_name] = class_counts.get(class_name, 0) + 1
                
                px_box = PixelBox(
                    x_min=max(0, min(width, int(round(x1)))),
                    y_min=max(0, min(height, int(round(y1)))),
                    x_max=max(0, min(width, int(round(x2)))),
                    y_max=max(0, min(height, int(round(y2))))
                )
                
                norm_box = NormalizedBox(
                    x_min=round(max(0.0, min(1.0, x1 / width)), 4),
                    y_min=round(max(0.0, min(1.0, y1 / height)), 4),
                    x_max=round(max(0.0, min(1.0, x2 / width)), 4),
                    y_max=round(max(0.0, min(1.0, y2 / height)), 4)
                )
                
                pct = int(round(raw_conf * 100))
                conf_label = f"Model score: {pct}% (experimental model score, non-diagnostic)"
                detection_id = f"det_{uuid.uuid4().hex[:8]}"
                
                detections.append(SkinFeatureDetection(
                    id=detection_id,
                    class_name=class_name,
                    confidence=round(raw_conf, 4),
                    confidence_label=conf_label,
                    box_normalized=norm_box,
                    box_pixels=px_box
                ))

        dominant_class = max(class_counts, key=class_counts.get) if class_counts else None
        summary = SkinAnalysisSummary(
            total_detections=len(detections),
            class_breakdown=class_counts,
            dominant_feature=dominant_class
        )
        exec_info = ModelExecutionInfo(
            model_version=f"{settings.MODEL_VERSION}-full",
            device=self.device,
            confidence_threshold=conf,
            inference_time_ms=inference_time_ms
        )

        return detections, summary, exec_info

    def predict_tiled(
        self,
        image: Image.Image,
        confidence_threshold: Optional[float] = None,
        patch_size: int = 320,
        overlap_pct: float = 0.25
    ) -> Tuple[List[SkinFeatureDetection], SkinAnalysisSummary, ModelExecutionInfo]:
        """
        Experimental patch-based inference dividing large images (>600x600) into overlapping
        320x320 patches and running YOLO using imgsz=640 (matching training resolution).
        Coordinates are remapped to original image space and merged via class-aware NMS.
        """
        if not self.is_loaded or self.model is None:
            raise RuntimeError("Inference attempted while model weights are not loaded.")

        conf = confidence_threshold if confidence_threshold is not None else settings.CONFIDENCE_THRESHOLD
        width, height = image.size

        # Fallback to full-image if image is not larger than 600x600
        if width <= 600 or height <= 600:
            return self.predict_full_image(image, conf)

        start_time = time.perf_counter()
        tiles = self._generate_tiles(width, height, patch_size=patch_size, overlap_pct=overlap_pct)

        raw_candidates: List[dict] = []

        try:
            for tx1, ty1, tx2, ty2 in tiles:
                patch = image.crop((tx1, ty1, tx2, ty2))

                results = self.model.predict(
                    source=patch,
                    conf=conf,
                    iou=settings.IOU_THRESHOLD,
                    imgsz=640,  # Model was trained at 640
                    device=self.device,
                    verbose=False
                )

                boxes = results[0].boxes
                if boxes is None or len(boxes) == 0:
                    continue

                for box in boxes:
                    xyxy = box.xyxy[0].tolist()
                    lx1, ly1, lx2, ly2 = xyxy

                    # Map local patch coordinates back to global image coordinates
                    gx1 = max(0.0, min(float(width), tx1 + lx1))
                    gy1 = max(0.0, min(float(height), ty1 + ly1))
                    gx2 = max(0.0, min(float(width), tx1 + lx2))
                    gy2 = max(0.0, min(float(height), ty1 + ly2))

                    # Discard zero-area or invalid inverted boxes
                    if (gx2 - gx1) <= 1.0 or (gy2 - gy1) <= 1.0:
                        continue

                    raw_conf = float(box.conf[0])
                    cls_idx = int(box.cls[0])

                    raw_candidates.append({
                        'xyxy': [gx1, gy1, gx2, gy2],
                        'conf': raw_conf,
                        'cls_idx': cls_idx
                    })

            self.status_state = "Model Ready"
        except Exception as pred_err:
            self.status_state = "Inference Error"
            logger.error(f"YOLO tiled inference error: {pred_err}")
            raise

        # Merge overlapping predictions using class-aware NMS
        merged_candidates = self._nms_merge_candidates(raw_candidates, iou_thresh=settings.IOU_THRESHOLD)

        inference_time_ms = round((time.perf_counter() - start_time) * 1000, 2)

        detections: List[SkinFeatureDetection] = []
        class_counts = {}

        for cand in merged_candidates:
            gx1, gy1, gx2, gy2 = cand['xyxy']
            raw_conf = cand['conf']
            cls_idx = cand['cls_idx']

            class_name = self.classes[cls_idx] if cls_idx < len(self.classes) else f"class_{cls_idx}"
            class_counts[class_name] = class_counts.get(class_name, 0) + 1

            px_box = PixelBox(
                x_min=max(0, min(width, int(round(gx1)))),
                y_min=max(0, min(height, int(round(gy1)))),
                x_max=max(0, min(width, int(round(gx2)))),
                y_max=max(0, min(height, int(round(gy2))))
            )

            norm_box = NormalizedBox(
                x_min=round(max(0.0, min(1.0, gx1 / width)), 4),
                y_min=round(max(0.0, min(1.0, gy1 / height)), 4),
                x_max=round(max(0.0, min(1.0, gx2 / width)), 4),
                y_max=round(max(0.0, min(1.0, gy2 / height)), 4)
            )

            pct = int(round(raw_conf * 100))
            conf_label = f"Model score: {pct}% (experimental model score, non-diagnostic)"
            detection_id = f"det_{uuid.uuid4().hex[:8]}"

            detections.append(SkinFeatureDetection(
                id=detection_id,
                class_name=class_name,
                confidence=round(raw_conf, 4),
                confidence_label=conf_label,
                box_normalized=norm_box,
                box_pixels=px_box
            ))

        dominant_class = max(class_counts, key=class_counts.get) if class_counts else None
        summary = SkinAnalysisSummary(
            total_detections=len(detections),
            class_breakdown=class_counts,
            dominant_feature=dominant_class
        )
        exec_info = ModelExecutionInfo(
            model_version=f"{settings.MODEL_VERSION}-tiled320",
            device=self.device,
            confidence_threshold=conf,
            inference_time_ms=inference_time_ms
        )

        return detections, summary, exec_info

    def predict(
        self,
        image: Image.Image,
        confidence_threshold: Optional[float] = None,
        mode: Optional[str] = None
    ) -> Tuple[List[SkinFeatureDetection], SkinAnalysisSummary, ModelExecutionInfo]:
        """
        Unified inference entry point.
        Preserves baseline full-image inference by default.
        Tiled inference can be activated via mode='tiled' or ENABLE_TILED_INFERENCE=true env var.
        """
        tiled_env = os.getenv("ENABLE_TILED_INFERENCE", "false").lower() in ("true", "1", "yes")
        use_tiled = mode == "tiled" or (mode is None and tiled_env)

        width, height = image.size
        if use_tiled and width > 600 and height > 600:
            return self.predict_tiled(image, confidence_threshold)
        return self.predict_full_image(image, confidence_threshold)

# Global singleton
detector_service = DetectorService()

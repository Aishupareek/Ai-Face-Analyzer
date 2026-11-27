#!/usr/bin/env python3
"""
Skin Feature Prediction Script for AI Face Analyzer
Runs inference on an image using trained YOLOv8 weights and reports:
Acne, Pimples, Dark spots, Blackheads, Whiteheads, Acne scars.
"""

import os
import sys
import argparse
from PIL import Image

def parse_args():
    parser = argparse.ArgumentParser(description="Run YOLOv8 Skin Feature Detection on an Image")
    parser.add_argument("--image", type=str, required=True, help="Path to input face image")
    parser.add_argument("--weights", type=str, default="backend/app/models/skin_yolo.pt", help="Path to trained weights")
    parser.add_argument("--conf", type=float, default=0.25, help="Confidence cutoff (0.05 - 0.95)")
    parser.add_argument("--save-dir", type=str, default="ml/runs/predict", help="Folder to save visualized output")
    return parser.parse_args()

def main():
    args = parse_args()

    weights_path = os.path.abspath(args.weights)
    image_path = os.path.abspath(args.image)

    if not os.path.exists(weights_path):
        print(f"Error: Weights file '{weights_path}' does not exist.")
        print("Please train a model or place trained weights into backend/app/models/skin_yolo.pt.")
        sys.exit(1)

    if not os.path.exists(image_path):
        print(f"Error: Input image '{image_path}' not found.")
        sys.exit(1)

    from ultralytics import YOLO

    model = YOLO(weights_path)
    print(f"Loaded YOLO model with classes: {model.names}")

    results = model.predict(
        source=image_path,
        conf=args.conf,
        save=True,
        project=args.save_dir,
        name="output",
        exist_ok=True
    )

    total_boxes = 0
    for r in results:
        boxes = r.boxes
        if boxes is None:
            continue
        total_boxes += len(boxes)
        print(f"\nDetections found ({len(boxes)}):")
        for i, box in enumerate(boxes, start=1):
            cls_id = int(box.cls[0])
            cls_name = model.names.get(cls_id, f"Class {cls_id}")
            conf = float(box.conf[0])
            xyxy = [round(x, 1) for x in box.xyxy[0].tolist()]
            print(f"  [{i}] {cls_name:15} | Confidence: {conf * 100:.1f}% | Coordinates: {xyxy}")

    if total_boxes == 0:
        print("\nNo visible skin features detected exceeding the confidence threshold.")
    else:
        print(f"\nVisualized output with bounding boxes saved to: {args.save_dir}/output")

if __name__ == "__main__":
    main()

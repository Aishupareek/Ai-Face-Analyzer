#!/usr/bin/env python3
"""
Model Training Script for AI Face Analyzer
Fine-tunes YOLOv8 on the 6 target skin feature classes:
Acne, Pimples, Dark spots, Blackheads, Whiteheads, Acne scars.
"""

import os
import sys
import shutil
import argparse
from typing import Optional

def parse_args():
    parser = argparse.ArgumentParser(description="Fine-tune YOLOv8 on Skin Features Dataset")
    parser.add_argument("--data", type=str, default="ml/dataset/data.yaml", help="Path to data.yaml")
    parser.add_argument("--model", type=str, default="yolov8n.pt", help="Pretrained YOLO base model (e.g. yolov8n.pt, yolov8s.pt, yolo11n.pt)")
    parser.add_argument("--epochs", type=int, default=50, help="Number of training epochs (default: 50)")
    parser.add_argument("--batch", type=int, default=16, help="Batch size (reduce to 8 or 4 if low on memory)")
    parser.add_argument("--imgsz", type=int, default=640, help="Input image dimension (default: 640)")
    parser.add_argument("--device", type=str, default="", help="Inference device: '' (auto), '0', 'cpu'")
    parser.add_argument("--lr0", type=float, default=0.01, help="Initial learning rate")
    parser.add_argument("--patience", type=int, default=15, help="Early stopping patience epochs")
    parser.add_argument("--project", type=str, default="ml/runs/train", help="Project output folder")
    parser.add_argument("--name", type=str, default="skin_detector_yolov8", help="Experiment name")
    parser.add_argument("--deploy-to-backend", action="store_true", default=True, help="Automatically copy best.pt into backend/app/models/skin_yolo.pt")
    return parser.parse_args()

def main():
    args = parse_args()

    # 1. Verify dataset config
    data_path = os.path.abspath(args.data)
    if not os.path.exists(data_path):
        print(f"Error: Dataset configuration file not found at: {data_path}")
        print("Please prepare your dataset first using 'ml/dataset/prepare_dataset.py'.")
        sys.exit(1)

    # 2. Hardware detection
    import torch
    cuda_available = torch.cuda.is_available()
    device = args.device
    if not device:
        device = "0" if cuda_available else "cpu"

    print("==================================================================")
    print("  AI Face Analyzer — YOLOv8 Skin Feature Detector Training")
    print("==================================================================")
    print(f"  Base Architecture:    {args.model}")
    print(f"  Dataset Spec:         {data_path}")
    print(f"  Epochs:               {args.epochs}")
    print(f"  Batch Size:           {args.batch}")
    print(f"  Image Dimension:      {args.imgsz}")
    print(f"  Hardware Device:      {device} ({'GPU: ' + torch.cuda.get_device_name(0) if cuda_available and device != 'cpu' else 'CPU Mode'})")
    print(f"  Target Classes (6):   Acne, Pimples, Dark spots, Blackheads, Whiteheads, Acne scars")
    print("==================================================================")

    if device == "cpu":
        print("\nNotice: Training on CPU. For faster training, use Google Colab with free T4 GPU.")
        print("Guide available at: ml/training/colab_training_guide.md\n")

    # 3. Load YOLO architecture
    from ultralytics import YOLO
    try:
        model = YOLO(args.model)
    except Exception as e:
        print(f"Failed to initialize base YOLO model '{args.model}': {e}")
        sys.exit(1)

    # 4. Train model with facial-skincare specific augmentations
    print("Starting training process...")
    results = model.train(
        data=data_path,
        epochs=args.epochs,
        batch=args.batch,
        imgsz=args.imgsz,
        device=device,
        lr0=args.lr0,
        patience=args.patience,
        project=args.project,
        name=args.name,
        exist_ok=True,
        save=True,
        plots=True,
        verbose=True,
        # Subtle photometric augmentations suitable for facial portraits
        hsv_h=0.015,  # subtle hue variation to generalize across skin tones
        hsv_s=0.20,   # saturation variation
        hsv_v=0.20,   # brightness variation
        fliplr=0.50,  # horizontal mirror flip
        flipud=0.0,   # no upside-down faces
    )

    print("\n==================================================================")
    print("  Training Finished — Validation Metrics")
    print("==================================================================")

    # Extract metrics from validation
    try:
        val_metrics = model.val(data=data_path, split="val")
        p = val_metrics.box.mp
        r = val_metrics.box.mr
        map50 = val_metrics.box.map50
        map50_95 = val_metrics.box.map

        print(f"  Validation Precision: {p:.4f}")
        print(f"  Validation Recall:    {r:.4f}")
        print(f"  Validation mAP@50:    {map50:.4f}")
        print(f"  Validation mAP@50-95: {map50_95:.4f}")
    except Exception as eval_err:
        print(f"Notice: Metric extraction had notice: {eval_err}")

    # Locate best.pt using results.save_dir
    save_dir = getattr(results, "save_dir", None) or getattr(getattr(model, "trainer", None), "save_dir", None)
    best_weights = None
    if save_dir:
        candidate = os.path.join(str(save_dir), "weights", "best.pt")
        if os.path.exists(candidate):
            best_weights = candidate

    if not best_weights:
        # Fallback search paths
        for candidate in [
            os.path.join(args.project, args.name, "weights", "best.pt"),
            os.path.join("runs", "detect", args.project, args.name, "weights", "best.pt"),
            os.path.join("runs", "detect", "train", "weights", "best.pt"),
        ]:
            if os.path.exists(candidate):
                best_weights = candidate
                break

    if best_weights and os.path.exists(best_weights):
        print(f"\n[SUCCESS] Best trained weights saved to: {best_weights}")
        if args.deploy_to_backend:
            backend_model_dir = os.path.abspath(
                os.path.join(os.path.dirname(__file__), "..", "..", "backend", "app", "models")
            )
            os.makedirs(backend_model_dir, exist_ok=True)
            target_pt = os.path.join(backend_model_dir, "skin_yolo.pt")
            shutil.copy2(best_weights, target_pt)
            print(f"[DEPLOYED] Copied best weights to backend model folder:")
            print(f"           -> {target_pt}")
            print("\nBackend status will transition to 'Model Ready' upon reloading weights!")
    else:
        print("Warning: Expected best.pt was not found.")

if __name__ == "__main__":
    main()

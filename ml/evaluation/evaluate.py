#!/usr/bin/env python3
"""
Model Evaluation Script for AI Face Analyzer
Evaluates trained YOLOv8 skin-feature detector weights on a separate test dataset split.
Calculates and saves:
- Precision (P)
- Recall (R)
- mAP@50
- mAP@50-95
- Per-class metrics
- Confusion matrix
- Quantitative evaluation report
"""

import os
import sys
import argparse
from pathlib import Path
from typing import Dict

def parse_args():
    parser = argparse.ArgumentParser(description="Evaluate YOLOv8 Skin Feature Detector on Test Split")
    parser.add_argument("--weights", type=str, default="backend/app/models/skin_yolo.pt", help="Path to trained weights file")
    parser.add_argument("--data", type=str, default="ml/dataset/data.yaml", help="Path to data.yaml dataset config")
    parser.add_argument("--split", type=str, default="test", choices=["val", "test"], help="Dataset split to evaluate")
    parser.add_argument("--imgsz", type=int, default=640, help="Image resolution")
    parser.add_argument("--conf", type=float, default=0.25, help="Confidence threshold")
    parser.add_argument("--device", type=str, default="", help="Device: '' (auto), '0', 'cpu'")
    parser.add_argument("--project", type=str, default="ml/runs/evaluate", help="Evaluation output directory")
    parser.add_argument("--name", type=str, default="test_evaluation", help="Run folder name")
    return parser.parse_args()

def main():
    args = parse_args()

    weights_path = os.path.abspath(args.weights)
    data_path = os.path.abspath(args.data)

    if not os.path.exists(weights_path):
        print(f"Error: Weights file '{weights_path}' does not exist.")
        print("Please train a model first using 'python ml/training/train.py' or download trained weights.")
        sys.exit(1)

    if not os.path.exists(data_path):
        print(f"Error: Dataset configuration file '{data_path}' does not exist.")
        sys.exit(1)

    print("==================================================================")
    print("  AI Face Analyzer — Skin Feature Detector Test Evaluation")
    print("==================================================================")
    print(f"  Model Weights:   {weights_path}")
    print(f"  Dataset Config:  {data_path}")
    print(f"  Target Split:    {args.split}")
    print(f"  Image Dimension: {args.imgsz}")
    print(f"  Confidence Cut:  {args.conf}")
    print(f"  Output Project:  {args.project}/{args.name}")
    print("==================================================================")

    from ultralytics import YOLO

    model = YOLO(weights_path)
    print(f"Loaded YOLO model with classes: {model.names}")

    metrics = model.val(
        data=data_path,
        split=args.split,
        imgsz=args.imgsz,
        conf=args.conf,
        device=args.device if args.device else None,
        project=args.project,
        name=args.name,
        exist_ok=True,
        save_json=True,
        plots=True,
    )

    # Extract overall metrics
    precision = float(metrics.box.mp)
    recall = float(metrics.box.mr)
    map50 = float(metrics.box.map50)
    map50_95 = float(metrics.box.map)

    print("\n------------------- Quantitative Test Metrics -------------------")
    print(f"Overall Precision (P):       {precision:.4f} ({precision * 100:.1f}%)")
    print(f"Overall Recall (R):          {recall:.4f} ({recall * 100:.1f}%)")
    print(f"Mean AP @ IoU 0.50 (mAP@50): {map50:.4f} ({map50 * 100:.1f}%)")
    print(f"Mean AP @ 0.50-0.95:         {map50_95:.4f} ({map50_95 * 100:.1f}%)")
    print("-----------------------------------------------------------------")

    # Per-class breakdown
    print("\nPer-Class AP@50 Breakdown:")
    if hasattr(metrics.box, "maps") and metrics.box.maps is not None:
        for cls_id, ap in enumerate(metrics.box.maps):
            cls_name = model.names.get(cls_id, f"Class {cls_id}")
            print(f"  - [{cls_id}] {cls_name:15}: {float(ap):.4f}")

    # Output directory review
    out_dir = Path(metrics.save_dir) if hasattr(metrics, "save_dir") else Path(args.project) / args.name
    out_dir.mkdir(parents=True, exist_ok=True)
    print(f"\nGenerated evaluation plots saved to: {out_dir}")
    print("Files created:")
    print("  - confusion_matrix.png (Normalized confusion matrix)")
    print("  - results.png (P, R, and mAP progression)")
    print("  - PR_curve.png (Precision-Recall curves)")
    print("  - F1_curve.png (F1 score vs confidence cutoff)")

    # Save summary report text file
    summary_txt = out_dir / "evaluation_summary.txt"
    with open(summary_txt, "w", encoding="utf-8") as f:
        f.write("AI Face Analyzer — Skin Feature Detector Evaluation Summary\n")
        f.write(f"Weights: {weights_path}\n")
        f.write(f"Split: {args.split}\n")
        f.write(f"Precision: {precision:.4f}\n")
        f.write(f"Recall: {recall:.4f}\n")
        f.write(f"mAP@50: {map50:.4f}\n")
        f.write(f"mAP@50-95: {map50_95:.4f}\n")
    print(f"Saved evaluation summary: {summary_txt}")

if __name__ == "__main__":
    main()

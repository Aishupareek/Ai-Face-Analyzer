#!/usr/bin/env python3
"""
Face Shape Model Evaluation & Confusion Matrix Analysis
Evaluates trained weights on test data to verify class balance and precision/recall.
"""

import os
import argparse
from PIL import ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES = True

import torch
import torch.nn as nn
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader

def parse_args():
    parser = argparse.ArgumentParser(description="Evaluate Face Shape Classifier")
    parser.add_argument("--weights", type=str, default="backend/app/models/face_shape_model.pt", help="Path to face_shape_model.pt")
    parser.add_argument("--test-dir", type=str, default="ml/dataset/face_shape/val", help="Path to test/val folder")
    parser.add_argument("--batch-size", type=int, default=32, help="Batch size")
    return parser.parse_args()

def main():
    args = parse_args()
    if not os.path.exists(args.weights):
        print(f"Error: Model weights '{args.weights}' not found. Please train first using ml/training/train_face_shape.py.")
        return

    if not os.path.exists(args.test_dir):
        # Check alternate Kaggle naming
        alt = "ml/dataset/face_shape/testing_set"
        if os.path.exists(alt):
            args.test_dir = alt
        else:
            print(f"Error: Evaluation folder '{args.test_dir}' not found.")
            return

    device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
    checkpoint = torch.load(args.weights, map_location=device)

    classes = checkpoint.get("classes", ["Heart", "Oblong", "Oval", "Round", "Square"])
    arch = checkpoint.get("model_arch", "mobilenet_v3_small")
    imgsz = checkpoint.get("imgsz", 224)

    # Initialize model
    if arch == "mobilenet_v3_small":
        model = models.mobilenet_v3_small(weights=None)
        in_features = model.classifier[3].in_features
        model.classifier[3] = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, len(classes))
        )
    elif arch == "resnet18":
        model = models.resnet18(weights=None)
        in_features = model.fc.in_features
        model.fc = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, len(classes))
        )
    else:
        raise ValueError(f"Unknown architecture {arch}")

    model.load_state_dict(checkpoint["state_dict"])
    model = model.to(device)
    model.eval()

    val_transforms = transforms.Compose([
        transforms.Resize((imgsz, imgsz)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    test_dataset = datasets.ImageFolder(args.test_dir, val_transforms)
    test_loader = DataLoader(test_dataset, batch_size=args.batch_size, shuffle=False)

    num_classes = len(classes)
    confusion = torch.zeros(num_classes, num_classes)
    total_samples = 0
    correct = 0

    with torch.no_grad():
        for inputs, labels in test_loader:
            inputs, labels = inputs.to(device), labels.to(device)
            outputs = model(inputs)
            _, preds = torch.max(outputs, 1)

            for t, p in zip(labels.view(-1), preds.view(-1)):
                confusion[t.long(), p.long()] += 1

            correct += torch.sum(preds == labels).item()
            total_samples += inputs.size(0)

    overall_acc = correct / total_samples
    print("==================================================================")
    print(f"  Face Shape Model Evaluation Results (Overall Accuracy: {overall_acc:.2%})")
    print("==================================================================\n")

    print(f"{'Class':<12} | {'Total':<6} | {'Correct':<8} | {'Recall (Sensitivity)':<20} | {'Precision':<10}")
    print("-" * 65)

    for i, cls_name in enumerate(classes):
        total_cls = confusion[i].sum().item()
        corr_cls = confusion[i, i].item()
        recall = (corr_cls / total_cls) if total_cls > 0 else 0.0
        
        pred_cls_total = confusion[:, i].sum().item()
        precision = (corr_cls / pred_cls_total) if pred_cls_total > 0 else 0.0

        print(f"{cls_name:<12} | {int(total_cls):<6} | {int(corr_cls):<8} | {recall:<20.2%} | {precision:<10.2%}")

    print("\n----------------- Confusion Matrix Analysis -------------------")
    print("Rows: True Class | Columns: Predicted Class")
    header = "True \\ Pred   " + " ".join([f"{c[:5]:>7}" for c in classes])
    print(header)
    for i, cls_name in enumerate(classes):
        row_str = f"{cls_name[:12]:<12} " + " ".join([f"{int(confusion[i, j].item()):>7}" for j in range(num_classes)])
        print(row_str)
    print("----------------------------------------------------------------\n")

if __name__ == "__main__":
    main()

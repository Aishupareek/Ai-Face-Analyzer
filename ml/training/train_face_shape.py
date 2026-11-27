#!/usr/bin/env python3
"""
Face Shape Classifier Training Pipeline for AI Face Analyzer
Trains a deep convolutional neural network (MobileNetV3 / ResNet)
to classify face shapes into: Heart, Oblong, Oval, Round, Square.
"""

import os
import sys
import copy
import time
import argparse
from typing import Dict, Tuple

from PIL import ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES = True

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms, models

CLASS_NAMES = ["Heart", "Oblong", "Oval", "Round", "Square"]

def parse_args():
    parser = argparse.ArgumentParser(description="Train Face Shape Classifier (PyTorch)")
    parser.add_argument("--data-dir", type=str, default="ml/dataset/face_shape", help="Path containing train/ and val/ folders")
    parser.add_argument("--model-arch", type=str, default="mobilenet_v3_small", choices=["mobilenet_v3_small", "resnet18", "efficientnet_b0"], help="Backbone architecture")
    parser.add_argument("--epochs", type=int, default=25, help="Number of training epochs")
    parser.add_argument("--batch-size", type=int, default=32, help="Mini-batch size")
    parser.add_argument("--lr", type=float, default=0.001, help="Initial learning rate")
    parser.add_argument("--imgsz", type=int, default=224, help="Input image dimension")
    parser.add_argument("--output", type=str, default="backend/app/models/face_shape_model.pt", help="Path to save best PyTorch weights")
    parser.add_argument("--export-onnx", action="store_true", default=True, help="Also export model to ONNX format")
    return parser.parse_args()

def build_data_loaders(data_dir: str, imgsz: int, batch_size: int):
    train_dir = os.path.join(data_dir, "train")
    val_dir = os.path.join(data_dir, "val")
    
    if not os.path.exists(train_dir):
        # Check if testing_set / training_set is used (common Kaggle naming)
        alt_train = os.path.join(data_dir, "training_set")
        alt_val = os.path.join(data_dir, "testing_set")
        if os.path.exists(alt_train):
            train_dir, val_dir = alt_train, alt_val

    if not os.path.exists(train_dir):
        raise FileNotFoundError(
            f"Training directory '{train_dir}' not found. Please refer to ml/dataset/face_shape_dataset_guide.md."
        )

    # Augmentation transforms to prevent memorizing lighting, skin tone or background
    data_transforms = {
        "train": transforms.Compose([
            transforms.Resize((imgsz + 32, imgsz + 32)),
            transforms.RandomResizedCrop(imgsz, scale=(0.85, 1.0)),
            transforms.RandomHorizontalFlip(p=0.5),
            transforms.RandomRotation(degrees=10),
            transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.1),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ]),
        "val": transforms.Compose([
            transforms.Resize((imgsz, imgsz)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ]),
    }

    image_datasets = {
        "train": datasets.ImageFolder(train_dir, data_transforms["train"]),
        "val": datasets.ImageFolder(val_dir, data_transforms["val"]) if os.path.exists(val_dir) else None,
    }

    loaders = {
        "train": DataLoader(image_datasets["train"], batch_size=batch_size, shuffle=True, num_workers=0),
        "val": DataLoader(image_datasets["val"], batch_size=batch_size, shuffle=False, num_workers=0) if image_datasets["val"] else None,
    }

    return loaders, image_datasets["train"].classes

def build_model(arch: str, num_classes: int) -> nn.Module:
    if arch == "mobilenet_v3_small":
        model = models.mobilenet_v3_small(weights=models.MobileNet_V3_Small_Weights.DEFAULT)
        in_features = model.classifier[3].in_features
        model.classifier[3] = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, num_classes)
        )
    elif arch == "resnet18":
        model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)
        in_features = model.fc.in_features
        model.fc = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, num_classes)
        )
    elif arch == "efficientnet_b0":
        model = models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.DEFAULT)
        in_features = model.classifier[1].in_features
        model.classifier[1] = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, num_classes)
        )
    else:
        raise ValueError(f"Unsupported architecture: {arch}")
    return model

def train_model(model, dataloaders, criterion, optimizer, scheduler, device, num_epochs=25):
    since = time.time()
    best_model_wts = copy.deepcopy(model.state_dict())
    best_acc = 0.0

    for epoch in range(num_epochs):
        print(f"\n--- Epoch {epoch + 1}/{num_epochs} ---")
        
        for phase in ["train", "val"]:
            if dataloaders[phase] is None:
                continue

            if phase == "train":
                model.train()
            else:
                model.eval()

            running_loss = 0.0
            running_corrects = 0
            total_samples = 0

            for inputs, labels in dataloaders[phase]:
                inputs = inputs.to(device)
                labels = labels.to(device)

                optimizer.zero_grad()

                with torch.set_grad_enabled(phase == "train"):
                    outputs = model(inputs)
                    _, preds = torch.max(outputs, 1)
                    loss = criterion(outputs, labels)

                    if phase == "train":
                        loss.backward()
                        optimizer.step()

                running_loss += loss.item() * inputs.size(0)
                running_corrects += torch.sum(preds == labels.data).item()
                total_samples += inputs.size(0)

            if phase == "train" and scheduler is not None:
                scheduler.step()

            epoch_loss = running_loss / total_samples
            epoch_acc = running_corrects / total_samples

            print(f"  [{phase.upper()}] Loss: {epoch_loss:.4f} | Accuracy: {epoch_acc:.2%}")

            # Save best weights
            if phase == "val" and epoch_acc > best_acc:
                best_acc = epoch_acc
                best_model_wts = copy.deepcopy(model.state_dict())
                print(f"  >>> New Best Validation Accuracy: {best_acc:.2%}")

    time_elapsed = time.time() - since
    print(f"\nTraining completed in {time_elapsed // 60:.0f}m {time_elapsed % 60:.0f}s")
    print(f"Best Validation Accuracy: {best_acc:.2%}")

    model.load_state_dict(best_model_wts)
    return model, best_acc

def main():
    args = parse_args()
    device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
    print(f"Training Face Shape Classifier on device: {device}")

    try:
        loaders, classes = build_data_loaders(args.data_dir, args.imgsz, args.batch_size)
    except FileNotFoundError as e:
        print(f"\nDataset Setup Required:\n{e}")
        print("\nPlease follow the instructions in ml/dataset/face_shape_dataset_guide.md to download the dataset.")
        sys.exit(1)

    print(f"Classes detected ({len(classes)}): {classes}")
    model = build_model(args.model_arch, len(classes))
    model = model.to(device)

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.epochs)

    trained_model, best_acc = train_model(
        model, loaders, criterion, optimizer, scheduler, device, num_epochs=args.epochs
    )

    # Save PyTorch state_dict
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    save_payload = {
        "model_arch": args.model_arch,
        "classes": classes,
        "state_dict": trained_model.state_dict(),
        "imgsz": args.imgsz,
        "accuracy": best_acc,
    }
    torch.save(save_payload, args.output)
    print(f"\nModel weights saved to: {args.output}")

    # Optional ONNX export
    if args.export_onnx:
        try:
            onnx_path = os.path.splitext(args.output)[0] + ".onnx"
            dummy_input = torch.randn(1, 3, args.imgsz, args.imgsz).to(device)
            trained_model.eval()
            torch.onnx.export(
                trained_model,
                dummy_input,
                onnx_path,
                input_names=["input"],
                output_names=["probabilities"],
                dynamic_axes={"input": {0: "batch_size"}, "probabilities": {0: "batch_size"}},
                opset_version=14,
            )
            print(f"Exported ONNX model to: {onnx_path}")
        except Exception as e:
            print(f"Notice: ONNX export skipped ({e}). PyTorch model is fully intact and ready to use.")

    print("\nNext step: Place 'face_shape_model.pt' into backend/app/models/ to serve deep learning predictions!")

if __name__ == "__main__":
    main()

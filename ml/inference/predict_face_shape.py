#!/usr/bin/env python3
"""
Single-Image Face Shape Predictor
Runs inference using the locally trained face_shape_model.pt
"""

import os
import sys
import argparse
from PIL import Image
import torch
import torch.nn as nn
from torchvision import transforms, models

def parse_args():
    parser = argparse.ArgumentParser(description="Predict Face Shape for a Single Image")
    parser.add_argument("--image", type=str, required=True, help="Path to input selfie or portrait image")
    parser.add_argument("--weights", type=str, default="backend/app/models/face_shape_model.pt", help="Path to face_shape_model.pt")
    return parser.parse_args()

def main():
    args = parse_args()

    if not os.path.exists(args.weights):
        print(f"Error: Model weights '{args.weights}' not found.")
        print("Please train your model first using 'python ml/training/train_face_shape.py'.")
        sys.exit(1)

    if not os.path.exists(args.image):
        print(f"Error: Image '{args.image}' not found.")
        sys.exit(1)

    device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
    checkpoint = torch.load(args.weights, map_location=device)

    classes = checkpoint.get("classes", ["Heart", "Oblong", "Oval", "Round", "Square"])
    arch = checkpoint.get("model_arch", "mobilenet_v3_small")
    imgsz = checkpoint.get("imgsz", 224)

    # Reconstruct architecture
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
        print(f"Unknown architecture: {arch}")
        sys.exit(1)

    model.load_state_dict(checkpoint["state_dict"])
    model = model.to(device)
    model.eval()

    # Preprocess image
    preprocess = transforms.Compose([
        transforms.Resize((imgsz, imgsz)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    image = Image.open(args.image).convert("RGB")
    w, h = image.size
    if w > h * 1.15:
        crop_dim = h
        left = (w - crop_dim) // 2
        image = image.crop((left, 0, left + crop_dim, h))

    tensor_input = preprocess(image).unsqueeze(0).to(device)

    with torch.no_grad():
        logits = model(tensor_input)
        probabilities = torch.softmax(logits, dim=1).squeeze(0).cpu().tolist()

    max_prob = max(probabilities)
    max_idx = probabilities.index(max_prob)
    predicted_class = classes[max_idx]

    print("\n==================================================")
    print(f"  Face Shape Prediction for: {os.path.basename(args.image)}")
    print("==================================================")
    print(f"  PREDICTED SHAPE : {predicted_class.upper()}")
    print(f"  CONFIDENCE      : {max_prob:.2%}")
    print("--------------------------------------------------")
    print("  Class Probability Distribution:")
    for cls_name, prob in zip(classes, probabilities):
        bar = "#" * int(prob * 30)
        print(f"    {cls_name:<8} : {prob:>6.2%}  {bar}")
    print("==================================================\n")

if __name__ == "__main__":
    main()

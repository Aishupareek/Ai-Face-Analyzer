# Google Colab GPU Training Guide for AI Face Analyzer

This guide details how to fine-tune the **YOLOv8 Skin Feature Detector** on Google Colab's free GPU instances (T4 / A100) for the 6 target cosmetic skin features:
1. **Acne**
2. **Pimples**
3. **Dark spots**
4. **Blackheads**
5. **Whiteheads**
6. **Acne scars**

---

## Step 1: Open Google Colab & Enable GPU
1. Go to [Google Colab](https://colab.research.google.com/).
2. Click **New Notebook** or **Upload Notebook** and select `ml/training/train_skin_detector_colab.ipynb`.
3. In Colab, select **Runtime** > **Change runtime type** > Choose **T4 GPU** > Click **Save**.

---

## Step 2: Install Ultralytics and Verify GPU
Run:
```python
!pip install -q ultralytics
import torch
print("CUDA Available:", torch.cuda.is_available())
if torch.cuda.is_available():
    print("Device Name:", torch.cuda.get_device_name(0))
```

---

## Step 3: Upload Your Dataset
Prepare your dataset on your local machine using `ml/dataset/prepare_dataset.py`, then compress `ml/dataset/processed/` into `processed.zip`:
```python
# Unzip uploaded dataset in Colab
!unzip -q processed.zip -d /content/dataset
!ls -la /content/dataset
```

Ensure `/content/dataset/data.yaml` has the 6 classes:
```yaml
path: /content/dataset
train: images/train
val: images/val
test: images/test

names:
  0: Acne
  1: Pimples
  2: Dark spots
  3: Blackheads
  4: Whiteheads
  5: Acne scars
```

---

## Step 4: Fine-Tune the YOLOv8 Model
```python
from ultralytics import YOLO

# Load base YOLOv8 nano model
model = YOLO('yolov8n.pt')

# Train on custom skin dataset
results = model.train(
    data='/content/dataset/data.yaml',
    epochs=50,
    imgsz=640,
    batch=16,
    patience=15,
    hsv_h=0.015,  # subtle hue variation for multi-tone complexions
    hsv_s=0.20,   # saturation variation
    hsv_v=0.20,   # lighting variation
    fliplr=0.50,  # horizontal flip
    project='/content/runs',
    name='skin_yolov8'
)
```

---

## Step 5: Evaluate on Held-out Test Split
```python
# Evaluate test split
metrics = model.val(data='/content/dataset/data.yaml', split='test')
print(f"Test Precision: {metrics.box.mp:.4f}")
print(f"Test Recall:    {metrics.box.mr:.4f}")
print(f"Test mAP50:     {metrics.box.map50:.4f}")
print(f"Test mAP50-95:  {metrics.box.map:.4f}")
```

---

## Step 6: Download Weights and Deploy to AI Face Analyzer
```python
import shutil
from google.colab import files

shutil.copy2('/content/runs/skin_yolov8/weights/best.pt', '/content/skin_yolo.pt')
files.download('/content/skin_yolo.pt')
```

Place the downloaded file into your project at:
```
backend/app/models/skin_yolo.pt
```

Then in the AI Face Analyzer app:
1. Open **Privacy & Settings** (`http://localhost:5173`).
2. Click **Hot-Reload Weights**.
3. The detector status changes instantly to **Model Ready (YOLO Active)**!

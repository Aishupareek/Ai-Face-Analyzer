# Model Card: Skin Feature Detection Model

## Model Details
- **Architecture**: Ultralytics YOLO (e.g., YOLO11n / YOLOv8n single-shot object detector).
- **Task**: 2D Bounding Box Object Detection for cutaneous surface features (e.g., `visible_spot`, `blemish`, `redness`).
- **Input Resolution**: $640 \times 640 \times 3$ RGB images.
- **Output**: Bounding boxes $[x_{min}, y_{min}, x_{max}, y_{max}]$, class identifier, and raw model confidence score $c \in [0.0, 1.0]$.
- **Framework**: PyTorch, Ultralytics, OpenCV, Pillow.

---

## Intended Use
- **Primary Domain**: Cosmetic awareness, skincare product literacy, and computer vision educational exploration.
- **Target Audience**: General consumers seeking to understand facial geometry and spot distribution patterns.

## Out-of-Scope & Prohibited Uses
- **Medical & Clinical Diagnosis**: Must NOT be used to diagnose acne vulgaris severity grades, melanoma, basal cell carcinoma, cystic nodules, or any pathological disease.
- **Automated Treatment Prescribing**: Must NOT be used to automate prescription medication dosage.

---

## Evaluation Metrics
- **Mean Average Precision (mAP@50)**: Area under Precision-Recall curve at IoU threshold $0.50$.
- **mAP@50-95**: Average mAP across IoU thresholds from $0.50$ to $0.95$ in increments of $0.05$.
- **Precision (P)**: $\frac{TP}{TP + FP}$ — proportion of detected spots that are genuine blemishes.
- **Recall (R)**: $\frac{TP}{TP + FN}$ — proportion of genuine blemishes identified by the model.

---

## Known Biases & Environmental Factors
1. **Skin Tone Variation (Fitzpatrick Scale Types I–VI)**:
   - Erythema (redness) exhibits high chromatic contrast against lighter skin tones (Fitzpatrick I–II), but appears as purplish or hyperpigmented macules on deeper complexions (Fitzpatrick V–VI).
   - Models trained predominantly on light-skin datasets experience reduced sensitivity or misclassification on deeper complexions.
2. **False Positives**:
   - Ephelides (freckles), lentigines (sun spots), prominent hair follicles, and high-specular flash glare.
3. **False Negatives**:
   - Sub-surface congestion, faint non-inflammatory microcomedones, and features softened by camera beautification filters or poor focus.

---

## Subject Leakage Prevention Protocol
When fine-tuning on custom data:
- Partition images strictly by **Subject / Patient Identity** using `ml/dataset/prepare_dataset.py`.
- Never place different photos of the same subject into both the training and test sets.

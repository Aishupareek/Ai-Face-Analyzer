# AI Face Analyzer: Project Overview & Executive Summary

**Degree Program:** Bachelor of Computer Applications (BCA) — Semester V  
**Institution:** School of Engineering and Technology, Mody University of Science and Technology  
**Academic Year:** 2026–2027  
**Project Title:** AI Face Analyzer  

---

## 1. Executive Summary

The **AI Face Analyzer** is an explainable, privacy-first computer vision desktop web application engineered to evaluate human facial morphology and visible skin surface characteristics. The system bridges the gap between state-of-the-art deep learning object detection and accessible consumer skincare analysis, operating strictly as an educational and informational tool with non-diagnostic boundaries.

### Core Problems Solved
1. **Biometric Privacy Exposure**: Traditional digital beauty apps upload user portraits to centralized corporate cloud servers. AI Face Analyzer processes all 3D facial landmark geometry locally in the browser and processes backend skin inference strictly in-memory without persistent server-side image logging.
2. **Object Detection Scale Mismatch**: Standard YOLO models evaluate full-face portraits as a single macro image, causing extreme scale distortion where individual 20-pixel blemishes produce 400-pixel bounding boxes. AI Face Analyzer implements **tile-based (patch-based) inference**, breaking large portraits into overlapping $320 \times 320$ px patches evaluated at native $640 \times 640$ px model resolution, reducing average bounding box area by $83\%$.
3. **Anatomical False Positives**: General object detection models lack anatomical context and frequently hallucinate blemishes on eyebrows, lips, eyes, or clothing. The system implements a downstream **Jordan Curve Theorem (ray-casting point-in-polygon) validator** that eliminates non-skin detections.
4. **Black-Box Face Shape Classifiers**: Traditional classifiers output arbitrary labels without explainability. AI Face Analyzer calculates physical anthropometric ratios (length-to-width, jaw-to-cheekbone, forehead-to-jaw) with transparent geometric thresholds.

---

## 2. High-Level Architectural Paradigm

The system adopts a **hybrid client-server architecture**:

```
+--------------------------------------------------------------------------+
|                     CLIENT TIER (React 19 + TypeScript + Vite)           |
|                                                                          |
|   +-----------------------+     +-----------------------------------+    |
|   | Image Ingestion &     |     | MediaPipe 478-Point FaceLandmarker|    |
|   | Photographic Quality  | --> | WebAssembly Pipeline              |    |
|   +-----------------------+     +-----------------------------------+    |
|                                                    │                     |
|                                                    ▼                     |
|                                 +-----------------------------------+    |
|                                 | Anthropometric Ratio Calculations |    |
|                                 | Heuristic Face Shape Classifier   |    |
|                                 +-----------------------------------+    |
|                                                    │                     |
|           ┌────────────────────────────────────────┴─────────┐           |
|           │ (Candidate Bounding Boxes from Backend)          │           |
|           ▼                                                  ▼           |
|   +------------------------------------+    +------------------------+   |
|   | Downstream faceSkinValidator       |    | Browser LocalStorage   |   |
|   | Ray-Casting Point-in-Polygon Check |    | Scan History Records   |   |
|   | Eyebrow, Eye & Lip Exclusion Mask  |    +------------------------+   |
|   +------------------------------------+                                 |
|                   │                                                      |
|                   ▼                                                      |
|   +------------------------------------+                                 |
|   | Interactive Canvas Rendering       |                                 |
|   | Pinpoint Rings, Callouts & Key     |                                 |
|   +------------------------------------+                                 |
+--------------------------------------------------------------------------+
                                    ▲
                   HTTP REST API    │  JSON Detections Payload
             (Multipart/Form-Data)  │  (Bounding Boxes, Scores, Classes)
                                    ▼
+--------------------------------------------------------------------------+
|                 BACKEND CV ENGINE (FastAPI + PyTorch + YOLOv8)           |
|                                                                          |
|   +------------------------------------+                                 |
|   | In-Memory Image Byte Validation    |                                 |
|   | EXIF Affine Orientation Correction |                                 |
|   +------------------------------------+                                 |
|                   │                                                      |
|                   ▼                                                      |
|   +------------------------------------+                                 |
|   | Tiled Inference Generator          |                                 |
|   | Overlapping 320x320 Patches        |                                 |
|   +------------------------------------+                                 |
|                   │                                                      |
|                   ▼                                                      |
|   +------------------------------------+                                 |
|   | Ultralytics YOLOv8 Inference       |                                 |
|   | (skin_yolo.pt at imgsz=640)        |                                 |
|   +------------------------------------+                                 |
|                   │                                                      |
|                   ▼                                                      |
|   +------------------------------------+                                 |
|   | Coordinate Re-projection to Canvas |                                 |
|   | Class-Aware Non-Maximum Suppression|                                 |
|   +------------------------------------+                                 |
+--------------------------------------------------------------------------+
```

---

## 3. Technology Stack & Component Matrix

| Tier | Technology / Library | Version | Role in Project |
| :--- | :--- | :---: | :--- |
| **Frontend Framework** | React | `^19.3.1` | User interface structure and state management |
| **Type Safety** | TypeScript | `~7.0.2` | Static typing and interface contracts |
| **Bundler & Dev Server**| Vite | `^8.3.5` | Fast ESM build pipeline and hot module replacement |
| **CSS Styling** | Tailwind CSS | `^4.3.3` | Utility-first responsive design system |
| **Edge Vision** | MediaPipe Tasks Vision | `^1.2.0` | 478-point 3D facial landmark mesh via WebAssembly |
| **Client Charting** | Recharts | `^3.10.1` | Visual distribution graphs for facial zones |
| **Backend Framework** | FastAPI | `>=0.115.0` | Asynchronous REST API microservice |
| **ASGI Server** | Uvicorn | `>=0.30.0` | High-performance asynchronous Python web server |
| **Deep Learning** | PyTorch | `>=2.2.0` | Core tensor execution engine for deep learning |
| **Object Detection** | Ultralytics YOLOv8 | `>=8.2.0` | Real-time skin feature bounding box prediction |
| **Image Processing** | Pillow (PIL) | `>=10.4.0` | In-memory image buffer decoding and EXIF handling |
| **Computer Vision** | OpenCV | `>=4.10.0` | Color conversions, contours, and bounding geometries |

---

## 4. Key Engineering Innovations

### A. Tiled (Patch-Based) Inference Pipeline
- **The Challenge**: Standard YOLOv8 trained at $640 \times 640$ pixels evaluates high-resolution portraits ($>1024 \times 1024$) by resizing the whole image down, making micro-lesions ($<20$ px) disappear or causing the model to output huge bounding boxes covering $40\%$ of the face.
- **The Solution**: An integrated tile generator splits portraits $>600 \times 600$ into $320 \times 320$ patches with $25\%$ overlap (stride: $240$ px). Each patch is evaluated at `imgsz=640`. Local coordinates are mapped back to the global portrait canvas and deduplicated using **Class-Aware NMS** ($IoU=0.45$).
- **Benchmark Result**: Average bounding box size decreased from **$22.43\%$ down to $3.87\%$** of the image (an $83\%$ reduction), and localized blemish detections ($<2.5\%$ area) increased from **0 to 44**.

### B. Downstream Ray-Casting Anatomical Validation
- Evaluates candidate detections using the **Jordan Curve Theorem**:
  - Validates that the blemish center point lies within the dynamically expanded facial skin boundary (accounting for the upper forehead and hairline).
  - Automatically discards false positives overlapping the eyes, lips, and eyebrow hair margins.
  - Applies a physical lesion plausibility constraint: boxes exceeding $35\%$ of facial span are discarded as noise.

### C. Explainable Biometric Face Shape Classification
- Rather than an opaque black-box neural classifier, the system calculates biometric distance ratios:
  - **Length-to-Width Ratio ($R_{lw}$)**: $\text{Length} / \text{Cheekbone Width}$
  - **Jaw-to-Cheek Ratio ($R_{jc}$)**: $\text{Jaw Width} / \text{Cheekbone Width}$
  - **Forehead-to-Jaw Ratio ($R_{fj}$)**: $\text{Forehead Width} / \text{Jaw Width}$
- A deterministic decision tree maps these ratios to standard shapes (*Oval, Round, Square, Heart, Oblong*) accompanied by explicit numerical thresholds.

---

## 5. Viva-Voce Examination Q&A Guide (BCA Project Defense)

### Q1: What is the main objective of your minor project?
**Answer:** The objective of AI Face Analyzer is to provide a privacy-preserving, explainable computer vision application that detects visible facial skin characteristics (acne, dark spots, blackheads, whiteheads) and analyzes facial geometry (face shape and anthropometric ratios) directly in the browser and local environment without sending biometric photos to external cloud servers.

### Q2: Why did you split the processing between React and FastAPI instead of doing everything in Python?
**Answer:** Running MediaPipe 478-point landmark extraction directly in the browser via WebAssembly ensures that facial landmark tracking and geometric calculations happen in real time on the user's device with zero network latency. The local FastAPI backend is reserved exclusively for running the heavy YOLOv8 deep learning model in Python, which requires PyTorch.

### Q3: How do you protect user privacy?
**Answer:** First, facial landmarking is performed entirely inside the client's browser. Second, when images are sent to the FastAPI backend, they are decoded and processed in volatile RAM memory; they are never saved, logged, or cached to the server's hard disk. Third, all user history is stored in the browser's client-side LocalStorage.

### Q4: What is the "scale mismatch" problem in skin detection, and how did you solve it?
**Answer:** A typical facial portrait has dimensions of $1000 \times 1000$ pixels or higher, while an individual pimple or blackhead is only 15 to 30 pixels wide. When feeding the entire portrait into YOLO, the model downsamples the image to $640 \times 640$, causing tiny blemishes to blur or producing oversized bounding boxes covering $30\text{--}40\%$ of the face. We solved this by implementing **tiled (patch-based) inference**, cutting images into $320 \times 320$ patches, running YOLO on each patch at native resolution, and remapping the coordinates back to the full image with class-aware NMS.

### Q5: How does your system ensure that detections do not appear on hair, eyes, or lips?
**Answer:** In `faceSkinValidator.ts`, we implement the **Jordan Curve Theorem (ray-casting point-in-polygon algorithm)**. We extract polygon contours for the face skin boundary, left/right eyes, left/right eyebrows, and lips from the MediaPipe landmarks. If a detection's center falls inside the eye, eyebrow, or lip polygons, or outside the face skin contour, it is automatically rejected.

### Q6: What are the primary limitations of your current model?
**Answer:** The current YOLOv8 weights were trained for 16 epochs on a small 10-image pilot dataset with high classification loss ($23.05$). Because small spots in that pilot data were labeled as blackheads while large clusters were labeled as acne, the model learned a scale bias rather than a color bias, occasionally classifying small red forehead papules as blackheads. This can be resolved by fine-tuning the model on our prepared 5-class cleaned dataset of 1,674 clinical images.

### Q7: Can this project be used for medical diagnosis in hospitals?
**Answer:** No. We have explicitly designed this as an educational, cosmetic, and informational assessment tool. It does not provide medical pathology diagnosis. Any user with chronic or severe skin conditions is advised by the application to consult a licensed dermatologist.

# SkinSense — AI Face Analyzer
### Facial Geometry, Anthropometric Proportions & Skin Insights Platform

An AI-powered computer vision platform engineered to analyze 478-point facial geometry, anthropometric face-shape proportions, and visible skin features with a privacy-first, on-device architecture.

---

## 1. Product Vision & Architecture

* **On-Device Biometric Topology:** 478-point 3D facial landmark mesh and face orientation verification (pitch, roll, and yaw validation) execute client-side inside the user's browser via WebAssembly (`@mediapipe/tasks-vision`).
* **Dual-Engine Face Shape Classification:**
  * **Geometric Engine:** Deterministic anthropometric ratios (Facial Index, Jawline-to-Cheekbone, Forehead-to-Jawline).
  * **Deep Learning Engine:** Custom neural network (`face_shape_model.pt`) evaluating facial contour structure.
* **Computer Vision Visible Skin Feature Detection:**
  * Powered by custom-trained YOLOv8 (`skin_yolo.pt`) on the FastAPI backend.
  * Detects 6 visual skin feature classes: **Acne**, **Pimples**, **Dark spots**, **Blackheads**, **Whiteheads**, and **Acne scars**.
  * **Patch-Based Tiled Inference ($320 \times 320\text{ px}$):** Decomposes facial skin regions to detect fine micro-lesions and reprojects coordinates back to global facial space using class-aware Non-Maximum Suppression (NMS).
  * **Spatial Anatomical Guardrails:** Ray-casting polygon intersection (Jordan Curve Theorem) ensures bounding boxes reside strictly within facial skin boundaries while excluding eyes, lips, and eyebrows.
* **Privacy by Design:** Facial photographs are processed strictly in-memory and are never stored on server disk or database tables. Scan history and tracking data remain on the client browser with one-click local storage deletion.
* **Educational & Cosmetic Awareness:** Features evidence-based ingredient guides (Salicylic Acid, Niacinamide, Retinoids, etc.) and routines. Clearly distinguished as cosmetic awareness, not medical diagnosis.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts |
| **In-Browser Vision** | MediaPipe Tasks Vision (`FaceLandmarker` 478 3D points, local bundle) |
| **Backend API** | Python 3.10+, FastAPI, Uvicorn, Pydantic v2, Pillow, OpenCV |
| **Deep Learning & Vision** | Ultralytics YOLOv8, PyTorch, TorchVision |
| **Testing** | Vitest (70 frontend tests), Pytest (FastAPI endpoints & image processing) |

---

## 3. Project Directory Structure

```text
ai-face-analyzer/
├── frontend/                         # React 19 + TypeScript + Vite Web Application
│   ├── public/
│   │   └── models/
│   │       └── face_landmarker.task  # Local MediaPipe 478-point vision task bundle
│   ├── src/
│   │   ├── components/common/        # Button, Card, Badge, Navbar, Footer, Disclaimer
│   │   ├── features/
│   │   │   ├── face-analysis/        # 478-pt Mesh overlay, FaceShapeCard, RegionSelector
│   │   │   ├── skin-analysis/        # SkinDetectionsCard, faceSkinValidator, facialZoneMapper
│   │   │   └── progress/             # HistoryTable, ComparisonView, ProgressCharts
│   │   ├── hooks/                    # useCamera, useFaceLandmarker
│   │   ├── pages/                    # Landing, Workspace, Results, Progress, Education, Privacy
│   │   ├── services/                 # api, storage, reportGenerator
│   │   └── types/                    # analysis, history
│   └── package.json
├── backend/                          # FastAPI REST API & Machine Learning Services
│   ├── app/
│   │   ├── api/v1/endpoints/         # health, model status, skin analyze, face shape, config
│   │   ├── core/                     # Application settings & CORS configuration
│   │   ├── models/                   # Pre-trained production model weights
│   │   │   ├── face_shape_model.pt   # Deep learning face shape classifier
│   │   │   ├── skin_yolo.pt          # Custom YOLOv8 skin feature detector
│   │   │   └── .gitkeep
│   │   ├── schemas/                  # Pydantic request & response models
│   │   └── services/                 # detector_service, face_shape_service, image_service
│   ├── tests/                        # Pytest API & image processing test suite
│   └── requirements.txt
├── ml/                               # Machine Learning Training, Evaluation & Notebooks
│   ├── training/                     # train.py, train_colab.ipynb, train_face_shape.py
│   ├── evaluation/                   # evaluate.py, evaluate_face_shape.py
│   └── inference/                    # predict.py, predict_face_shape.py
├── docs/                             # Architecture, model card, and privacy documentation
├── .env.example                      # Configuration template
├── .gitignore                        # Git exclusion rules
├── README.md                         # Project documentation
├── start_project.bat                 # Windows one-click batch launcher
└── start_project.ps1                 # Windows PowerShell startup script
```

---

## 4. Getting Started

### Prerequisites
* **Node.js**: v18 or later
* **Python**: v3.10 to v3.13
* **Git**

### Installation

1. **Clone the repository:**
   ```bash
   git clone <YOUR_REPOSITORY_URL>
   cd ai-face-analyzer
   ```

2. **Set up the Backend:**
   ```bash
   # Create a virtual environment
   python -m venv .venv

   # Activate virtual environment
   # Windows PowerShell:
   .\.venv\Scripts\Activate.ps1
   # macOS / Linux:
   source .venv/bin/activate

   # Install dependencies
   pip install -r backend/requirements.txt
   ```

3. **Set up the Frontend:**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

---

## 5. Running the Application

### Option A: Manual Two-Terminal Execution (Recommended)

#### Terminal 1 — Start the FastAPI Backend
```powershell
# In project root:
$env:ENABLE_TILED_INFERENCE = "true"
& ".\.venv\Scripts\python.exe" -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```
* **Backend API:** `http://127.0.0.1:8000`
* **Swagger API Documentation:** `http://127.0.0.1:8000/docs`
* **Health Check:** `http://127.0.0.1:8000/api/v1/health`

#### Terminal 2 — Start the React Frontend
```powershell
cd frontend
npm run dev
```
* **Frontend Web Application:** `http://localhost:5173`

---

## 6. Pre-Trained Machine Learning Models

The repository includes pre-trained production model files under `backend/app/models/`:

| Model File | Architecture | Purpose | Size |
|---|---|---|---|
| `skin_yolo.pt` | YOLOv8n ($640\text{px}$) | Detects visible acne, pimples, dark spots, blackheads, whiteheads, acne scars | ~6.5 MB |
| `face_shape_model.pt` | MobileNetV3 CNN | Classifies Oval, Round, Square, Heart, and Oblong morphologies | ~6.2 MB |
| `face_landmarker.task` | MediaPipe Vision Bundle | Real-time in-browser 478-point 3D landmark mesh | ~3.7 MB |

---

## 7. Automated Testing

### Frontend Test Suite (70 tests)
```bash
cd frontend
npm test
```
* Tests anthropometric face shape calculations, orientation angle thresholds, photo framing quality, local history encryption/storage, and spatial skin validation algorithms.

### Frontend Production Build
```bash
cd frontend
npm run build
```

### Backend Test Suite
```bash
cd backend
..\.venv\Scripts\pytest tests/test_image_service.py
```

---

## 8. Privacy & Ethical AI Principles

1. **In-Memory Biometric Processing:** All images sent for backend YOLO analysis are processed purely in RAM and never written to disk or logged.
2. **Local Client Storage:** Scan history is stored inside browser `localStorage`. No user images or biometric vectors leave the user's control.
3. **Scientific Honesty:** The system never synthesizes fake detections. If backend weights are offline or unconfigured, the interface clearly indicates model status.

---

## 9. Non-Medical Disclaimer

**SkinSense (AI Face Analyzer)** is an educational and cosmetic-awareness platform engineered solely for personal grooming, facial geometry understanding, and skincare routine education. **It is not a medical diagnostic device.** It does not diagnose dermatological pathology, prescribe pharmaceutical treatments, or replace formal consultation with a licensed dermatologist or medical practitioner.

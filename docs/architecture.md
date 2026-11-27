# AI Face Analyzer — System Architecture Documentation

## 1. Architectural Overview

**AI Face Analyzer** uses a privacy-first, hybrid architecture that splits computational responsibilities between the client's browser and an optional Python backend:

1. **Client-Side Computer Vision (Browser)**:
   - MediaPipe Tasks Vision Face Landmarker (478 topological 3D landmark points) runs directly in WebAssembly/WebGL on the user's device.
   - Geometric measurements (face length, forehead width, cheekbone width, jaw width) and anthropometric ratios are computed locally.
   - Face-shape estimation (Oval, Round, Square, Heart, Oblong, Inconclusive) and interactive region mapping execute with zero server latency.
   - Progress history and user preferences reside entirely within browser `localStorage`.

2. **Backend AI Inference (FastAPI + YOLO)**:
   - Python 3 FastAPI microservice handles optional, in-memory object detection for visible skin features (such as acne-like spots).
   - If trained YOLO weights (`skin_yolo.pt`) are present, inference runs on CPU or GPU/CUDA.
   - If weights are absent, the backend reports an explicit, honest `MODEL_NOT_CONFIGURED` status code (HTTP 503) and never fabricates synthetic predictions.
   - Images sent for inference are processed in volatile memory (RAM) and deleted immediately after inference without disk logging.

---

## 2. System Data Flow Diagram

```mermaid
flowchart TD
    User([User Portrait]) --> InputSelect{Input Mode}
    InputSelect -->|File Upload| ImgFile[Image File]
    InputSelect -->|Webcam Capture| CameraStream[HTML5 Canvas Snapshot]
    
    ImgFile --> MediaPipe[MediaPipe Face Landmarker 478 Landmarks]
    CameraStream --> MediaPipe
    
    MediaPipe --> MeshOverlay[Canvas Mesh & Region Overlay]
    MediaPipe --> GeometricEngine[Geometric Anthropometric Engine]
    
    subgraph ClientBrowser ["Browser Sandbox"]
        MeshOverlay
        GeometricEngine --> FaceShapeEst["Face Shape (Oval / Round / Square / Heart / Oblong)"]
        FaceShapeEst --> LocalHistory[(Browser LocalStorage)]
    end
    
    UserConsent{Backend Consent?}
    ImgFile --> UserConsent
    CameraStream --> UserConsent
    
    subgraph PythonBackend ["Python FastAPI Backend"]
        UserConsent -->|User Consents| APISkin["POST /api/v1/skin/analyze"]
        APISkin --> ImgService[Image Processing & Quality Audit]
        ImgService --> WeightsCheck{Weights Present?}
        WeightsCheck -->|No| UnconfStatus["HTTP 503 Unconfigured Status (No fake data)"]
        WeightsCheck -->|Yes| YOLOInf["Ultralytics YOLO Inference (CPU/CUDA)"]
        YOLOInf --> DetBoxes["Bounding Boxes & Model Scores"]
    end
    
    UnconfStatus --> ResultsDashboard[Results Dashboard]
    DetBoxes --> ResultsDashboard
    FaceShapeEst --> ResultsDashboard
    ResultsDashboard --> PDFExport[Downloadable PDF / JSON Report]
```

---

## 3. Facial Landmark Topology & Geometry Module

The geometric classifier in `frontend/src/features/face-analysis/faceShapeClassifier.ts` extracts proportional metrics using canonical MediaPipe landmark indices:
- **Face Length**: Landmark 10 (Tricho-glabella) to Landmark 152 (Menton/Chin).
- **Cheekbone Width**: Landmark 234 to Landmark 454 (Zygomatic arches).
- **Forehead Width**: Landmark 103 to Landmark 332 (Temples).
- **Jaw Width**: Landmark 132 to Landmark 361 (Gonion / mandibular angles).

### Classification Rules:
- **Oblong**: Length-to-Width ratio $\ge 1.45$ with balanced forehead and jaw width.
- **Round**: Length-to-Width ratio $\le 1.22$ and soft jaw-to-cheek ratio $< 0.85$.
- **Square**: Length-to-Width ratio $\le 1.28$ and wide, angular jaw-to-cheek ratio $\ge 0.85$.
- **Heart**: Forehead-to-Jaw ratio $\ge 1.20$ tapering to a narrower chin (jaw-to-cheek $\le 0.82$).
- **Oval**: Length-to-Width between $1.23$ and $1.44$ with forehead slightly wider than jaw.
- **Inconclusive**: When horizontal yaw $> \pm 18^\circ$, vertical pitch $> \pm 20^\circ$, or proportions exhibit hybrid ambiguity.

---

## 4. API Specification

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health status and timestamp |
| `GET` | `/api/v1/model/status` | Current YOLO model status, device, and active classes |
| `POST` | `/api/v1/model/reload` | Hot-reloads weights from `backend/app/models/skin_yolo.pt` |
| `POST` | `/api/v1/skin/analyze` | In-memory YOLO inference for visible skin features |
| `GET` | `/api/v1/config` | Client limits (max file size, supported image MIME types) |

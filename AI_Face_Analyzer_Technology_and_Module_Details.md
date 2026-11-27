# AI Face Analyzer: Technology & Module Technical Specifications

**Academic Reference Document:** BCA V Semester Minor Project  
**Institution:** School of Engineering and Technology, Mody University of Science and Technology  
**Project Title:** AI Face Analyzer  

---

## 1. Complete Technology Stack & Version Standards

| Technology / Tool | Exact Deployed Version | Architectural Tier | Technical Purpose & Standard Justification |
| :--- | :---: | :---: | :--- |
| **Python** | `3.13.3` (64-bit) | Backend Core | Core programming language powering the FastAPI microservice and PyTorch. |
| **Node.js** | `v24.20.0` (LTS) | Frontend Runtime | High-speed JavaScript runtime executing package installations and Vite build processes. |
| **React** | `^19.3.1` | Client UI Engine | Component-based presentation layer utilizing Concurrent React features. |
| **TypeScript** | `~7.0.2` | Client Contract | Strongly typed superset of JavaScript enforcing compile-time interface contracts. |
| **Vite** | `^8.3.5` | Bundler & Server | Native ES-module web application bundler offering sub-second Hot Module Replacement. |
| **Tailwind CSS** | `^4.3.3` | Styling Engine | Utility-first CSS framework integrated via `@tailwindcss/vite` for responsive styling. |
| **MediaPipe Vision** | `^1.2.0` | Client Computer Vision| `@mediapipe/tasks-vision` compiling the 478-point 3D FaceLandmarker into WebAssembly. |
| **FastAPI** | `>=0.115.0` | Server Framework | Asynchronous, OpenAPI-compliant Python web framework utilizing Starlette and Pydantic. |
| **Uvicorn** | `>=0.30.0` | ASGI Server | Asynchronous Server Gateway Interface web server running the FastAPI application. |
| **Pydantic** | `>=2.8.0` | Data Serialization | Type validation and JSON schema enforcement for REST API request/response payloads. |
| **PyTorch** | `>=2.2.0` | Deep Learning Tensor | Core machine learning tensor library executing deep neural network forward passes. |
| **Ultralytics YOLOv8** | `>=8.2.0` | Object Detection | Anchor-free object detection framework executing `backend/app/models/skin_yolo.pt`. |
| **Pillow (PIL)** | `>=10.4.0` | Image Processing | In-memory binary image buffer decoding, RGB conversion, and EXIF orientation normalization. |
| **OpenCV** | `>=4.10.0` | Geometry & Contours | Spatial contour extraction, bounding-box calculation, and polygon manipulation. |
| **Lucide React** | `^1.63.0` | Iconography | Tree-shakeable SVG icon components. |
| **Recharts** | `^3.10.1` | Analytics Charting | Declarative SVG charting library for rendering facial zone distribution data. |
| **pytest** | `>=8.3.0` | Backend Testing | Comprehensive unit and integration test runner for backend services. |
| **Vitest** | `^5.0.5` | Frontend Testing | Vite-native unit test runner verifying frontend math, heuristics, and components. |

---

## 2. MediaPipe 478-Point Facial Landmark Index Dictionary

The MediaPipe FaceLandmarker model extracts 478 3D landmarks ($x, y, z$) normalized to the image coordinate space $[0.0, 1.0]$. The AI Face Analyzer relies on specific landmark indices defined in `frontend/src/features/face-analysis/landmarks.ts`:

### Critical Anatomical Reference Landmarks

| Landmark Index | Anatomical Feature Name | Mathematical & Geometric Purpose |
| :---: | :--- | :--- |
| **10** | Forehead Apex (Trichion Approximation) | Top boundary of the central forehead; upper anchor for Face Length. |
| **152** | Menton (Lowest Chin Point) | Bottom-most point of the chin; lower anchor for Face Length. |
| **234** | Right Zygomatic Arch (Lateral Cheekbone) | Maximum lateral projection of the right cheek; right anchor for Cheek Width. |
| **454** | Left Zygomatic Arch (Lateral Cheekbone) | Maximum lateral projection of the left cheek; left anchor for Cheek Width. |
| **132** | Right Gonion (Jawline Angle) | Lateral angle of the right mandible; right anchor for Jaw Width. |
| **361** | Left Gonion (Jawline Angle) | Lateral angle of the left mandible; left anchor for Jaw Width. |
| **103** | Right Temple Margin | Lateral forehead width anchor on right side. |
| **332** | Left Temple Margin | Lateral forehead width anchor on left side. |
| **168** | Glabella / Sellion (Bridge of Nose) | Reference point separating the Forehead zone from the Mid-Face / T-Zone. |
| **1** | Pronasale (Tip of the Nose) | Central landmark for nose feature localization and pose pitch estimation. |
| **2** | Subnasale (Base of the Nose) | Lower boundary of the Nose zone and upper boundary of the Upper Lip. |
| **61** | Right Cheilion (Oral Commissure) | Right corner of the mouth; used to define Lower Cheek vs Chin margins. |
| **291** | Left Cheilion (Oral Commissure) | Left corner of the mouth; used to define Lower Cheek vs Chin margins. |
| **133** | Left Eye Inner Canthus (Endocanthion) | Medial corner of the left eye; defines lateral boundary of the nose bridge. |
| **362** | Right Eye Inner Canthus (Endocanthion) | Medial corner of the right eye; defines lateral boundary of the nose bridge. |

### Polygon Index Arrays for Anatomical Filtering

```typescript
// 36 Perimeter indices forming the outer facial oval contour
export const OVAL_CONTOUR_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58,  132, 93,  234, 127, 162, 21,  54,  103, 67,  109
];

// Left Eye perimeter polygon indices (Exclusion Mask)
export const LEFT_EYE_INDICES = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];

// Right Eye perimeter polygon indices (Exclusion Mask)
export const RIGHT_EYE_INDICES = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];

// Left Eyebrow perimeter polygon indices (Exclusion Mask)
export const LEFT_EYEBROW_INDICES = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];

// Right Eyebrow perimeter polygon indices (Exclusion Mask)
export const RIGHT_EYEBROW_INDICES = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];

// Lips outer perimeter polygon indices (Exclusion Mask)
export const LIPS_OUTER_INDICES = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
```

---

## 3. Mathematical & Algorithmic Formulations

### 3.1 Anthropometric Euclidean Distance & Ratios

Given two MediaPipe 3D normalized landmark points $P_a = (x_a, y_a, z_a)$ and $P_b = (x_b, y_b, z_b)$, the 2D Euclidean distance on the normalized image canvas is computed as:
$$D(P_a, P_b) = \sqrt{(x_b - x_a)^2 + (y_b - y_a)^2}$$

The heuristic face shape classifier extracts three invariant ratios:

1. **Length-to-Width Ratio ($R_{lw}$)**:
   $$R_{lw} = \frac{D(P_{10}, P_{152})}{D(P_{234}, P_{454})}$$
2. **Jaw-to-Cheekbone Ratio ($R_{jc}$)**:
   $$R_{jc} = \frac{D(P_{132}, P_{361})}{D(P_{234}, P_{454})}$$
3. **Forehead-to-Jaw Ratio ($R_{fj}$)**:
   $$R_{fj} = \frac{D(P_{103}, P_{332})}{D(P_{132}, P_{361})}$$

#### Head Pose Yaw and Pitch Filtering
To prevent perspective distortion from skewing ratios, horizontal yaw ($\theta_{\text{yaw}}$) and vertical pitch ($\theta_{\text{pitch}}$) are estimated:
$$\theta_{\text{yaw}} = \arctan\left(\frac{z_{\text{cheek\_left}} - z_{\text{cheek\_right}}}{|x_{\text{cheek\_left}} - x_{\text{cheek\_right}}|}\right) \times \frac{180}{\pi}$$
If $|\theta_{\text{yaw}}| > 15^\circ$ or $|\theta_{\text{pitch}}| > 15^\circ$, the classification is marked as **Inconclusive** due to head tilt.

---

### 3.2 Jordan Curve Theorem (Ray-Casting Algorithm)

To determine whether an arbitrary candidate blemish center point $P = (x_p, y_p)$ resides inside a closed anatomical polygon $V = [v_0, v_1, \dots, v_{n-1}]$, the ray-casting algorithm casts a horizontal semi-infinite ray along the positive $x$-axis from $P$ to $+\infty$.

For every polygon edge $(v_i, v_j)$ where $j = (i + 1) \pmod n$:
An intersection occurs if and only if:
$$(y_i > y_p \ne y_j > y_p) \land \left(x_p < \frac{(x_j - x_i)(y_p - y_i)}{y_j - y_i} + x_i\right)$$

$$\text{Containment State} = \begin{cases} \text{Inside Polygon}, & \text{if } \sum \text{Intersections} \equiv 1 \pmod 2 \\ \text{Outside Polygon}, & \text{if } \sum \text{Intersections} \equiv 0 \pmod 2 \end{cases}$$

---

### 3.3 Tiled (Patch-Based) Inference Mathematics

For an input image with width $W$ and height $H$, with tile dimension $S = 320$ px and overlap fraction $\alpha = 0.25$:

1. **Stride ($s$)**:
   $$s = \max\left(1, \operatorname{round}(S \times (1.0 - \alpha))\right) = \operatorname{round}(320 \times 0.75) = 240 \text{ px}$$

2. **Tile Generation Range**:
   Horizontal tile start coordinates $X_{\text{starts}}$ are generated as:
   $$X_{\text{starts}} = \{0, s, 2s, \dots\} \cup \{\max(0, W - S)\}$$
   Vertical tile start coordinates $Y_{\text{starts}}$ are generated as:
   $$Y_{\text{starts}} = \{0, s, 2s, \dots\} \cup \{\max(0, H - S)\}$$

   Every tile $T_{k}$ is defined by coordinates $[x_{1k}, y_{1k}, x_{2k}, y_{2k}]$:
   $$x_{1k} \in X_{\text{starts}}, \quad x_{2k} = \min(W, x_{1k} + S)$$
   $$y_{1k} \in Y_{\text{starts}}, \quad y_{2k} = \min(H, y_{1k} + S)$$

3. **Global Coordinate Re-projection**:
   When YOLO detects a local box $[x_{1}^{\text{local}}, y_{1}^{\text{local}}, x_{2}^{\text{local}}, y_{2}^{\text{local}}]$ inside tile $T_k$:
   $$x_{1}^{\text{global}} = \min(W, \max(0, x_{1k} + x_{1}^{\text{local}}))$$
   $$y_{1}^{\text{global}} = \min(H, \max(0, y_{1k} + y_{1}^{\text{local}}))$$
   $$x_{2}^{\text{global}} = \min(W, \max(0, x_{1k} + x_{2}^{\text{local}}))$$
   $$y_{2}^{\text{global}} = \min(H, \max(0, y_{1k} + y_{2}^{\text{local}}))$$

4. **Class-Aware Non-Maximum Suppression (NMS)**:
   Overlapping global boxes for the same predicted class $c$ are merged if their Intersection over Union ($IoU$) exceeds the threshold $\tau_{\text{iou}} = 0.45$:
   $$IoU(B_1, B_2) = \frac{\operatorname{Area}(B_1 \cap B_2)}{\operatorname{Area}(B_1 \cup B_2)} = \frac{\operatorname{Area}(B_1 \cap B_2)}{\operatorname{Area}(B_1) + \operatorname{Area}(B_2) - \operatorname{Area}(B_1 \cap B_2)}$$

---

## 4. REST API Endpoint Contracts

### `POST /api/v1/skin/analyze`
Analyzes uploaded facial photograph and returns detected skin features.

- **Request Type:** `multipart/form-data`
- **Request Parameters:**
  - `image`: Binary file (JPEG, PNG, WebP; max 10 MB)
  - `confidence_threshold`: Optional float query parameter ($0.05 \le \text{conf} \le 0.95$, default: $0.15$)

#### Sample JSON Response Body (`200 OK`):
```json
{
  "success": true,
  "analysis_id": "skin_a4f91b82c3e14299",
  "timestamp": "2026-11-24T12:00:00.000000+00:00",
  "image_quality": {
    "is_acceptable": true,
    "width": 996,
    "height": 1024,
    "aspect_ratio": 0.97,
    "mean_brightness": 142.5,
    "contrast_std": 48.2,
    "issues": []
  },
  "detections": [
    {
      "id": "det_3e1a8b9f",
      "class_name": "Acne",
      "confidence": 0.9892,
      "confidence_label": "Model score: 99% (experimental model score, non-diagnostic)",
      "box_normalized": {
        "x_min": 0.4819,
        "y_min": 0.0771,
        "x_max": 0.7721,
        "y_max": 0.3115
      },
      "box_pixels": {
        "x_min": 480,
        "y_min": 79,
        "x_max": 769,
        "y_max": 319
      }
    }
  ],
  "summary": {
    "total_detections": 1,
    "class_breakdown": {
      "Acne": 1
    },
    "dominant_feature": "Acne"
  },
  "model_info": {
    "model_version": "yolov8-skin-v1.0-tiled320",
    "device": "cpu",
    "confidence_threshold": 0.15,
    "inference_time_ms": 1872.74
  }
}
```

### `GET /api/v1/model/status`
Returns runtime availability and status of YOLO weights.

#### Sample JSON Response Body (`200 OK`):
```json
{
  "model_available": true,
  "status_state": "Model Ready",
  "model_version": "yolov8-skin-v1.0",
  "model_file_present": true,
  "model_filename": "skin_yolo.pt",
  "device": "cpu",
  "classes": [
    "Acne",
    "Pimples",
    "Dark spots",
    "Blackheads",
    "Whiteheads",
    "Acne scars"
  ],
  "confidence_threshold": 0.15,
  "status_message": "YOLO model is loaded and ready for inference on cpu. Active model classes (6): Acne, Pimples, Dark spots, Blackheads, Whiteheads, Acne scars."
}
```

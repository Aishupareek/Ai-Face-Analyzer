# AI Face Analyzer: Screenshot Capture Checklist & Presentation Guide

**Academic Program:** Bachelor of Computer Applications (BCA) — Semester V  
**Institution:** School of Engineering and Technology, Mody University of Science and Technology  
**Project Title:** AI Face Analyzer  
**Reference Chapter:** Chapter 6 (Input / Output Screens / Model's Photograph)  

---

## 1. Overview & Guidelines for Report Preparation

This document serves as an exhaustive, step-by-step capture checklist for generating the official figures required in **Chapter 6** of the Mody University BCA Minor Project Report.

### Capture Guidelines:
1. **Resolution & Aspect Ratio**: Capture all screenshots on a $1920 \times 1080$ Full HD display with browser zoom set to $100\%$. Ensure the browser address bar and OS taskbar are cropped out.
2. **Image Format**: Save captures in uncompressed PNG format for maximum clarity, then convert to high-resolution JPEG ($300$ DPI) when embedding into Microsoft Word / LaTeX.
3. **Lighting & Subject**: Use a clear, well-lit frontal portrait with neutral expression for all test captures to demonstrate optimal landmark tracking and blemish detection.
4. **Consistency**: Maintain identical color themes and UI settings across all screenshots.

---

## 2. Master Screenshot Checklist Table

| Fig. No. | Target Route / Component | Primary Feature Shown | Key Visual Indicators | Status |
| :---: | :--- | :--- | :--- | :---: |
| **Fig. 6.1** | `LandingPage.tsx` (`/`) | Home & Introduction | Hero headline, ethical non-diagnostic disclaimers, CTA button | `[ ]` Pending |
| **Fig. 6.2** | `WorkspacePage.tsx` (`/workspace`) | Image Ingestion | Upload dropzone, file validation badges, brightness/contrast stats | `[ ]` Pending |
| **Fig. 6.3** | `FaceMeshOverlay.tsx` (`/workspace`) | 478 3D Landmark Mesh | Blue geometric wireframe mesh tessellated across user portrait | `[ ]` Pending |
| **Fig. 6.4** | `ResultsPage.tsx` (`/results`) | Interactive Canvas | Concentric target rings, crosshair callout pins, floating Skin Key | `[ ]` Pending |
| **Fig. 6.5** | `SkinDetectionsCard.tsx` (`/results`) | Zone Dermatological Map | Anatomical pills (Forehead, Cheeks, Chin), sensitivity slider | `[ ]` Pending |
| **Fig. 6.6** | `FaceShapeCard.tsx` (`/results`) | Anthropometric Ratios | Length-to-width ratio, jawline breadth, explainable shape label | `[ ]` Pending |
| **Fig. 6.7** | `ProgressPage.tsx` (`/history`) | Local History & Privacy | LocalStorage scan cards, biometric privacy toggles, export tools | `[ ]` Pending |

---

## 3. Screen-by-Screen Detailed Specifications

### Figure 6.1: Application Landing Page
- **URL Route:** `http://localhost:5173/`
- **Component File:** `frontend/src/pages/LandingPage.tsx`
- **Visual Elements to Capture:**
  - Header with application logo and navigation links (*Home, Workspace, Education, History, Privacy*).
  - Main hero banner: *"AI Face Analyzer: Explainable Facial Morphology & Surface Skincare Mapping"*.
  - Ethical boundary card: Non-diagnostic disclaimer stating that the system is an educational assessment tool, not a medical device.
  - Call-to-action button: *"Start Face Analysis"* leading to `/workspace`.
- **Report Caption:**  
  *Fig. 6.1: Application landing page displaying cosmetic analysis scope, non-diagnostic disclaimers, feature highlights, and 'Start Analysis' CTA button.*

---

### Figure 6.2: Workspace - Ingestion & Photographic Quality Check
- **URL Route:** `http://localhost:5173/workspace`
- **Component File:** `frontend/src/pages/WorkspacePage.tsx`
- **Visual Elements to Capture:**
  - The dual-mode input switcher (*Upload Photograph* vs. *Live Camera Stream*).
  - Uploaded frontal facial portrait displayed in the central viewport.
  - The Photographic Quality Assessment badge: Displays *Acceptable Lighting*, *Resolution Verified*, and *Face Centered* chips.
  - Head pose orientation status showing pitch and yaw within safe margins ($< 15^\circ$).
- **Report Caption:**  
  *Fig. 6.2: Workspace interface displaying portrait ingestion, brightness validation indicators, and client-side resolution verification badges.*

---

### Figure 6.3: Workspace - MediaPipe 478-Point Face Landmark Tessellation
- **URL Route:** `http://localhost:5173/workspace`
- **Component File:** `frontend/src/features/face-analysis/FaceMeshOverlay.tsx`
- **Visual Elements to Capture:**
  - Active toggle for *Show 3D Face Mesh Wireframe*.
  - Fine-line blue tessellation connecting all 478 MediaPipe landmark points across the forehead, nose, lips, and facial contour.
  - Distinct landmark boundary outlines around the eyes, eyebrows, and lip vermilion border.
  - Status chip showing *MediaPipe Wasm Active (478 Points)*.
- **Report Caption:**  
  *Fig. 6.3: Client-side WebAssembly execution of MediaPipe FaceLandmarker rendering real-time 478-point geometric wireframe mesh over the user's portrait.*

---

### Figure 6.4: Results Page - Interactive Detection Canvas with Target Rings
- **URL Route:** `http://localhost:5173/results`
- **Component File:** `frontend/src/features/face-analysis/FaceMeshOverlay.tsx`
- **Visual Elements to Capture:**
  - Center canvas showing user portrait with high-precision detection overlays:
    - Outer glowing target rings around detected spots.
    - Concentric white inner reticle rings and colored center dots (Cyan for Acne, Pink for Pimples, Slate for Blackheads).
    - Hero crosshair callout badge pinned to the highest-confidence blemish.
  - Top-Right Floating **Skin Key**: Semi-transparent card showing unique class count breakdown (e.g., *Skin Key: Acne 15, Blackheads 16, Whiteheads 3*).
- **Report Caption:**  
  *Fig. 6.4: Results canvas displaying concentric pinpoint target rings, active crosshairs callout badge, and top-right floating 'Skin Key' legend bar.*

---

### Figure 6.5: Results Page - Facial Zone Distribution & Blemish List
- **URL Route:** `http://localhost:5173/results`
- **Component File:** `frontend/src/features/skin-analysis/SkinDetectionsCard.tsx`
- **Visual Elements to Capture:**
  - Header: *Computer Vision Dermatological Mapping* with *YOLO Active (CPU) • Model Ready* badge.
  - Detection Sensitivity Filter Bar: Three interactive buttons (*Ultra Sensitive 10%*, *High 15%*, *Major Only 30%*).
  - Anatomical Zone Distribution Chips: Badge pills showing blemish counts per zone (e.g., *Forehead: 12 blemishes, Left Cheek: 6 blemishes, Chin: 3 blemishes*).
  - Scrollable detection list cards displaying blemish number, class color dot, facial zone label, and percentage confidence score.
- **Report Caption:**  
  *Fig. 6.5: Computer Vision Dermatological Mapping card showing blemish counts across Forehead, Cheeks, and Chin, with sensitivity adjustment controls.*

---

### Figure 6.6: Results Page - Anthropometric Face Shape Morphology Card
- **URL Route:** `http://localhost:5173/results`
- **Component File:** `frontend/src/features/face-analysis/FaceShapeCard.tsx`
- **Visual Elements to Capture:**
  - Estimated Face Shape Badge (e.g., *Oval Face - High Confidence 82%*).
  - Biometric Measurement Table: Displays calculated ratios:
    - *Length to Width Ratio: 1.48 (Target: 1.35 - 1.55)*
    - *Jaw to Cheekbone Ratio: 0.74 (Target: 0.70 - 0.80)*
    - *Forehead to Jaw Ratio: 1.18*
  - Mathematical rationale paragraph explaining the geometric justification for the classification.
- **Report Caption:**  
  *Fig. 6.6: Face Shape Analysis card displaying calculated biometric ratios (length-to-width, jaw-to-cheek), taper angle, and explainable shape rationale.*

---

### Figure 6.7: Progress & Local Storage Scan History
- **URL Route:** `http://localhost:5173/history`
- **Component File:** `frontend/src/pages/ProgressPage.tsx`
- **Visual Elements to Capture:**
  - List of historical scan records saved locally in browser LocalStorage.
  - Summary card per scan displaying capture date, face shape badge, detected blemish count, and user notes.
  - Privacy assurance banner confirming zero biometric data is retained on remote servers.
- **Report Caption:**  
  *Fig. 6.7: Client-side scan history list stored in LocalStorage, with date filters, personal notes, and biometric privacy configuration controls.*

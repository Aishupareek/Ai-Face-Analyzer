# Privacy & Biometric Data Handling Policy

**AI Face Analyzer** is engineered with a strict **Privacy-by-Design** philosophy. Facial imagery represents uniquely sensitive biometric data, requiring rigorous data governance and minimization.

---

## 1. Core Privacy Architecture

1. **Client-Side Face Mesh Execution**:
   - MediaPipe Face Landmarker runs locally inside your browser via WebAssembly (`tasks-vision.wasm`) and WebGL.
   - Landmarks (478 coordinates) and facial ratios are derived on your CPU/GPU.
   - Facial landmark data never leaves your browser sandbox.

2. **Explicit Consent for Backend AI Inference**:
   - Analysis of visible skin features via the backend YOLO microservice is strictly **opt-in**.
   - If the user enables the checkbox, photo bytes are transmitted over encrypted TLS/HTTPS directly into volatile memory (RAM).
   - Once inference completes, the buffer is immediately purged from RAM.
   - **Zero Disk Persistence**: Raw facial images are never written to permanent disk storage, logs, or databases.

3. **Local-Only Progress History**:
   - Any saved analysis session (face shape, ratio numbers, timestamp) is stored strictly in the user's browser `localStorage`.
   - Photos are omitted from local storage to preserve biometric security.
   - Users can delete individual records or wipe the entire history at any time with a single click.

4. **Webcam Media Access**:
   - The browser camera is accessed strictly through `navigator.mediaDevices.getUserMedia` when the user clicks **Use Webcam**.
   - Video streams are terminated immediately when the user takes a snapshot, clicks Retake, or switches tabs.

---

## 2. Regulatory & Legal Disclosure

- **Non-Diagnostic Tool**: This platform is an educational demonstration and cosmetic-awareness interface. It does **not** provide clinical diagnosis, disease detection, or medical treatment plans.
- **HIPAA / GDPR Boundary**: This application does not claim compliance with HIPAA, BIPA, or formal GDPR biometric certifications without an independent organizational legal and data-protection audit.

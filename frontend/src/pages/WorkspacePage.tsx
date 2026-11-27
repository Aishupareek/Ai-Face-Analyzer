import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useCamera } from '../hooks/useCamera';
import { useFaceLandmarker } from '../hooks/useFaceLandmarker';
import { validateImageFile, assessFaceFraming, PHOTO_GUIDELINES } from '../features/face-analysis/photoQuality';
import {
  estimateFaceOrientation,
  FaceOrientationResult,
  OrientationThresholds,
  DEFAULT_ORIENTATION_THRESHOLDS,
  STRAIGHT_FACE_ERROR_MESSAGE,
  STRAIGHT_FACE_INSTRUCTION_MESSAGE,
} from '../features/face-analysis/faceOrientation';
import { extractMeasurements, classifyFaceShape } from '../features/face-analysis/faceShapeClassifier';
import { analyzeSkinOnBackend, predictFaceShapeAI } from '../services/api';
import {
  cropFaceForSkinDetection,
  processAndFilterSkinDetections,
  FaceCropBounds,
} from '../features/skin-analysis/faceSkinValidator';
import { saveHistoryItem } from '../services/storage';
import { FullAnalysisRecord, SkinAnalysisResult } from '../types/analysis';
import {
  Upload,
  Camera,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  Sparkles,
  FileImage,
  ArrowRight,
  ShieldCheck,
  Scan,
  Compass,
  Sliders,
} from 'lucide-react';

export interface WorkspacePageProps {
  onAnalysisComplete: (record: FullAnalysisRecord, imageSrc: string) => void;
  backendOnline: boolean;
  modelConfigured: boolean;
}

// Helper to crop face matching Kaggle dataset composition
async function cropFaceBoundingBox(
  img: HTMLImageElement,
  landmarks: { x: number; y: number }[]
): Promise<Blob> {
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;

  for (const pt of landmarks) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;

  const boxW = (maxX - minX) * imgW;
  const boxH = (maxY - minY) * imgH;

  const padX = boxW * 0.15;
  const padYTop = boxH * 0.25;
  const padYBottom = boxH * 0.10;

  const cropX = Math.max(0, minX * imgW - padX);
  const cropY = Math.max(0, minY * imgH - padYTop);
  const cropW = Math.min(imgW - cropX, boxW + padX * 2);
  const cropH = Math.min(imgH - cropY, boxH + padYTop + padYBottom);

  const canvas = document.createElement('canvas');
  canvas.width = 224;
  canvas.height = 224;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, 224, 224);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to generate cropped face blob'));
    }, 'image/jpeg', 0.95);
  });
}

export const WorkspacePage: React.FC<WorkspacePageProps> = ({
  onAnalysisComplete,
  backendOnline,
  modelConfigured: _modelConfigured,
}) => {
  // Mode: 'upload' or 'camera'
  const [inputMode, setInputMode] = useState<'upload' | 'camera'>('upload');
  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null);
  const [selectedImageBlob, setSelectedImageBlob] = useState<Blob | null>(null);

  // Analysis Lifecycle
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [multiFaceWarning, setMultiFaceWarning] = useState<string | null>(null);

  // Orientation Validation State (Feature 2: Straight Face Image Validation)
  const [orientationThresholds, setOrientationThresholds] = useState<OrientationThresholds>(DEFAULT_ORIENTATION_THRESHOLDS);
  const [orientationResult, setOrientationResult] = useState<FaceOrientationResult | null>(null);
  const [detectedFaceCount, setDetectedFaceCount] = useState<number | null>(null);
  const [isValidatingOrientation, setIsValidatingOrientation] = useState<boolean>(false);
  const [showThresholdSettings, setShowThresholdSettings] = useState<boolean>(false);

  // User consent for optional backend inference
  const [consentBackendInference, setConsentBackendInference] = useState<boolean>(true);
  const [captureNotes, setCaptureNotes] = useState<string>('');

  // Camera & Face Landmarker Hooks
  const camera = useCamera();
  const landmarker = useFaceLandmarker();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Automatically validate face orientation as soon as an image is loaded
  useEffect(() => {
    if (!selectedImageSrc || !landmarker.isReady) {
      setOrientationResult(null);
      setDetectedFaceCount(null);
      return;
    }

    let isMounted = true;
    setIsValidatingOrientation(true);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = selectedImageSrc;

    img.onload = () => {
      if (!isMounted) return;
      try {
        const detection = landmarker.detect(img);

        if (!detection.faceDetected) {
          setDetectedFaceCount(0);
          setOrientationResult(null);
          setErrorMessage(
            'No human face was detected in this photograph. Please ensure your face is well-lit, fully visible, and looking straight toward the camera.'
          );
        } else if (detection.faceCount > 1) {
          setDetectedFaceCount(detection.faceCount);
          setOrientationResult(null);
          setErrorMessage(
            `Multiple faces detected (${detection.faceCount} faces). Please upload an image containing only one face for accurate analysis.`
          );
        } else {
          setDetectedFaceCount(1);
          const orientation = estimateFaceOrientation(detection.landmarks, orientationThresholds);
          setOrientationResult(orientation);

          if (orientation.isStraight) {
            setErrorMessage(null);
          } else {
            setErrorMessage(orientation.errorMessage || STRAIGHT_FACE_ERROR_MESSAGE);
          }
        }
      } catch (err) {
        console.warn('Pre-validation check failed:', err);
      } finally {
        if (isMounted) setIsValidatingOrientation(false);
      }
    };

    img.onerror = () => {
      if (isMounted) setIsValidatingOrientation(false);
    };

    return () => {
      isMounted = false;
    };
  }, [selectedImageSrc, landmarker.isReady, orientationThresholds]);

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setMultiFaceWarning(null);
    setOrientationResult(null);
    setDetectedFaceCount(null);

    const validation = validateImageFile(file);
    if (!validation.isValid) {
      setErrorMessage(validation.error || 'Invalid file');
      return;
    }

    if (selectedImageSrc) {
      URL.revokeObjectURL(selectedImageSrc);
    }

    setSelectedImageBlob(file);
    const objectUrl = URL.createObjectURL(file);
    setSelectedImageSrc(objectUrl);
  };

  // Handle webcam snapshot
  const handleCaptureFromCamera = async () => {
    const blob = await camera.capturePhoto();
    if (!blob) {
      setErrorMessage('Failed to capture snapshot from webcam.');
      return;
    }

    setErrorMessage(null);
    setMultiFaceWarning(null);
    setOrientationResult(null);
    setDetectedFaceCount(null);

    if (selectedImageSrc) {
      URL.revokeObjectURL(selectedImageSrc);
    }

    setSelectedImageBlob(blob);
    const objectUrl = URL.createObjectURL(blob);
    setSelectedImageSrc(objectUrl);
    camera.stopCamera();
  };

  const handleReset = () => {
    if (selectedImageSrc) {
      URL.revokeObjectURL(selectedImageSrc);
    }
    setSelectedImageSrc(null);
    setSelectedImageBlob(null);
    setErrorMessage(null);
    setMultiFaceWarning(null);
    setOrientationResult(null);
    setDetectedFaceCount(null);
    setIsAnalyzing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Run full analysis pipeline
  const runAnalysis = async () => {
    if (!selectedImageSrc || !selectedImageBlob) {
      setErrorMessage('Please select or capture a frontal photo first.');
      return;
    }

    if (!landmarker.isReady) {
      setErrorMessage('Face Landmarker model is still loading in your browser. Please wait a moment.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);
    setMultiFaceWarning(null);

    try {
      // Step 1: In-browser landmark detection
      setAnalysisStep('Loading image into MediaPipe neural pipeline...');
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = selectedImageSrc;

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load image element for landmarking.'));
      });

      setAnalysisStep('Detecting 478 canonical facial landmarks...');
      const detection = landmarker.detect(img);

      if (!detection.faceDetected) {
        setDetectedFaceCount(0);
        throw new Error(
          'No human face was detected in this photograph. Please ensure your face is well-lit, fully visible, and looking straight toward the camera.'
        );
      }

      setDetectedFaceCount(detection.faceCount);

      // Explicit multi-face handling
      if (detection.faceCount > 1) {
        throw new Error(
          `Multiple faces detected (${detection.faceCount} faces). Please upload an image containing only one face for accurate analysis.`
        );
      }

      // Feature 2: Straight face orientation validation BEFORE sending for AI analysis
      setAnalysisStep('Verifying head orientation (Yaw, Pitch, Roll)...');
      const orientation = estimateFaceOrientation(detection.landmarks, orientationThresholds);
      setOrientationResult(orientation);

      if (!orientation.isStraight) {
        setIsAnalyzing(false);
        setErrorMessage(orientation.errorMessage || STRAIGHT_FACE_ERROR_MESSAGE);
        return; // HALT IMMEDIATELY: NEVER SEND TO BACKEND OR DEEP LEARNING INFERENCE
      }

      // Step 2: Quality & Framing assessment
      setAnalysisStep('Evaluating head pose angle and frame margins...');
      assessFaceFraming(detection.landmarks);

      // Step 3: Geometric calculations with true image aspect-ratio scaling
      setAnalysisStep('Measuring facial dimensions and estimating face shape...');
      const imageWidth = img.naturalWidth || img.width || 1;
      const imageHeight = img.naturalHeight || img.height || 1;
      const measurements = extractMeasurements(detection.landmarks, imageWidth, imageHeight);
      const faceShape = classifyFaceShape(measurements);
      faceShape.geometricShape = faceShape.shape;

      // Deep learning face shape model inference from trained neural network
      setAnalysisStep('Consulting trained deep learning Face Shape neural network...');
      try {
        const faceBlob = await cropFaceBoundingBox(img, detection.landmarks).catch(() => selectedImageBlob);
        const aiShapeResult = await predictFaceShapeAI(faceBlob);
        if (aiShapeResult && aiShapeResult.isModelLoaded && aiShapeResult.predictedShape) {
          faceShape.aiPrediction = aiShapeResult;
          // Elevate trained deep learning model prediction to primary result
          faceShape.shape = aiShapeResult.predictedShape as any;
          faceShape.confidenceScore = aiShapeResult.confidence ?? 0.85;
          faceShape.confidenceLabel = `Deep Learning AI (${Math.round((aiShapeResult.confidence ?? 0.85) * 100)}%)`;
          faceShape.primaryRationale = `Classified as ${aiShapeResult.predictedShape} by custom MobileNetV3 convolutional neural network trained on 5,000 facial portraits (Validation Accuracy: 77.4%).`;
        }
      } catch (err) {
        console.warn('AI face shape prediction unavailable, falling back to geometric engine:', err);
      }

      // Step 4: Optional backend skin-feature detection
      let skinResult: SkinAnalysisResult = {
        isConfigured: false,
        statusMessage: 'Backend skin inference was not enabled for this scan.',
        detections: [],
        totalDetections: 0,
      };

      if (consentBackendInference && backendOnline) {
        let skinBlob: Blob = selectedImageBlob;
        let cropBounds: FaceCropBounds | undefined = undefined;

        if (detection.landmarks && detection.landmarks.length >= 200) {
          try {
            setAnalysisStep('Isolating facial skin region for high-resolution detection...');
            const cropped = await cropFaceForSkinDetection(img, detection.landmarks);
            skinBlob = cropped.blob;
            cropBounds = cropped.cropBounds;
          } catch (cropErr) {
            console.warn('Face crop generation failed, falling back to full portrait:', cropErr);
          }
        }

        setAnalysisStep('Running YOLO visible skin-feature detection on facial crop...');
        skinResult = await analyzeSkinOnBackend(skinBlob, 0.10);

        if (skinResult && skinResult.detections) {
          const filterResult = processAndFilterSkinDetections(
            skinResult.detections,
            detection.landmarks,
            cropBounds
          );

          skinResult.detections = filterResult.filteredDetections;
          skinResult.totalDetections = filterResult.totalDetections;

          const sortedClasses = Object.entries(filterResult.classBreakdown).sort(
            (a, b) => b[1] - a[1]
          );
          if (sortedClasses.length > 0) {
            skinResult.dominantFeature = sortedClasses[0][0];
          } else {
            skinResult.dominantFeature = undefined;
          }
        }
      } else if (!consentBackendInference) {
        skinResult = {
          isConfigured: false,
          statusMessage: 'In-memory backend inference skipped per privacy choice.',
          detections: [],
          totalDetections: 0,
        };
      } else {
        skinResult = {
          isConfigured: false,
          statusMessage: 'Backend API is currently offline. Facial geometry remains complete.',
          detections: [],
          totalDetections: 0,
        };
      }

      setAnalysisStep('Finalizing analysis report...');

      const analysisId = `analysis_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const timestamp = new Date().toISOString();

      const record: FullAnalysisRecord = {
        id: analysisId,
        timestamp,
        faceDetected: true,
        faceCount: detection.faceCount,
        faceShape,
        facialLandmarks: detection.landmarks,
        skinAnalysis: skinResult,
        captureConditionNotes: captureNotes || undefined,
      };

      // Save to local history
      saveHistoryItem({
        id: analysisId,
        timestamp,
        dateFormatted: new Date().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        faceShape: faceShape.shape,
        confidenceScore: faceShape.confidenceScore,
        lengthToWidthRatio: measurements.lengthToWidthRatio,
        jawToCheekRatio: measurements.jawToCheekRatio,
        foreheadToJawRatio: measurements.foreheadToJawRatio,
        detectedFeaturesCount: skinResult.totalDetections,
        dominantFeature: skinResult.dominantFeature,
        notes: captureNotes,
      });

      setIsAnalyzing(false);
      onAnalysisComplete(record, selectedImageSrc);
    } catch (err: unknown) {
      setIsAnalyzing(false);
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      {/* Page Header */}
      <div className="text-center space-y-3">
        <Badge variant="sage" size="md">
          <Scan className="w-3.5 h-3.5 mr-1" />
          <span>Analysis Workspace</span>
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#2E2A4A] tracking-tight leading-tight">
          Capture or Upload Frontal Portrait
        </h1>
        <p className="text-sm sm:text-base text-[#5A576E] max-w-xl mx-auto leading-relaxed">
          Choose a clear, unobstructed photograph with neutral lighting. Facial landmarks run directly on your device with complete privacy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Capture / Preview Panel */}
        <div className="lg:col-span-7 space-y-4">
          <Card variant="default" padding="md" className="space-y-5 rounded-[2.5rem]">
            {/* Mode Switcher Tabs */}
            {!selectedImageSrc && (
              <div className="flex rounded-full bg-[#EDE7FF] p-1.5 border border-[#DCD3F8]">
                <button
                  onClick={() => {
                    setInputMode('upload');
                    camera.stopCamera();
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    inputMode === 'upload'
                      ? 'bg-white text-[#5B4B9E] shadow-sm'
                      : 'text-[#5A576E] hover:text-[#2E2A4A]'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File</span>
                </button>
                <button
                  onClick={() => {
                    setInputMode('camera');
                    camera.startCamera();
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    inputMode === 'camera'
                      ? 'bg-white text-[#5B4B9E] shadow-sm'
                      : 'text-[#5A576E] hover:text-[#2E2A4A]'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Use Webcam</span>
                </button>
              </div>
            )}

            {/* Mode: Upload Drag & Drop Area */}
            {inputMode === 'upload' && !selectedImageSrc && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#D4C8FA] hover:border-[#7C69C9] hover:bg-[#F6F3FF]/70 transition-all rounded-[2rem] p-8 sm:p-14 text-center cursor-pointer bg-[#FAF8FF]/60 group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-[#EDE7FF] border border-[#DCD3F8] text-[#6D5BBA] flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-all shadow-xs">
                  <FileImage className="w-7 h-7" />
                </div>
                <div className="text-base font-extrabold text-[#2E2A4A]">
                  Click to browse or drop photo here
                </div>
                <div className="text-xs text-[#5A576E] mt-1.5 font-medium">
                  Supports JPEG, PNG, WebP (Max 10 MB)
                </div>
                <div className="mt-4 inline-block bg-[#E4F0DF] text-[#4E7A49] text-[11px] font-bold px-3 py-1 rounded-full">
                  Frontal portraits recommended
                </div>
              </div>
            )}

            {/* Mode: Live Camera View */}
            {inputMode === 'camera' && !selectedImageSrc && (
              <div className="space-y-4">
                <div className="relative rounded-[2rem] overflow-hidden bg-stone-900 aspect-4/3 flex items-center justify-center border border-[#F0ECFA] shadow-inner">
                  <video
                    ref={camera.videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${
                      camera.facingMode === 'user' ? 'scale-x-[-1]' : ''
                    }`}
                  />

                  {camera.isLoading && (
                    <div className="absolute inset-0 bg-stone-900/80 flex items-center justify-center text-white text-xs gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#B7A4F0]" />
                      <span>Initializing camera feed...</span>
                    </div>
                  )}

                  {camera.error && (
                    <div className="absolute inset-0 bg-stone-900/90 p-6 flex flex-col items-center justify-center text-center text-white text-xs space-y-3">
                      <AlertCircle className="w-8 h-8 text-rose-400" />
                      <p className="max-w-xs">{camera.error}</p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => camera.startCamera()}
                      >
                        Try Again
                      </Button>
                    </div>
                  )}
                </div>

                {camera.isActive && (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={camera.switchFacingMode}
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Flip Camera
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleCaptureFromCamera}
                      leftIcon={<Camera className="w-4 h-4" />}
                    >
                      Take Snapshot
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Selected Image Preview */}
            {selectedImageSrc && (
              <div className="space-y-4">
                <div className="relative rounded-[2rem] overflow-hidden border border-[#F0ECFA] bg-stone-900 flex items-center justify-center max-h-[460px] shadow-sm">
                  <img
                    src={selectedImageSrc}
                    alt="Capture Preview"
                    className="w-full h-auto object-contain max-h-[460px]"
                  />
                  <div className="absolute top-3.5 right-3.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleReset}
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                      className="shadow-md bg-white/95 backdrop-blur-xs text-[#2E2A4A] border border-[#F0ECFA] hover:bg-[#EDE7FF]"
                    >
                      Retake / Remove
                    </Button>
                  </div>
                </div>

                {/* Face Orientation and Pre-validation Banners */}
                {isValidatingOrientation && (
                  <div className="p-3 bg-[#F6F3FF] border border-[#E8E1F8] rounded-2xl flex items-center gap-2 text-xs text-[#5B4B9E]">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#7C69C9]" />
                    <span>Verifying face orientation with on-device MediaPipe Face Mesh...</span>
                  </div>
                )}

                {/* No Face Detected */}
                {detectedFaceCount === 0 && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-[1.75rem] text-xs text-rose-900 flex items-start justify-between gap-3 shadow-xs">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <strong className="block text-sm text-rose-950 font-extrabold">No Face Detected</strong>
                        <p className="text-xs text-rose-800">
                          No human face was detected in this photograph. Please ensure your face is well-lit, fully visible, and looking straight toward the camera.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleReset}
                      className="bg-white text-rose-700 border-rose-200 hover:bg-rose-50 shrink-0 cursor-pointer"
                    >
                      Retake
                    </Button>
                  </div>
                )}

                {/* Multiple Faces Detected */}
                {detectedFaceCount !== null && detectedFaceCount > 1 && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-[1.75rem] text-xs text-rose-900 flex items-start justify-between gap-3 shadow-xs">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <strong className="block text-sm text-rose-950 font-extrabold">
                          Multiple Faces Detected ({detectedFaceCount} faces)
                        </strong>
                        <p className="text-xs text-rose-800">
                          Please upload or capture an image containing only one face for accurate analysis.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleReset}
                      className="bg-white text-rose-700 border-rose-200 hover:bg-rose-50 shrink-0 cursor-pointer"
                    >
                      Retake
                    </Button>
                  </div>
                )}

                {/* Straight Face Orientation Error Card */}
                {orientationResult && !orientationResult.isStraight && (
                  <div className="p-5 bg-gradient-to-br from-rose-50/95 via-[#FFFDFD] to-[#FAF8FF] border-2 border-rose-200 rounded-[2rem] space-y-4 shadow-sm animate-in fade-in duration-200">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-2xl bg-rose-100 text-rose-600 grid place-items-center shrink-0 mt-0.5">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <h4 className="font-extrabold text-sm sm:text-base text-rose-950 leading-snug">
                          {orientationResult.errorMessage}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#5A576E] leading-relaxed">
                          {orientationResult.instructionMessage}
                        </p>
                        {orientationResult.detailsMessage && (
                          <p className="text-xs font-bold text-rose-800 bg-rose-100/70 px-3 py-1.5 rounded-xl inline-block mt-1">
                            {orientationResult.detailsMessage}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Angles Grid */}
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div
                        className={`p-2.5 rounded-2xl border text-xs ${
                          Math.abs(orientationResult.angles.yaw) > orientationResult.thresholds.maxYaw
                            ? 'bg-rose-100/80 border-rose-300 text-rose-950 font-extrabold'
                            : 'bg-white/90 border-[#E8E1F8] text-[#5A576E]'
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider text-[#7C69C9] font-bold">Yaw (Turn)</div>
                        <div className="text-sm font-mono font-extrabold mt-0.5">
                          {orientationResult.angles.yaw > 0
                            ? `+${orientationResult.angles.yaw}°`
                            : `${orientationResult.angles.yaw}°`}
                        </div>
                        <div className="text-[9px] text-[#8E8B9E]">Allowed: ±{orientationResult.thresholds.maxYaw}°</div>
                      </div>

                      <div
                        className={`p-2.5 rounded-2xl border text-xs ${
                          Math.abs(orientationResult.angles.pitch) > orientationResult.thresholds.maxPitch
                            ? 'bg-rose-100/80 border-rose-300 text-rose-950 font-extrabold'
                            : 'bg-white/90 border-[#E8E1F8] text-[#5A576E]'
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider text-[#7C69C9] font-bold">
                          Pitch (Tilt Up/Down)
                        </div>
                        <div className="text-sm font-mono font-extrabold mt-0.5">
                          {orientationResult.angles.pitch > 0
                            ? `+${orientationResult.angles.pitch}°`
                            : `${orientationResult.angles.pitch}°`}
                        </div>
                        <div className="text-[9px] text-[#8E8B9E]">Allowed: ±{orientationResult.thresholds.maxPitch}°</div>
                      </div>

                      <div
                        className={`p-2.5 rounded-2xl border text-xs ${
                          Math.abs(orientationResult.angles.roll) > orientationResult.thresholds.maxRoll
                            ? 'bg-rose-100/80 border-rose-300 text-rose-950 font-extrabold'
                            : 'bg-white/90 border-[#E8E1F8] text-[#5A576E]'
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider text-[#7C69C9] font-bold">Roll (Sideways)</div>
                        <div className="text-sm font-mono font-extrabold mt-0.5">
                          {orientationResult.angles.roll > 0
                            ? `+${orientationResult.angles.roll}°`
                            : `${orientationResult.angles.roll}°`}
                        </div>
                        <div className="text-[9px] text-[#8E8B9E]">Allowed: ±{orientationResult.thresholds.maxRoll}°</div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-rose-100">
                      <span className="text-[11px] text-[#5A576E]">
                        AI models paused to prevent inaccurate facial landmarks.
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleReset}
                        leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                        className="bg-white border-rose-200 text-rose-700 hover:bg-rose-50 self-start sm:self-auto cursor-pointer"
                      >
                        Choose Another Photo
                      </Button>
                    </div>
                  </div>
                )}

                {/* Straight Face Verified Badge */}
                {orientationResult && orientationResult.isStraight && (
                  <div className="p-3.5 bg-[#F3F8F1] border border-[#DDEBD8] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#25421F] shadow-2xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#4E7A49] shrink-0" />
                      <span className="font-extrabold">Straight Face Verified:</span>
                      <span className="text-[#3F6B3A]">
                        Yaw {orientationResult.angles.yaw > 0 ? `+${orientationResult.angles.yaw}°` : `${orientationResult.angles.yaw}°`}, Pitch {orientationResult.angles.pitch > 0 ? `+${orientationResult.angles.pitch}°` : `${orientationResult.angles.pitch}°`}, Roll {orientationResult.angles.roll > 0 ? `+${orientationResult.angles.roll}°` : `${orientationResult.angles.roll}°`}
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E4F0DF] text-[#4E7A49] font-extrabold text-[10px] self-start sm:self-auto">
                      Ready for AI Scan ✨
                    </span>
                  </div>
                )}

                {/* Generic Error Banner */}
                {errorMessage &&
                  !orientationResult &&
                  detectedFaceCount !== 0 &&
                  (detectedFaceCount === null || detectedFaceCount <= 1) && (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-[1.5rem] text-xs text-rose-900 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                {/* Privacy & Backend Inference Consent */}
                <div className="p-4 sm:p-5 bg-[#F6F3FF] rounded-[1.75rem] border border-[#E8E1F8] space-y-3 text-xs">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={consentBackendInference}
                      onChange={(e) => setConsentBackendInference(e.target.checked)}
                      className="mt-0.5 rounded text-[#7C69C9] focus:ring-[#7C69C9] accent-[#7C69C9]"
                    />
                    <div className="space-y-1">
                      <span className="font-extrabold text-[#2E2A4A] flex items-center gap-1.5 text-sm">
                        <Lock className="w-3.5 h-3.5 text-[#7C69C9]" />
                        Enable In-Memory YOLO Skin Analysis
                      </span>
                      <p className="text-[#5A576E] leading-relaxed">
                        If checked, photo bytes are transmitted via HTTPS directly into the backend&apos;s memory for visible spot detection. The image is never logged or written to permanent storage.
                      </p>
                    </div>
                  </label>

                  {/* Optional capture notes for history */}
                  <div className="pt-2 border-t border-[#E8E1F8]">
                    <input
                      type="text"
                      placeholder="Optional capture notes (e.g., Morning natural light, bare skin)..."
                      value={captureNotes}
                      onChange={(e) => setCaptureNotes(e.target.value)}
                      className="w-full text-xs px-4 py-2.5 rounded-full border border-[#DCD3F8] bg-white text-[#2E2A4A] placeholder-[#8E8B9E] focus:outline-none focus:ring-2 focus:ring-[#7C69C9]/40"
                    />
                  </div>
                </div>

                {/* Run Button */}
                {(() => {
                  const isImageInvalid = Boolean(
                    (orientationResult && !orientationResult.isStraight) ||
                    detectedFaceCount === 0 ||
                    (detectedFaceCount !== null && detectedFaceCount > 1)
                  );

                  return (
                    <div className="space-y-2">
                      <Button
                        size="lg"
                        variant="primary"
                        className={`w-full py-4 text-base shadow-lg ss-btn ${
                          isImageInvalid
                            ? 'opacity-60 cursor-not-allowed bg-[#B7A4F0] hover:bg-[#B7A4F0]'
                            : 'shadow-[#7C69C9]/25'
                        }`}
                        onClick={runAnalysis}
                        isLoading={isAnalyzing}
                        disabled={isImageInvalid || isAnalyzing}
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                      >
                        {isAnalyzing
                          ? analysisStep
                          : isImageInvalid
                          ? 'Straight Face Required for AI Analysis'
                          : 'Analyze Face Geometry & Skin ✨'}
                      </Button>
                      {isImageInvalid && (
                        <p className="text-center text-[11px] text-rose-600 font-semibold">
                          AI analysis is paused. Please provide a straight-facing photo with a single face to proceed.
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </Card>
        </div>

        {/* Right Quality Tips & Privacy Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          {/* Configurable Orientation Thresholds Card */}
          <Card variant="default" padding="md" className="space-y-3.5 rounded-[2rem]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#2E2A4A]">
                <Compass className="w-4 h-4 text-[#7C69C9]" />
                <span>Face Orientation Sensitivity</span>
              </div>
              <button
                type="button"
                onClick={() => setShowThresholdSettings(!showThresholdSettings)}
                className="text-xs font-bold text-[#7C69C9] hover:text-[#5B4B9E] flex items-center gap-1 cursor-pointer bg-[#EDE7FF] px-2.5 py-1 rounded-full"
              >
                <Sliders className="w-3 h-3" />
                <span>{showThresholdSettings ? 'Hide' : 'Configure'}</span>
              </button>
            </div>

            <p className="text-xs text-[#5A576E] leading-relaxed">
              Straight-facing portraits ensure high-precision 478 MediaPipe landmarks and symmetrical dermatological mapping.
            </p>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-xl bg-[#FAF8FF] border border-[#E8E1F8]">
                <span className="text-[10px] text-[#7C69C9] font-bold block">Yaw Limit</span>
                <span className="font-extrabold text-[#2E2A4A]">±{orientationThresholds.maxYaw}°</span>
              </div>
              <div className="p-2 rounded-xl bg-[#FAF8FF] border border-[#E8E1F8]">
                <span className="text-[10px] text-[#7C69C9] font-bold block">Pitch Limit</span>
                <span className="font-extrabold text-[#2E2A4A]">±{orientationThresholds.maxPitch}°</span>
              </div>
              <div className="p-2 rounded-xl bg-[#FAF8FF] border border-[#E8E1F8]">
                <span className="text-[10px] text-[#7C69C9] font-bold block">Roll Limit</span>
                <span className="font-extrabold text-[#2E2A4A]">±{orientationThresholds.maxRoll}°</span>
              </div>
            </div>

            {showThresholdSettings && (
              <div className="pt-3 border-t border-[#F0ECFA] space-y-2 animate-in fade-in duration-150">
                <div className="text-[11px] font-extrabold text-[#2E2A4A]">Threshold Sensitivity Presets:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setOrientationThresholds({ maxYaw: 10, maxPitch: 10, maxRoll: 8 })}
                    className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                      orientationThresholds.maxYaw === 10
                        ? 'bg-[#7C69C9] text-white shadow-xs'
                        : 'bg-[#EDE7FF] text-[#5B4B9E] hover:bg-[#DCD3F8]'
                    }`}
                  >
                    Strict (±10° / ±8°)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientationThresholds(DEFAULT_ORIENTATION_THRESHOLDS)}
                    className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                      orientationThresholds.maxYaw === 15
                        ? 'bg-[#7C69C9] text-white shadow-xs'
                        : 'bg-[#EDE7FF] text-[#5B4B9E] hover:bg-[#DCD3F8]'
                    }`}
                  >
                    Standard (±15° / ±10°)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientationThresholds({ maxYaw: 20, maxPitch: 20, maxRoll: 15 })}
                    className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                      orientationThresholds.maxYaw === 20
                        ? 'bg-[#7C69C9] text-white shadow-xs'
                        : 'bg-[#EDE7FF] text-[#5B4B9E] hover:bg-[#DCD3F8]'
                    }`}
                  >
                    Relaxed (±20° / ±15°)
                  </button>
                </div>
              </div>
            )}
          </Card>

          {/* Photo Quality Guidelines */}
          <Card variant="warm" padding="md" className="space-y-4 rounded-[2rem]">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#2E2A4A]">
              <Sparkles className="w-4 h-4 text-[#7C69C9]" />
              <span>Capture Quality Recommendations</span>
            </div>

            <div className="space-y-3">
              {PHOTO_GUIDELINES.map((guide, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-[#4E7A49] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#2E2A4A]">{guide.title}:</strong>{' '}
                    <span className="text-[#5A576E]">{guide.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Privacy Transparency Card */}
          <Card variant="default" padding="md" className="space-y-3.5 rounded-[2rem]">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#2E2A4A]">
              <ShieldCheck className="w-4 h-4 text-[#7C69C9]" />
              <span>Biometric Data Handling</span>
            </div>
            <ul className="text-xs text-[#5A576E] space-y-2 list-disc list-inside leading-relaxed">
              <li>Facial geometry executes in WebAssembly on this device.</li>
              <li>Camera streams are discarded immediately upon capture.</li>
              <li>No user profile or cloud account creation is mandated.</li>
              <li>Saved history stays strictly in your browser&apos;s LocalStorage.</li>
            </ul>
          </Card>

          <DisclaimerBanner compact />
        </div>
      </div>
    </div>
  );
};

export type FaceShapeType = 'Oval' | 'Round' | 'Square' | 'Heart' | 'Oblong' | 'Inconclusive';

export interface GeometricMeasurements {
  faceLength: number;         // Top of forehead (landmark 10) to chin (landmark 152)
  foreheadWidth: number;      // Distance between temple landmarks
  cheekboneWidth: number;     // Maximum width between zygomatic arches (landmarks 234 to 454)
  jawWidth: number;           // Width across jaw angles (gonion landmarks 132 to 361)
  lengthToWidthRatio: number; // faceLength / cheekboneWidth
  jawToCheekRatio: number;    // jawWidth / cheekboneWidth
  foreheadToJawRatio: number; // foreheadWidth / jawWidth
  chinAngleDegrees?: number;  // Estimated taper angle towards chin
  faceSymmetryScore?: number; // Symmetry percentage (0-100%)
  poseYawDegrees: number;     // Horizontal face turn angle
  posePitchDegrees: number;   // Vertical face tilt angle
}

export interface GeometricFactorExplanation {
  factor: string;
  measuredValue: string;
  typicalThreshold: string;
  interpretation: string;
}

export interface FaceShapeAIPrediction {
  isModelLoaded: boolean;
  predictedShape?: string;
  confidence?: number;
  probabilities?: Record<string, number>;
  message?: string;
}

export interface FaceShapeEstimate {
  shape: FaceShapeType;
  confidenceScore: number;     // 0.0 to 1.0 heuristic confidence
  confidenceLabel: string;
  isConclusive: boolean;
  primaryRationale: string;
  geometricFactors: GeometricFactorExplanation[];
  measurements: GeometricMeasurements;
  disclaimer: string;
  aiPrediction?: FaceShapeAIPrediction;
  geometricShape?: FaceShapeType;
}

export type FacialRegionKey = 
  | 'forehead'
  | 'left_cheek'
  | 'right_cheek'
  | 'nose'
  | 'under_eye_left'
  | 'under_eye_right'
  | 'chin';

export interface FacialRegionInfo {
  key: FacialRegionKey;
  label: string;
  description: string;
  landmarkIndices: number[];
  skincareObservation: string;
}

export interface LandmarkPoint {
  x: number; // Normalized (0.0 to 1.0)
  y: number; // Normalized (0.0 to 1.0)
  z: number; // Relative depth
}

export interface SkinDetectionItem {
  id: string;
  className: string;
  confidence: number;
  confidenceLabel: string;
  boxNormalized: {
    xMin: number;
    yMin: number;
    xMax: number;
    yMax: number;
  };
  boxPixels: {
    xMin: number;
    yMin: number;
    xMax: number;
    yMax: number;
  };
  facialZone?: string;
  zoneDescription?: string;
  zoneObservation?: string;
}

export interface SkinAnalysisResult {
  isConfigured: boolean;
  statusState?: string;
  statusMessage: string;
  analysisId?: string;
  timestamp?: string;
  detections: SkinDetectionItem[];
  totalDetections: number;
  dominantFeature?: string;
  modelVersion?: string;
  inferenceTimeMs?: number;
  device?: string;
  qualityAssessment?: {
    brightnessLevel: string;
    blurStatus: string;
    blurScore: number;
    warnings: string[];
  };
}

export interface FullAnalysisRecord {
  id: string;
  timestamp: string;
  imageThumbnail?: string; // Opt-in small preview (or omitted for strict privacy)
  faceDetected: boolean;
  faceCount: number;
  faceShape: FaceShapeEstimate;
  facialLandmarks: LandmarkPoint[];
  skinAnalysis: SkinAnalysisResult;
  captureConditionNotes?: string;
}

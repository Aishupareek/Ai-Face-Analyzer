import { FaceShapeType } from './analysis';

export interface HistoryItem {
  id: string;
  timestamp: string;
  dateFormatted: string;
  faceShape: FaceShapeType;
  confidenceScore: number;
  lengthToWidthRatio: number;
  jawToCheekRatio: number;
  foreheadToJawRatio: number;
  detectedFeaturesCount: number;
  dominantFeature?: string;
  lightingCondition?: string;
  notes?: string;
  // Note: Photos are NOT saved to storage by default to preserve biometric privacy
}

export interface UserPrivacySettings {
  allowLocalHistory: boolean;
  allowBackendSkinInference: boolean;
  saveCaptureConditionNotes: boolean;
  anonymizeExportReports: boolean;
}

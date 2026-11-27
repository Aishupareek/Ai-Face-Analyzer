import { SkinAnalysisResult, SkinDetectionItem } from '../types/analysis';

export interface ModelStatus {
  modelAvailable: boolean;
  statusState: string;
  modelVersion: string;
  modelFilePresent: boolean;
  modelFilename: string;
  device: string;
  classes: string[];
  confidenceThreshold: number;
  statusMessage: string;
}

export interface ClientConfig {
  maxFileSizeMb: number;
  allowedTypes: string[];
  confidenceThreshold: number;
  iouThreshold: number;
  supportedClasses: string[];
}

const API_BASE = '/api/v1';

export async function fetchHealth(): Promise<{ status: string; app?: string }> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (res.ok) return await res.json();
  } catch {
    // Continue to fallback
  }

  try {
    const res = await fetch('/health');
    if (res.ok) return await res.json();
  } catch {
    // Continue to offline
  }

  return { status: 'offline' };
}

export async function fetchModelStatus(): Promise<ModelStatus> {
  const res = await fetch(`${API_BASE}/model/status`);
  if (!res.ok) {
    throw new Error(`Failed to fetch model status: ${res.statusText}`);
  }
  const data = await res.json();
  return {
    modelAvailable: data.model_available,
    statusState: data.status_state || (data.model_available ? 'Model Ready' : 'Model Unconfigured'),
    modelVersion: data.model_version,
    modelFilePresent: data.model_file_present,
    modelFilename: data.model_filename,
    device: data.device,
    classes: data.classes || [],
    confidenceThreshold: data.confidence_threshold,
    statusMessage: data.status_message,
  };
}

export async function fetchClientConfig(): Promise<ClientConfig> {
  const res = await fetch(`${API_BASE}/config`);
  if (!res.ok) {
    throw new Error('Failed to retrieve server configuration');
  }
  const data = await res.json();
  return {
    maxFileSizeMb: data.max_file_size_mb,
    allowedTypes: data.allowed_types,
    confidenceThreshold: data.confidence_threshold,
    iouThreshold: data.iou_threshold,
    supportedClasses: data.supported_classes,
  };
}

export async function triggerModelReload(): Promise<ModelStatus> {
  const res = await fetch(`${API_BASE}/model/reload`, { method: 'POST' });
  if (!res.ok) {
    throw new Error('Model reload request failed');
  }
  const data = await res.json();
  return {
    modelAvailable: data.model_available,
    statusState: data.status_state || (data.model_available ? 'Model Ready' : 'Model Unconfigured'),
    modelVersion: data.model_version,
    modelFilePresent: data.model_file_present,
    modelFilename: data.model_filename,
    device: data.device,
    classes: data.classes || [],
    confidenceThreshold: data.confidence_threshold,
    statusMessage: data.status_message,
  };
}

export async function analyzeSkinOnBackend(
  imageBlob: Blob | File,
  confidenceThreshold: number = 0.10
): Promise<SkinAnalysisResult> {
  const formData = new FormData();
  formData.append('image', imageBlob, 'capture.jpg');

  let url = `${API_BASE}/skin/analyze`;
  if (confidenceThreshold !== undefined) {
    url += `?confidence_threshold=${confidenceThreshold}`;
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (res.status === 503) {
      const errorData = await res.json();
      return {
        isConfigured: false,
        statusState: errorData.status_state || 'Model Unconfigured',
        statusMessage: errorData.message || 'AI Skin-Feature Detector model weights are not configured on this server.',
        detections: [],
        totalDetections: 0,
      };
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || `Server returned error status ${res.status}`);
    }

    const data = await res.json();

    const mappedDetections: SkinDetectionItem[] = (data.detections || []).map((d: any) => ({
      id: d.id,
      className: d.class_name,
      confidence: d.confidence,
      confidenceLabel: d.confidence_label,
      boxNormalized: {
        xMin: d.box_normalized.x_min,
        yMin: d.box_normalized.y_min,
        xMax: d.box_normalized.x_max,
        yMax: d.box_normalized.y_max,
      },
      boxPixels: {
        xMin: d.box_pixels.x_min,
        yMin: d.box_pixels.y_min,
        xMax: d.box_pixels.x_max,
        yMax: d.box_pixels.y_max,
      },
    }));

    return {
      isConfigured: true,
      statusState: data.status_state || 'Model Ready',
      statusMessage: 'Inference completed successfully.',
      analysisId: data.analysis_id,
      timestamp: data.timestamp,
      detections: mappedDetections,
      totalDetections: data.summary?.total_detections || mappedDetections.length,
      dominantFeature: data.summary?.dominant_feature,
      modelVersion: data.model_info?.model_version,
      inferenceTimeMs: data.model_info?.inference_time_ms,
      device: data.model_info?.device,
      qualityAssessment: {
        brightnessLevel: data.image_quality?.brightness_level,
        blurStatus: data.image_quality?.blur_status,
        blurScore: data.image_quality?.blur_score,
        warnings: data.image_quality?.quality_warnings || [],
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      isConfigured: false,
      statusMessage: `Backend analysis unavailable: ${msg}`,
      detections: [],
      totalDetections: 0,
    };
  }
}

export interface FaceShapeAIPrediction {
  isModelLoaded: boolean;
  predictedShape?: string;
  confidence?: number;
  probabilities?: Record<string, number>;
  message?: string;
}

export async function predictFaceShapeAI(imageBlob: Blob | File): Promise<FaceShapeAIPrediction> {
  const formData = new FormData();
  formData.append('image', imageBlob, 'capture.jpg');

  try {
    const res = await fetch(`${API_BASE}/face-shape/predict`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      return { isModelLoaded: false, message: 'AI model endpoint unavailable' };
    }
    const data = await res.json();
    if (!data.is_model_loaded) {
      return { isModelLoaded: false, message: data.message };
    }
    return {
      isModelLoaded: true,
      predictedShape: data.ai_predicted_shape,
      confidence: data.ai_confidence,
      probabilities: data.probabilities,
    };
  } catch {
    return { isModelLoaded: false, message: 'Backend unreachable' };
  }
}

import { useState, useEffect, useRef, useCallback } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import { LandmarkPoint } from '../types/analysis';

export interface FaceLandmarkerState {
  isInitializing: boolean;
  isReady: boolean;
  error: string | null;
}

export interface DetectionResult {
  faceDetected: boolean;
  faceCount: number;
  landmarks: LandmarkPoint[];
  allFacesLandmarks: LandmarkPoint[][];
}

export function useFaceLandmarker() {
  const [state, setState] = useState<FaceLandmarkerState>({
    isInitializing: true,
    isReady: false,
    error: null,
  });

  const landmarkerRef = useRef<FaceLandmarker | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        setState({ isInitializing: true, isReady: false, error: null });

        // Resolve wasm assets
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        if (!isMounted) return;

        // Create face landmarker from local model bundle
        let landmarker: FaceLandmarker;
        try {
          landmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/models/face_landmarker.task',
              delegate: 'GPU',
            },
            outputFaceBlendshapes: true,
            outputFacialTransformationMatrixes: true,
            runningMode: 'IMAGE',
            numFaces: 4, // detect up to 4 faces to flag multi-face photos explicitly
          });
        } catch {
          // Fallback to CPU delegate if WebGL/GPU is not available
          landmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/models/face_landmarker.task',
              delegate: 'CPU',
            },
            outputFaceBlendshapes: true,
            outputFacialTransformationMatrixes: true,
            runningMode: 'IMAGE',
            numFaces: 4,
          });
        }

        if (isMounted) {
          landmarkerRef.current = landmarker;
          setState({ isInitializing: false, isReady: true, error: null });
        }
      } catch (err: unknown) {
        if (isMounted) {
          const msg = err instanceof Error ? err.message : String(err);
          setState({
            isInitializing: false,
            isReady: false,
            error: `Failed to initialize MediaPipe Face Landmarker: ${msg}`,
          });
        }
      }
    }

    init();

    return () => {
      isMounted = false;
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, []);

  const detect = useCallback((source: HTMLImageElement | HTMLCanvasElement): DetectionResult => {
    if (!landmarkerRef.current) {
      throw new Error('Face Landmarker model is not ready yet.');
    }

    const results = landmarkerRef.current.detect(source);

    if (!results.faceLandmarks || results.faceLandmarks.length === 0) {
      return {
        faceDetected: false,
        faceCount: 0,
        landmarks: [],
        allFacesLandmarks: [],
      };
    }

    const allFaces: LandmarkPoint[][] = results.faceLandmarks.map((face) =>
      face.map((pt) => ({
        x: pt.x,
        y: pt.y,
        z: pt.z,
      }))
    );

    // Primary face is the first/largest face
    const primaryFace = allFaces[0];

    return {
      faceDetected: true,
      faceCount: allFaces.length,
      landmarks: primaryFace,
      allFacesLandmarks: allFaces,
    };
  }, []);

  return {
    ...state,
    detect,
  };
}

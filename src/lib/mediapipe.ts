import { FaceLandmarker, FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';
import type { Point2D, VisionAnalysisResult } from './contracts';
import { analyzeFacePixels } from './vision';

let landmarkerPromise: Promise<FaceLandmarker> | null = null;
let segmenterPromise: Promise<ImageSegmenter | null> | null = null;

async function getVisionFileset() {
  return FilesetResolver.forVisionTasks('./models/wasm');
}

export async function getFaceLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      try {
        const vision = await getVisionFileset();
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: './models/face_landmarker.task',
          },
          outputFaceBlendshapes: false,
          runningMode: 'IMAGE',
          numFaces: 1,
        });
      } catch (err) {
        landmarkerPromise = null;
        throw err;
      }
    })();
  }
  return landmarkerPromise;
}

export async function getSelfieSegmenter(): Promise<ImageSegmenter | null> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      try {
        const vision = await getVisionFileset();
        return await ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: './models/selfie_multiclass_256x256.tflite',
          },
          runningMode: 'IMAGE',
          outputCategoryMask: true,
          outputConfidenceMasks: false,
        });
      } catch {
        segmenterPromise = null;
        return null;
      }
    })();
  }
  return segmenterPromise;
}

export async function detectAndAnalyzeImageElement(
  imgEl: HTMLImageElement | HTMLCanvasElement
): Promise<{
  visionResult: VisionAnalysisResult;
  landmarks: Point2D[] | null;
}> {
  const canvas = document.createElement('canvas');
  const maxDim = 640;
  const srcW = imgEl instanceof HTMLImageElement ? imgEl.naturalWidth || imgEl.width : imgEl.width;
  const srcH =
    imgEl instanceof HTMLImageElement ? imgEl.naturalHeight || imgEl.height : imgEl.height;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH, 1));
  canvas.width = Math.max(1, Math.round(srcW * scale));
  canvas.height = Math.max(1, Math.round(srcH * scale));

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const [landmarker, segmenter] = await Promise.all([getFaceLandmarker(), getSelfieSegmenter()]);

  const lmRes = landmarker.detect(canvas);
  const face = lmRes.faceLandmarks?.[0];
  if (!face || face.length < 430) {
    return {
      visionResult: {
        ok: false,
        skinLab: null,
        rois: [],
        gains: [1, 1, 1],
        qualityIssues: ['insufficient_skin_pixels'],
        featureVector: null,
      },
      landmarks: null,
    };
  }

  let segMask: Uint8Array | undefined;
  if (segmenter) {
    try {
      const segRes = segmenter.segment(canvas);
      if (segRes.categoryMask) {
        segMask = new Uint8Array(segRes.categoryMask.getAsUint8Array());
        segRes.categoryMask.close();
      }
    } catch {
      // Fallback to 4-ROI outlier rejection if segmentation fails
    }
  }

  const landmarks: Point2D[] = face.map((pt) => ({ x: pt.x, y: pt.y }));
  const visionResult = analyzeFacePixels(
    { data: imageData.data, width: canvas.width, height: canvas.height },
    landmarks,
    segMask
  );

  return { visionResult, landmarks };
}

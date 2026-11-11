export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface Lab {
  L: number;
  a: number;
  b: number;
}

export type Undertone = 'warm' | 'cool' | 'neutral';
export type MonkLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type QuizAnswer = -1 | 0 | 1;
export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type OverrideMode = 'none' | 'lightness_only' | 'replace_all';
export type RoiName = 'forehead' | 'leftCheek' | 'rightCheek' | 'chin';

export const enum SegmentationClass {
  Background = 0,
  Hair = 1,
  BodySkin = 2,
  FaceSkin = 3,
  Clothes = 4,
  Accessories = 5,
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RoiSample {
  name: RoiName;
  lab: Lab;
  pixelCount: number;
  rejected: boolean;
  deltaEFromMedian: number;
}

export type QualityIssue =
  'too_dark' | 'too_bright' | 'strong_color_cast' | 'insufficient_skin_pixels';

export interface VisionAnalysisResult {
  ok: boolean;
  skinLab: Lab | null;
  rois: RoiSample[];
  gains: [number, number, number];
  qualityIssues: QualityIssue[];
  featureVector: SkinFeatureVector | null;
}

export interface SkinFeatureVector {
  schemaVersion: '1.0';
  aggregatedLab: Lab;
  itaAngleDeg: number;
  hueAngleDeg: number;
  chromaCab: number;
  neutralBaselineDeltaH: number;
  knnUndertoneScore?: number;
  roiDispersionDeltaE: number;
  validRoiCount: number;
  whiteBalanceGains: [number, number, number];
  scleraReferenceValid: boolean;
  ambientLuminanceMean: number;
  rois: RoiSample[];
}

export interface AnalyzeSkinRequest {
  features: SkinFeatureVector | null;
  quizAnswers: QuizAnswer[];
  manualMonkLevel?: MonkLevel;
  overrideMode?: OverrideMode;
  hasQualityWarning?: boolean;
  userConsentGranted?: boolean;
  skinPatchesBase64?: string[];
}

export interface AnalysisOutput {
  skinLab: Lab;
  monkLevel: MonkLevel;
  itaAngle: number;
  sImg: number | null;
  sQuiz: number;
  sTotal: number;
  undertone: Undertone;
  confidence: ConfidenceLevel;
  hasConflict: boolean;
  probabilities?: Record<Undertone, number>;
  modelId: string;
}

export interface FoundationShade {
  id: string;
  brand: string;
  product: string;
  name: string;
  specific: string;
  hex: string;
  lab: Lab;
  undertone: Undertone;
  monkLevel: MonkLevel;
  availableInTH: boolean;
  url: string;
}

export interface FoundationMatch {
  shade: FoundationShade;
  deltaE: number;
  deltaEEff: number;
  matchPercent: number;
}

export interface ColorSwatch {
  hex: string;
  nameTh: string;
  nameEn: string;
}

export interface CategoryPalette {
  recommended: ColorSwatch[];
  avoid: ColorSwatch[];
}

export interface MakeupPalette {
  undertone: Undertone;
  depthGroup: 'light' | 'medium' | 'deep';
  lip: CategoryPalette;
  blush: CategoryPalette;
  eyeshadow: CategoryPalette;
}

export interface WhiteBalanceStrategy {
  readonly id: string;
  computeGains(
    pixels: Uint8ClampedArray,
    scleraPixels?: RGB[],
    segMask?: Uint8Array
  ): [number, number, number];
}

export interface SkinAnalyzer {
  readonly id: string;
  readonly requiresImageUpload: boolean;
  analyze(req: AnalyzeSkinRequest): Promise<AnalysisOutput>;
}

export interface ProductMatcher {
  readonly id: string;
  matchFoundations(
    skinLab: Lab,
    undertone: Undertone,
    options?: { thOnly?: boolean; limit?: number }
  ): Promise<FoundationMatch[]>;
}

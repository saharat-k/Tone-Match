import type {
  AnalysisOutput,
  AnalyzeSkinRequest,
  ConfidenceLevel,
  FoundationShade,
  Lab,
  MonkLevel,
  QuizAnswer,
  SkinAnalyzer,
  Undertone,
} from './contracts';
import { MONK_SCALE, calcItaAngle, nearestMonkLevel, scoreImageUndertone } from './color';
import { StaticJsonMatcher, computeKnnUndertoneScore } from './shades';

export interface QuizQuestionDef {
  id: 'veins' | 'jewelry' | 'white_shirt' | 'bare_lip_top';
  titleTh: string;
  titleEn: string;
  options: ReadonlyArray<{
    value: QuizAnswer;
    labelTh: string;
    labelEn: string;
  }>;
}

export const UNDERTONE_QUIZ_QUESTIONS: ReadonlyArray<QuizQuestionDef> = [
  {
    id: 'veins',
    titleTh: '1. สีเส้นเลือดบริเวณข้อมือด้านในเมื่อดูในแสงธรรมชาติเป็นสีใด?',
    titleEn: '1. What color are the veins on your inner wrist in natural daylight?',
    options: [
      { value: 1, labelTh: 'เขียว หรือ เขียวมะกอก', labelEn: 'Green or Olive' },
      { value: -1, labelTh: 'น้ำเงิน หรือ ม่วง', labelEn: 'Blue or Purple' },
      { value: 0, labelTh: 'เห็นทั้งสองสีพอ ๆ กัน / ไม่แน่ใจ', labelEn: 'Both equally / Not sure' },
    ],
  },
  {
    id: 'jewelry',
    titleTh: '2. เครื่องประดับสีใดเมื่อทาบผิวแล้วทำให้ผิวดูสว่างผ่อง ไม่หมอง?',
    titleEn: '2. Which jewelry metal makes your skin look brighter and more radiant?',
    options: [
      { value: 1, labelTh: 'เครื่องประดับสีทอง (Gold)', labelEn: 'Yellow Gold' },
      { value: -1, labelTh: 'เครื่องประดับสีเงิน / ทองคำขาว (Silver)', labelEn: 'Silver / Platinum' },
      { value: 0, labelTh: 'ใส่ขึ้นทั้งคู่พอกัน / ไม่แน่ใจ', labelEn: 'Both look equally good / Not sure' },
    ],
  },
  {
    id: 'white_shirt',
    titleTh: '3. เสื้อสีขาวเฉดใดที่ใส่แล้วใบหน้าดูสดใสกว่า?',
    titleEn: '3. Which shade of white clothing flatters your bare face more?',
    options: [
      {
        value: 1,
        labelTh: 'ขาวครีม / ขาวงาช้าง (Ivory / Cream)',
        labelEn: 'Cream / Off-white / Ivory',
      },
      { value: -1, labelTh: 'ขาวบริสุทธิ์โอโม่ (Pure Crisp White)', labelEn: 'Pure Crisp White' },
      { value: 0, labelTh: 'ไม่ต่างกัน / ไม่แน่ใจ', labelEn: 'No difference / Not sure' },
    ],
  },
  {
    id: 'bare_lip_top',
    titleTh: '4. ตอนหน้าสด สีลิปสติกหรือเสื้อโทนใดที่ทา/ใส่แล้วหน้าดูมีชีวิตชีวากว่า?',
    titleEn: '4. On a bare face, which lip or top color family brightens your complexion more?',
    options: [
      { value: 1, labelTh: 'ส้มพีช / คอรัล / ส้มอิฐ', labelEn: 'Peach / Coral / Terracotta' },
      { value: -1, labelTh: 'ชมพูตุ่น / โรส / เบอร์รี่', labelEn: 'Cool Rose / Berry / Mauve' },
      { value: 0, labelTh: 'ได้ทั้งสองโทน / ไม่แน่ใจ', labelEn: 'Both / Not sure' },
    ],
  },
];

function classifyScore(sTotal: number): Undertone {
  if (sTotal >= 0.2) return 'warm';
  if (sTotal <= -0.2) return 'cool';
  return 'neutral';
}

export function computeAnalysis(
  input: AnalyzeSkinRequest,
  options?: { useKnn?: boolean; modelId?: string }
): AnalysisOutput {
  const useKnn = options?.useKnn ?? true;
  const modelId = options?.modelId ?? (useKnn ? 'hybrid-zero-training-knn-v1' : 'color-science-v1');

  const quizList = input.quizAnswers.length > 0 ? input.quizAnswers : [0, 0, 0, 0];
  const sQuiz = Number(
    (quizList.reduce((acc: number, v) => acc + v, 0) / quizList.length).toFixed(3)
  );

  const overrideMode = input.overrideMode ?? 'none';
  const manualMonk = input.manualMonkLevel;

  let skinLab: Lab;
  let monkLevel: MonkLevel;
  let sImg: number | null;

  if (!input.features || overrideMode === 'replace_all') {
    const pickedLevel: MonkLevel = manualMonk ?? 5;
    const swatch = MONK_SCALE.find((m) => m.level === pickedLevel) ?? MONK_SCALE[4];
    skinLab = { ...swatch.lab };
    monkLevel = pickedLevel;
    sImg = null;
  } else if (overrideMode === 'lightness_only' && manualMonk) {
    const swatch = MONK_SCALE.find((m) => m.level === manualMonk) ?? MONK_SCALE[4];
    // Preserve captured chromaticity a*, b* while adopting selected Monk L*
    skinLab = {
      L: swatch.lab.L,
      a: input.features.aggregatedLab.a,
      b: input.features.aggregatedLab.b,
    };
    monkLevel = manualMonk;
    // Recompute hue score against the new L* neutral baseline
    const recomputedHueScore = scoreImageUndertone(skinLab);
    const knnPart =
      useKnn && typeof input.features.knnUndertoneScore === 'number'
        ? input.features.knnUndertoneScore
        : recomputedHueScore;
    sImg = Number((0.5 * recomputedHueScore + 0.5 * knnPart).toFixed(3));
  } else {
    skinLab = { ...input.features.aggregatedLab };
    monkLevel = manualMonk ?? nearestMonkLevel(skinLab).level;
    const hueScore = scoreImageUndertone(skinLab);
    const knnPart =
      useKnn && typeof input.features.knnUndertoneScore === 'number'
        ? input.features.knnUndertoneScore
        : hueScore;
    sImg = Number((0.5 * hueScore + 0.5 * knnPart).toFixed(3));
  }

  const sTotal = sImg === null ? sQuiz : Number((0.6 * sImg + 0.4 * sQuiz).toFixed(3));

  const undertone = classifyScore(sTotal);
  const hasConflict = sImg !== null && Math.abs(sImg - sQuiz) > 0.8;

  let confidence: ConfidenceLevel;
  if (hasConflict || input.hasQualityWarning) {
    confidence = 'low';
  } else if (
    sImg !== null &&
    sImg * sQuiz >= 0 &&
    Math.abs(sTotal) >= 0.35 &&
    overrideMode === 'none'
  ) {
    confidence = 'high';
  } else {
    confidence = 'medium';
  }

  return {
    skinLab,
    monkLevel,
    itaAngle: Number(calcItaAngle(skinLab).toFixed(1)),
    sImg,
    sQuiz,
    sTotal,
    undertone,
    confidence,
    hasConflict,
    modelId,
  };
}

export class HybridZeroTrainingAnalyzer implements SkinAnalyzer {
  readonly id = 'hybrid-zero-training-knn-v1';
  readonly requiresImageUpload = false;
  private preloadedShades: FoundationShade[] | null;

  constructor(preloadedShades?: FoundationShade[]) {
    this.preloadedShades = preloadedShades ?? null;
  }

  async analyze(req: AnalyzeSkinRequest): Promise<AnalysisOutput> {
    let enrichedReq = req;
    const isLightnessOverride =
      req.overrideMode === 'lightness_only' && typeof req.manualMonkLevel === 'number';
    if (
      req.features &&
      (typeof req.features.knnUndertoneScore !== 'number' || isLightnessOverride)
    ) {
      try {
        const shades = this.preloadedShades ?? (await new StaticJsonMatcher().loadShades());
        if (shades.length > 0) {
          let targetLab = req.features.aggregatedLab;
          if (isLightnessOverride) {
            const swatch = MONK_SCALE.find((m) => m.level === req.manualMonkLevel);
            if (swatch) {
              targetLab = {
                L: swatch.lab.L,
                a: req.features.aggregatedLab.a,
                b: req.features.aggregatedLab.b,
              };
            }
          }
          const knn = computeKnnUndertoneScore(targetLab, shades, 15);
          enrichedReq = {
            ...req,
            features: {
              ...req.features,
              knnUndertoneScore: knn.score,
            },
          };
        }
      } catch {
        // Fallback to pure hue angle if shades.json is unavailable in test environment
      }
    }
    return computeAnalysis(enrichedReq, {
      useKnn: true,
      modelId: this.id,
    });
  }
}

export class ColorScienceOnlyAnalyzer implements SkinAnalyzer {
  readonly id = 'color-science-v1';
  readonly requiresImageUpload = false;

  async analyze(req: AnalyzeSkinRequest): Promise<AnalysisOutput> {
    return computeAnalysis(req, {
      useKnn: false,
      modelId: this.id,
    });
  }
}

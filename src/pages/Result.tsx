import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type {
  AnalysisOutput,
  AnalyzeSkinRequest,
  FoundationMatch,
  MonkLevel,
  OverrideMode,
} from '../lib/contracts';
import { createProductMatcher, createSkinAnalyzer } from '../lib/adapters/remoteApi';
import { MONK_SCALE } from '../lib/color';
import { useI18n } from '../lib/i18n';
import { getPaletteForProfile } from '../lib/palettes';
import { clearSession, loadSession, saveSession } from '../lib/storage';
import { FoundationMatchesList } from '../components/FoundationMatchesList';
import { ColorPaletteDisplay } from '../components/ColorPaletteDisplay';
import { OverrideMonkModal } from '../components/OverrideMonkModal';

export function Result() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [session, setSession] = useState<AnalyzeSkinRequest | null>(() => loadSession());
  const [analysis, setAnalysis] = useState<AnalysisOutput | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [matches, setMatches] = useState<FoundationMatch[]>([]);
  const [thOnly, setThOnly] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [selectedMonk, setSelectedMonk] = useState<MonkLevel>(4);
  const [selectedOverrideMode, setSelectedOverrideMode] = useState<OverrideMode>('lightness_only');

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    const analyzer = createSkinAnalyzer();
    analyzer
      .analyze(session)
      .then((out) => {
        if (cancelled) return;
        setAnalysis(out);
        setSelectedMonk(out.monkLevel);
      })
      .catch((err) => {
        if (!cancelled) {
          setAnalysisError(err instanceof Error ? err.message : 'Analysis failed');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    if (!analysis) return;
    let cancelled = false;
    const matcher = createProductMatcher();
    matcher
      .matchFoundations(analysis.skinLab, analysis.undertone, {
        thOnly,
        limit: 5,
      })
      .then((list) => {
        if (!cancelled) setMatches(list);
      })
      .catch(() => {
        if (!cancelled) setMatches([]);
      });
    return () => {
      cancelled = true;
    };
  }, [analysis, thOnly]);

  if (!session) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-4">
        <h1 className="text-xl font-bold text-stone-900">
          {t('ยังไม่มีข้อมูลการวิเคราะห์ในเซสชันนี้', 'No Analysis Found in Current Session')}
        </h1>
        <p className="text-sm text-stone-600">
          {t(
            'กรุณาเริ่มถ่ายภาพหรือทำแบบสอบถามเพื่อดูผลลัพธ์',
            'Please take a photo or complete the undertone quiz first.'
          )}
        </p>
        <Link
          to="/analyze"
          className="inline-block rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          {t('ไปหน้าวิเคราะห์สีผิว', 'Go to Analysis')}
        </Link>
      </div>
    );
  }

  if (analysisError) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center space-y-4">
        <h1 className="text-xl font-bold text-rose-900">
          {t('เกิดข้อผิดพลาดในการประมวลผล', 'Analysis Processing Error')}
        </h1>
        <p className="text-xs text-rose-700">{analysisError}</p>
        <Link
          to="/analyze"
          className="inline-block rounded-xl bg-rose-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-rose-800 transition"
        >
          {t('ลองใหม่อีกครั้ง', 'Try Again')}
        </Link>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent" />
      </div>
    );
  }

  const monkSwatch = MONK_SCALE.find((m) => m.level === analysis.monkLevel) ?? MONK_SCALE[4];
  const palette = getPaletteForProfile(analysis.undertone, analysis.monkLevel);

  const undertoneLabel =
    analysis.undertone === 'warm'
      ? t('Warm (โทนอุ่น / เหลืองทอง)', 'Warm (Golden / Yellow / Peach)')
      : analysis.undertone === 'cool'
        ? t('Cool (โทนเย็น / ชมพู)', 'Cool (Rosy / Pink / Red)')
        : t('Neutral (โทนกลางสมดุล)', 'Neutral (Balanced)');

  const confidenceLabel =
    analysis.confidence === 'high'
      ? t('สูง (ภาพและแบบสอบถามสอดคล้องกัน)', 'High (Image & Quiz agree)')
      : analysis.confidence === 'medium'
        ? t('ปานกลาง', 'Medium')
        : t(
            'ต่ำ (สัญญาณภาพและแบบสอบถามชี้คนละทาง หรือแสงไม่สม่ำเสมอ)',
            'Low (Image & Quiz conflict or lighting cast)'
          );

  const applyManualOverride = () => {
    const updated: AnalyzeSkinRequest = {
      ...session,
      manualMonkLevel: selectedMonk,
      overrideMode: session.features ? selectedOverrideMode : 'replace_all',
    };
    saveSession(updated);
    setSession(updated);
    setShowOverrideModal(false);
  };

  return (
    <div className="space-y-8">
      {/* Summary Header Card */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="h-16 w-16 rounded-2xl border border-black/15 shadow-inner shrink-0"
              style={{ backgroundColor: monkSwatch.hex }}
            />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t('ผลการวิเคราะห์สีผิวของคุณ', 'Your Skin Tone Profile')}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-stone-900">
                Monk {analysis.monkLevel} · {undertoneLabel}
              </h1>
              <div className="text-xs text-stone-600 mt-1">
                {t('ความมั่นใจ:', 'Confidence:')}{' '}
                <span className="font-semibold">{confidenceLabel}</span> · ITA° ={' '}
                {analysis.itaAngle}° · Model:{' '}
                <code className="text-[11px]">{analysis.modelId}</code>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowOverrideModal(!showOverrideModal)}
              className="rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 transition"
            >
              ⚙️ {t('สีผิวไม่ตรง? ปรับเฉดเอง', 'Not right? Adjust Shade')}
            </button>
            <button
              type="button"
              onClick={() => {
                clearSession();
                navigate('/analyze');
              }}
              className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 transition"
            >
              {t('เริ่มใหม่', 'Start Over')}
            </button>
          </div>
        </div>

        {analysis.hasConflict && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950">
            ⚠️{' '}
            {t(
              `สัญญาณจากภาพถ่าย (${analysis.sImg}) และแบบสอบถาม (${analysis.sQuiz}) ชี้ไปคนละฝั่ง ระบบคำนวณคะแนนถ่วงน้ำหนักรวมได้ ${analysis.sTotal} แต่ลดระดับความมั่นใจเป็น "ต่ำ" แนะนำให้ลองถ่ายใหม่ในแสงธรรมชาติหรือปรับโหมดด้านล่าง`,
              `Image score (${analysis.sImg}) and quiz score (${analysis.sQuiz}) point in opposite directions. Weighted total is ${analysis.sTotal} with Low confidence.`
            )}
          </div>
        )}

        <OverrideMonkModal
          open={showOverrideModal}
          selectedMonk={selectedMonk}
          onSelectMonk={setSelectedMonk}
          selectedOverrideMode={selectedOverrideMode}
          onSelectOverrideMode={setSelectedOverrideMode}
          hasFeatures={Boolean(session.features)}
          onApply={applyManualOverride}
          onClose={() => setShowOverrideModal(false)}
        />
      </section>

      {/* Foundation Recommendations Component */}
      <FoundationMatchesList matches={matches} thOnly={thOnly} onToggleThOnly={setThOnly} />

      {/* Makeup Color Palettes Component */}
      <ColorPaletteDisplay undertone={analysis.undertone} palette={palette} />

      <p className="text-center text-xs text-stone-500">
        ⓘ{' '}
        {t(
          'หมายเหตุ: ค่าสีรองพื้นมาจากภาพตัวอย่างสีของแบรนด์ และกล้องแต่ละรุ่นอาจให้สีต่างกัน แนะนำให้ใช้เป็นแนวทางเบื้องต้นก่อนลองที่เคาน์เตอร์',
          'Note: Foundation hex values are derived from digital brand swatches and camera lighting varies. Use as a starting guide.'
        )}
      </p>
    </div>
  );
}

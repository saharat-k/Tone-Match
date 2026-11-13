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
import { LiquidEther } from '../components/LiquidEther';
import { CompareSlider } from '../components/CompareSlider';
import { getUndertoneFluidPalette } from '../lib/fluid';

export function Result() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [session, setSession] = useState<AnalyzeSkinRequest | null>(() => loadSession());
  const [analysis, setAnalysis] = useState<AnalysisOutput | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [matches, setMatches] = useState<FoundationMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<FoundationMatch | null>(null);
  const [thOnly, setThOnly] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [selectedMonk, setSelectedMonk] = useState<MonkLevel>(4);
  const [selectedOverrideMode, setSelectedOverrideMode] = useState<OverrideMode>('lightness_only');
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [enableFluid, setEnableFluid] = useState(true);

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
        if (cancelled) return;
        setMatches(list);
        if (list.length > 0 && !selectedMatch) {
          setSelectedMatch(list[0]);
        }
      })
      .catch(() => {
        if (!cancelled) setMatches([]);
      });
    return () => {
      cancelled = true;
    };
  }, [analysis, thOnly, selectedMatch]);

  if (!session) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl glass-card p-8 sm:p-10 text-center space-y-4 shadow-studio">
        <div className="text-3xl">🌸</div>
        <h1 className="font-display text-xl font-bold text-obsidian-900">
          {t('ยังไม่พบข้อมูลการวิเคราะห์ในเซสชันนี้', 'No Analysis Record Found in Current Session')}
        </h1>
        <p className="text-xs sm:text-sm text-obsidian-500">
          {t(
            'กรุณาเริ่มการวิเคราะห์ด้วยการถ่ายภาพหรือทำแบบสอบถามเพื่อดูผลลัพธ์สีผิวของคุณ',
            'Please start by uploading a face photo or completing the undertone quiz.'
          )}
        </p>
        <div className="pt-2">
          <Link
            to="/analyze"
            className="inline-flex items-center gap-2 rounded-full bg-obsidian-900 px-7 py-3 text-sm font-semibold text-white shadow-md hover:bg-obsidian-800 transition"
          >
            <span>✨</span>
            <span>{t('ไปห้องวิเคราะห์สีผิว', 'Go to Shade Studio')}</span>
          </Link>
        </div>
      </div>
    );
  }

  if (analysisError) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl border border-rose-quartz-300 bg-rose-quartz-50/80 p-8 text-center space-y-4 shadow-studio">
        <h1 className="font-display text-xl font-bold text-rose-quartz-800">
          {t('เกิดข้อผิดพลาดในการประมวลผล', 'Analysis Processing Error')}
        </h1>
        <p className="text-xs text-rose-quartz-600">{analysisError}</p>
        <Link
          to="/analyze"
          className="inline-block rounded-full bg-obsidian-900 px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-obsidian-800 transition"
        >
          {t('ลองใหม่อีกครั้ง', 'Try Again')}
        </Link>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-quartz-500 border-t-transparent" />
        <span className="text-xs font-medium text-obsidian-500">
          {t('กำลังคำนวณ CIELAB และจับคู่รองพื้น...', 'Computing CIELAB & Matching Foundation Shades...')}
        </span>
      </div>
    );
  }

  const monkSwatch = MONK_SCALE.find((m) => m.level === analysis.monkLevel) ?? MONK_SCALE[3];
  const palette = getPaletteForProfile(analysis.undertone, analysis.monkLevel);
  const fluidPalette = getUndertoneFluidPalette(analysis.undertone, analysis.monkLevel);

  const undertoneLabel =
    analysis.undertone === 'warm'
      ? t('Warm Tone (โทนอุ่น / ผิวสองสี / โทนทอง)', 'Warm Tone (Golden / Yellow / Peach)')
      : analysis.undertone === 'cool'
        ? t('Cool Tone (โทนเย็น / โรส / ชมพู)', 'Cool Tone (Rosy / Pink / Red)')
        : t('Neutral Tone (โทนธรรมชาติ / สมดุล)', 'Neutral Tone (Balanced)');

  const confidenceLabel =
    analysis.confidence === 'high'
      ? t('สูง (ภาพถ่ายและแบบสอบถามสอดคล้องกัน)', 'High (Image & Quiz agree)')
      : analysis.confidence === 'medium'
        ? t('ปานกลาง', 'Medium')
        : t('ต่ำ (สัญญาณภาพและแบบสอบถามชี้คนละทาง หรือแสงมีแสงเพี้ยน)', 'Low (Image & Quiz diverge)');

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

  const handleCopySummary = () => {
    const topMatch = selectedMatch ?? matches[0];
    const summaryText = `ToneMatch Personal Beauty Passport:
Skin Depth: Monk Scale MST ${analysis.monkLevel} (${monkSwatch.hex})
Undertone: ${analysis.undertone.toUpperCase()}
ITA°: ${analysis.itaAngle}°
CIELAB: L*=${analysis.skinLab.L}, a*=${analysis.skinLab.a}, b*=${analysis.skinLab.b}
Top Match: ${topMatch ? `${topMatch.shade.brand} ${topMatch.shade.product} (${topMatch.shade.name}) - ${topMatch.matchPercent}% match` : 'N/A'}`;

    navigator.clipboard?.writeText(summaryText).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  };

  const currentFoundationHex = selectedMatch?.shade.hex ?? matches[0]?.shade.hex ?? '#eadaba';

  return (
    <div className="space-y-10">
      {/* Personal Color Passport Header Card with Undertone Fluid Simulation */}
      <section className="relative overflow-hidden rounded-3xl glass-card border border-white/80 p-6 sm:p-10 shadow-glass-float space-y-6">
        {/* Dynamic Undertone Fluid Canvas */}
        {enableFluid && (
          <div className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply overflow-hidden rounded-3xl transition-opacity duration-700">
            <LiquidEther
              colors={fluidPalette}
              mouseForce={20}
              cursorSize={110}
              resolution={0.42}
              autoDemo={true}
              autoSpeed={0.3}
            />
          </div>
        )}

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-pearl-200">
          <div className="flex items-start sm:items-center gap-5">
            {/* Skin Swatch Disc */}
            <div className="relative shrink-0">
              <div
                className="h-20 w-20 sm:h-24 sm:w-24 rounded-3xl border-2 border-white shadow-studio flex items-center justify-center transition-transform hover:scale-105"
                style={{ backgroundColor: monkSwatch.hex }}
              />
              <span className="absolute -bottom-1.5 -right-1.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-obsidian-900 shadow-2xs border border-pearl-200">
                MST {analysis.monkLevel}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-rose-quartz-100 px-3 py-0.5 text-[11px] font-bold text-rose-quartz-800 tracking-wider uppercase border border-rose-quartz-200">
                  🌸 Personal Beauty Passport
                </span>
                <span className="text-[11px] text-obsidian-400 font-mono">{monkSwatch.hex}</span>

                <button
                  type="button"
                  onClick={() => setEnableFluid(!enableFluid)}
                  className="rounded-full border border-pearl-200 bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-obsidian-700 hover:text-obsidian-900 transition cursor-pointer"
                  title="Toggle Fluid Background"
                >
                  {enableFluid ? '✨ Fluid ON' : '○ Fluid OFF'}
                </button>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-obsidian-900">
                {undertoneLabel}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-obsidian-700">
                <span>
                  {t('ระดับความสว่าง:', 'Depth:')}{' '}
                  <strong className="text-obsidian-900">Monk Scale #{analysis.monkLevel}</strong>
                </span>
                <span>•</span>
                <span>
                  {t('ความมั่นใจ:', 'Confidence:')}{' '}
                  <span className="font-semibold text-sage-600">{confidenceLabel}</span>
                </span>
                <span>•</span>
                <span className="font-mono text-[11px] text-obsidian-400">
                  ITA° = {analysis.itaAngle}°
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
            <button
              type="button"
              onClick={handleCopySummary}
              className="rounded-full border border-obsidian-200 bg-white px-4 py-2 text-xs font-semibold text-obsidian-900 shadow-2xs hover:border-obsidian-900 transition cursor-pointer active:scale-95"
            >
              {copyFeedback ? '✓ Copied! ✨' : '📋 ' + t('คัดลอกสรุปผล', 'Copy Summary')}
            </button>
            <button
              type="button"
              onClick={() => setShowOverrideModal(!showOverrideModal)}
              className="rounded-full border border-obsidian-200 bg-white px-4 py-2 text-xs font-semibold text-obsidian-900 hover:border-obsidian-900 transition cursor-pointer active:scale-95"
            >
              ⚙️ {t('ปรับเฉดสีผิวเอง', 'Adjust Shade')}
            </button>
            <button
              type="button"
              onClick={() => {
                clearSession();
                navigate('/analyze');
              }}
              className="rounded-full border border-obsidian-200 bg-white/80 px-3.5 py-2 text-xs font-medium text-obsidian-700 hover:border-obsidian-900 hover:text-obsidian-900 transition cursor-pointer"
            >
              {t('เริ่มใหม่', 'Start Over')}
            </button>
          </div>
        </div>

        {/* Embedded Live Drag-to-Compare Section */}
        <div className="relative z-10 space-y-3 pt-2">
          <div className="flex items-center justify-between text-xs text-obsidian-700">
            <span className="font-semibold flex items-center gap-2">
              <span>🔍</span>
              <span>
                {t(
                  'เปรียบเทียบเฉดสีจริงกับรองพื้นที่เลือก (Drag to Compare):',
                  'Compare Skin with Foundation:'
                )}
              </span>
            </span>
            <span className="font-mono text-obsidian-500">
              {selectedMatch?.shade.brand} {selectedMatch?.shade.name}
            </span>
          </div>

          <CompareSlider
            leftColor={monkSwatch.hex}
            rightColor={currentFoundationHex}
            leftLabel={`Skin MST ${analysis.monkLevel}`}
            rightLabel={selectedMatch?.shade.name || 'Foundation'}
            className="h-44 sm:h-52"
          />
        </div>

        {/* Quality Conflict Notice if any */}
        {analysis.hasConflict && (
          <div className="relative z-10 rounded-2xl bg-rose-quartz-50 border border-rose-quartz-200 p-4 text-xs text-rose-quartz-800 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <span>⚠️</span>
              <span>
                {t(
                  'ข้อสังเกต: สัญญาณจากภาพถ่ายและแบบสอบถามชี้ไปคนละฝั่ง',
                  'Notice: Image colorimetry and quiz answers diverge'
                )}
              </span>
            </div>
            <p className="leading-relaxed">
              {t(
                `ระบบได้ถ่วงน้ำหนักรวมได้คะแนนรวม ${analysis.sTotal} แต่ปรับระดับความมั่นใจเป็น "ต่ำ" เพื่อความแม่นยำ แนะนำให้ลองปรับเฉดผิวด้วยตนเองที่ปุ่มด้านบน`,
                `Combined score is ${analysis.sTotal}. You can fine-tune your Monk level anytime via the Adjust Shade button.`
              )}
            </p>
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

      {/* Foundation Recommendations Section */}
      <FoundationMatchesList
        matches={matches}
        thOnly={thOnly}
        onToggleThOnly={setThOnly}
        selectedShadeId={selectedMatch?.shade.id}
        onSelectShade={(m) => setSelectedMatch(m)}
      />

      {/* Curated Makeup Compact Pan Section */}
      <ColorPaletteDisplay undertone={analysis.undertone} palette={palette} />

      {/* Advisory Note */}
      <div className="rounded-2xl border border-pearl-200 bg-white/70 backdrop-blur-md p-4 text-center text-xs text-obsidian-500 max-w-2xl mx-auto space-y-1">
        <div>
          ⓘ{' '}
          {t(
            'หมายเหตุทางวิทยาศาสตร์สี: ค่าสีของรองพื้นมาจากสวอตช์ดิจิทัลอย่างเป็นทางการของแบรนด์ และการแสดงผลหน้าจอหรือแสงของกล้องอาจทำให้เฉดสีคลาดเคลื่อนเล็กน้อย',
            'Color science note: Foundation swatches represent official digital shade data. Real-life lighting and oxidation may slightly alter appearance.'
          )}
        </div>
        <div className="text-[11px] text-obsidian-400">
          {t(
            'แนะนำให้ใช้ผลลัพธ์นี้เป็นแนวทางก่อนไปทดสอบจริงที่เคาน์เตอร์แบรนด์',
            'Use as a guided reference before testing at beauty counters.'
          )}
        </div>
      </div>
    </div>
  );
}

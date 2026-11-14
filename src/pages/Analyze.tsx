import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import type {
  MonkLevel,
  QuizAnswer,
  SkinFeatureVector,
  QualityIssue,
  AnalysisOutput,
  FoundationMatch,
} from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { detectAndAnalyzeImageElement } from '../lib/mediapipe';
import { saveSession } from '../lib/storage';
import { revokeBlobUrl, stopMediaStream } from '../lib/cleanup';
import { CameraCapture } from '../components/CameraCapture';
import { MonkScalePicker } from '../components/MonkScalePicker';
import { UndertoneQuiz } from '../components/UndertoneQuiz';
import { QualityWarningBanner } from '../components/QualityWarningBanner';
import { CompareSlider } from '../components/CompareSlider';
import { FoundationMatchesList } from '../components/FoundationMatchesList';
import { SpectralScanOverlay } from '../components/SpectralScanOverlay';
import { StudioIcon } from '../components/icons/StudioIcons';
import { MONK_SCALE } from '../lib/color';
import { createSkinAnalyzer, createProductMatcher } from '../lib/adapters/remoteApi';

export function Analyze() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<'input' | 'preview'>('input');
  const [useManualMode, setUseManualMode] = useState(searchParams.get('mode') === 'manual');
  const initialMstParam = Number(searchParams.get('mst'));
  const [manualMonk, setManualMonk] = useState<MonkLevel>(
    initialMstParam >= 1 && initialMstParam <= 10 ? (initialMstParam as MonkLevel) : 4
  );
  const [features, setFeatures] = useState<SkinFeatureVector | null>(null);
  const [qualityIssues, setQualityIssues] = useState<QualityIssue[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzingImg, setIsAnalyzingImg] = useState(false);
  const [imgError, setImgError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState<QuizAnswer[]>([0, 0, 0, 0]);

  // Live Dossier State
  const [liveAnalysis, setLiveAnalysis] = useState<AnalysisOutput | null>(null);
  const [liveMatches, setLiveMatches] = useState<FoundationMatch[]>([]);
  const [selectedFoundation, setSelectedFoundation] = useState<FoundationMatch | null>(null);
  const [thOnly, setThOnly] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      revokeBlobUrl(previewUrl);
    };
  }, [previewUrl]);

  // Re-calculate live analysis whenever inputs change
  useEffect(() => {
    let cancelled = false;
    const analyzer = createSkinAnalyzer();
    const req = {
      features: useManualMode ? null : features,
      quizAnswers,
      manualMonkLevel: manualMonk,
      overrideMode: useManualMode ? ('replace_all' as const) : ('none' as const),
      hasQualityWarning: qualityIssues.length > 0,
    };

    analyzer
      .analyze(req)
      .then((out) => {
        if (cancelled) return;
        setLiveAnalysis(out);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [features, quizAnswers, manualMonk, useManualMode, qualityIssues]);

  // Re-calculate matching foundation shades
  useEffect(() => {
    if (!liveAnalysis) return;
    let cancelled = false;
    const matcher = createProductMatcher();
    matcher
      .matchFoundations(liveAnalysis.skinLab, liveAnalysis.undertone, {
        thOnly,
        limit: 5,
      })
      .then((list) => {
        if (cancelled) return;
        setLiveMatches(list);
        setSelectedFoundation((prev) => {
          if (list.length === 0) return null;
          if (prev && list.some((m) => m.shade.id === prev.shade.id)) return prev;
          return list[0];
        });
      })
      .catch(() => {
        if (!cancelled) setLiveMatches([]);
      });

    return () => {
      cancelled = true;
    };
  }, [liveAnalysis, thOnly]);

  const startCamera = async () => {
    setImgError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setImgError(
        t(
          'ไม่สามารถเปิดกล้องได้ กรุณาอัปโหลดรูปภาพหรือเลือกเฉดผิวเองจาก Monk Scale',
          'Could not access camera. Please upload a photo or pick a Monk shade manually.'
        )
      );
    }
  };

  const processLoadedImage = async (imgEl: HTMLImageElement) => {
    setIsAnalyzingImg(true);
    setImgError(null);
    try {
      const { visionResult } = await detectAndAnalyzeImageElement(imgEl);
      setQualityIssues(visionResult.qualityIssues);
      if (!visionResult.ok || !visionResult.featureVector) {
        setFeatures(null);
        setImgError(
          t(
            'ตรวจไม่พบพื้นที่ผิวหน้าที่ชัดเจน (อาจมีหน้าม้า/แว่นตาบัง หรือแสงมืดเกินไป) กรุณาถ่ายใหม่หรือเลือกเฉดผิวเองด้านล่าง',
            'Could not detect clear facial skin regions (check bangs, glasses, or lighting). Please retake or pick your Monk shade manually below.'
          )
        );
      } else {
        setFeatures(visionResult.featureVector);
        setUseManualMode(false);
      }
    } catch {
      setImgError(
        t(
          'เกิดข้อผิดพลาดขณะโหลดโมเดลตรวจจับใบหน้า คุณสามารถเลือกเฉดผิวเองจาก Monk Scale เพื่อวิเคราะห์ต่อได้ทันที',
          'Error running face landmarker model. You can select your Monk shade manually below to continue.'
        )
      );
    } finally {
      setIsAnalyzingImg(false);
    }
  };

  const captureFromVideo = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    revokeBlobUrl(previewUrl);
    setPreviewUrl(dataUrl);
    const img = new Image();
    img.onload = () => processLoadedImage(img);
    img.src = dataUrl;
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    revokeBlobUrl(previewUrl);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    const img = new Image();
    img.onload = () => processLoadedImage(img);
    img.src = url;
  };

  const updateQuizAnswer = (idx: number, val: QuizAnswer) => {
    setQuizAnswers((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleSubmit = () => {
    saveSession({
      features: useManualMode ? null : features,
      quizAnswers,
      manualMonkLevel: manualMonk,
      overrideMode: useManualMode ? 'replace_all' : 'none',
      hasQualityWarning: qualityIssues.length > 0,
    });
    navigate('/result');
  };

  const isStandby = !features && !useManualMode;
  const currentMonkLevel = isStandby ? 4 : (liveAnalysis?.monkLevel ?? manualMonk);
  const currentSkinHex = MONK_SCALE.find((m) => m.level === currentMonkLevel)?.hex ?? '#eadaba';
  const currentFoundationHex =
    selectedFoundation?.shade.hex ?? liveMatches[0]?.shade.hex ?? '#e0c29f';

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Haute Parfumerie Atelier Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-pearl-200">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full chiseled-glass px-4 py-1 text-xs font-medium text-obsidian-800 shadow-2xs">
            <StudioIcon name="shield" className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-mono-telemetry text-[11px] font-semibold text-emerald-800">
              100% Client-Side Privacy
            </span>
            <span className="text-obsidian-300 font-light">/</span>
            <span className="text-obsidian-600">
              {t('ภาพถ่ายประมวลผลใน RAM ไร้การส่งขึ้นเซิร์ฟเวอร์', 'Zero Server Biometric Upload')}
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-obsidian-900 tracking-tight">
            {t('สตูดิโอวิเคราะห์สีผิวและอันเดอร์โทน', 'Personal Colorimetry & Shade Studio')}
          </h1>
          <p className="text-xs sm:text-sm text-obsidian-500 max-w-2xl leading-relaxed">
            {t(
              'ห้องปฏิบัติการมาตรวิทยาแสงระดับสูง สแกนโครงสร้างสีผิวด้วย MediaPipe และจัดอันดับเฉดรองพื้นด้วย CIEDE2000 ΔE₀₀',
              'Optical precision studio featuring face vision, CIELAB colorimetry, and counter foundation matching.'
            )}
          </p>
        </div>

        {/* Responsive Dual-Pane View Switcher */}
        <div className="flex lg:hidden rounded-full border border-obsidian-200 bg-white p-1 text-xs font-semibold shadow-2xs self-start">
          <button
            type="button"
            onClick={() => setActiveTab('input')}
            className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
              activeTab === 'input'
                ? 'bg-obsidian-900 text-white shadow-xs'
                : 'text-obsidian-700 hover:text-obsidian-900'
            }`}
          >
            {t('1. แผงควบคุมสตูดิโอ (Studio Controls)', '1. Studio Controls')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-obsidian-900 text-white shadow-xs'
                : 'text-obsidian-700 hover:text-obsidian-900'
            }`}
          >
            {t('2. บันทึกผลสด (Live Matches)', '2. Live Matches')}
          </button>
        </div>
      </div>

      {/* Side-by-Side Dual-Pane Workstation */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Pane: Studio Input Controls (6 cols) */}
        <div
          className={`lg:col-span-6 space-y-6 min-w-0 ${
            activeTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Optical Scanner Section */}
          <div className="chiseled-glass rounded-3xl p-6 sm:p-7 space-y-5 shadow-studio">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-pearl-200">
              <div className="flex items-center gap-2.5">
                <StudioIcon name="camera" className="w-4 h-4 text-obsidian-900" />
                <h2 className="font-serif font-bold text-lg text-obsidian-900">
                  {t('ตรวจจับสีผิวหน้า (Optical Vision)', 'Optical Face Scan')}
                </h2>
              </div>

              {/* Mode Switcher */}
              <div className="inline-flex rounded-full border border-obsidian-200 bg-white p-1 text-xs font-semibold self-start sm:self-auto shadow-2xs">
                <button
                  type="button"
                  onClick={() => setUseManualMode(false)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition cursor-pointer whitespace-nowrap ${
                    !useManualMode
                      ? 'bg-obsidian-900 text-white shadow-xs'
                      : 'text-obsidian-700 hover:text-obsidian-900'
                  }`}
                >
                  <StudioIcon name="camera" className="w-3.5 h-3.5" />
                  <span>{t('กล้อง / รูปถ่าย', 'Photo Scan')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUseManualMode(true)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition cursor-pointer whitespace-nowrap ${
                    useManualMode
                      ? 'bg-obsidian-900 text-white shadow-xs'
                      : 'text-obsidian-700 hover:text-obsidian-900'
                  }`}
                >
                  <StudioIcon name="palette" className="w-3.5 h-3.5" />
                  <span>{t('เลือก Monk เอง', 'Manual MST')}</span>
                </button>
              </div>
            </div>

            {!useManualMode ? (
              <div className="space-y-5">
                <CameraCapture
                  cameraActive={cameraActive}
                  videoRef={videoRef}
                  onStartCamera={startCamera}
                  onStopCamera={stopCamera}
                  onCapture={captureFromVideo}
                  onFileUpload={handleFileUpload}
                />

                {isAnalyzingImg && (
                  <div className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-pearl-100 text-xs text-obsidian-700 font-medium">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-obsidian-900 border-t-transparent" />
                    <span>
                      {t(
                        'กำลังประมวลผล MediaPipe Face Mesh 478 จุดและวิเคราะห์สีผิว...',
                        'Running MediaPipe 478 Landmarks & CIELAB Colorimetry...'
                      )}
                    </span>
                  </div>
                )}

                {imgError && (
                  <div className="p-4 rounded-2xl border border-rose-quartz-300 bg-rose-quartz-50/90 text-xs text-rose-quartz-800 space-y-2">
                    <p>{imgError}</p>
                    <button
                      type="button"
                      onClick={() => setUseManualMode(true)}
                      className="font-bold underline cursor-pointer"
                    >
                      {t(
                        'คลิกที่นี่เพื่อเลือกเฉดสีผิวเองจาก Monk Scale',
                        'Click here to pick your Monk shade manually'
                      )}
                    </button>
                  </div>
                )}

                {previewUrl && (
                  <div className="relative overflow-hidden rounded-2xl border border-pearl-200 bg-white p-3 flex items-center gap-4 shadow-sm">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-pearl-200">
                      <img
                        src={previewUrl}
                        alt="Captured Face"
                        className="h-full w-full object-cover"
                      />
                      <SpectralScanOverlay
                        landmarks={null}
                        rois={[
                          { name: 'Forehead', x: 0.35, y: 0.15, width: 0.3, height: 0.2 },
                          { name: 'Cheeks', x: 0.2, y: 0.45, width: 0.6, height: 0.25 },
                          { name: 'Chin', x: 0.4, y: 0.75, width: 0.2, height: 0.15 },
                        ]}
                        isScanning={isAnalyzingImg}
                      />
                    </div>
                    <div className="space-y-1 text-xs">
                      <span className="font-serif font-bold text-sm text-obsidian-900">
                        {t('ภาพใบหน้าสำหรับวิเคราะห์', 'Active Portrait Sample')}
                      </span>
                      <div className="text-obsidian-500 font-mono-telemetry text-[11px]">
                        {features
                          ? t(
                              'สกัดพิกเซลผิว 4 ตำแหน่งสำเร็จ (Forehead, Cheeks, Chin) ✓',
                              '4-ROI skin sampling calibrated ✓'
                            )
                          : t('กำลังรอการสกัดค่าสี...', 'Awaiting colorimetry...')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <MonkScalePicker
                  compact
                  selectedLevel={manualMonk}
                  onSelect={(lvl) => setManualMonk(lvl)}
                />
              </div>
            )}
          </div>

          {/* Quality Diagnostics Section */}
          <div className="chiseled-glass rounded-3xl p-5 sm:p-6 space-y-4 shadow-studio">
            <div className="flex items-center gap-2 text-obsidian-900 font-serif font-bold text-base">
              <StudioIcon name="sliders" className="w-4 h-4 text-obsidian-900" />
              <h3>{t('การวินิจฉัยคุณภาพแสง (Optical Quality Check)', 'Lighting & Image Quality')}</h3>
            </div>
            <QualityWarningBanner issues={qualityIssues} />
            {qualityIssues.length === 0 && (
              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-xs text-emerald-800 flex items-start gap-2.5">
                <span className="font-bold text-emerald-600">✓</span>
                <p>
                  {features
                    ? t(
                        'แสงสว่างและภาพถ่ายผ่านเกณฑ์ความแม่นยำสูง',
                        'Lighting passed studio-grade tolerance.'
                      )
                    : t(
                        'พร้อมสำหรับการสแกนแสงธรรมชาติหรือเลือกเฉด Monk Scale',
                        'Awaiting natural daylight capture or Monk Scale selection.'
                      )}
                </p>
              </div>
            )}
          </div>

          {/* Tactile Material Quiz Deck Section */}
          <div className="chiseled-glass rounded-3xl p-6 sm:p-7 space-y-4 shadow-studio">
            <div className="space-y-1 pb-3 border-b border-pearl-200">
              <div className="flex items-center gap-2">
                <StudioIcon name="palette" className="w-4 h-4 text-obsidian-900" />
                <h2 className="font-serif font-bold text-lg text-obsidian-900">
                  {t('แบบทดสอบสัมผัสวัสดุเพื่อยืนยันอันเดอร์โทน', 'Tactile Material Undertone Confirmation')}
                </h2>
              </div>
              <p className="text-xs text-obsidian-500">
                {t(
                  'จำลองปฏิกิริยาสะท้อนแสงของผิวต่อทองคำ เงิน และผ้าไหมจริงเพื่อคำนวณคะแนนผสมผสาน',
                  'Simulates optical light reflection on gold, silver, and silk swatches.'
                )}
              </p>
            </div>

            <UndertoneQuiz answers={quizAnswers} onChange={updateQuizAnswer} />

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-full bg-obsidian-950 px-7 py-3 text-xs tracking-wide font-semibold text-white shadow-studio hover:bg-obsidian-850 hover:shadow-studio-hover transition cursor-pointer active:scale-98"
              >
                <StudioIcon name="sparkles" className="w-4 h-4 text-atelier-gold" />
                <span>{t('บันทึกและเปิดดูสมุดผลลัพธ์ฉบับเต็ม', 'Open Full Beauty Dossier')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Pane: Live Pro Colorimetry & Matches Dossier (6 cols) */}
        <div
          className={`lg:col-span-6 space-y-6 ${
            activeTab === 'input' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Live Skin Tone & Colorimetry Card */}
          <div className="chiseled-glass rounded-3xl p-6 sm:p-7 space-y-6 shadow-studio">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-pearl-200">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${isStandby ? 'bg-amber-400' : 'bg-emerald-500'} animate-pulse`}
                />
                <h3 className="font-serif font-bold text-base text-obsidian-900 tracking-tight">
                  {t('บันทึกการวิเคราะห์มาตรวิทยา (Live Dossier)', 'Live Colorimetry Dossier')}
                </h3>
              </div>
              <span className="shrink-0 rounded-full border border-obsidian-200/80 bg-white/90 px-3 py-1 text-xs font-mono-telemetry font-semibold text-obsidian-800">
                {isStandby
                  ? 'STANDBY'
                  : `MST ${currentMonkLevel} / ${(liveAnalysis?.undertone || 'WARM').toUpperCase()}`}
              </span>
            </div>

            {/* Live Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-pearl-200 bg-white/60 p-3 space-y-1">
                <div className="text-[10px] uppercase font-mono-telemetry text-obsidian-400">
                  {t('ความสว่าง L*', 'Lightness L*')}
                </div>
                <div className="font-mono-telemetry text-base font-bold text-obsidian-900">
                  {isStandby ? 'STANDBY' : liveAnalysis?.skinLab.L.toFixed(1) || '—'}
                </div>
              </div>
              <div className="rounded-2xl border border-pearl-200 bg-white/60 p-3 space-y-1">
                <div className="text-[10px] uppercase font-mono-telemetry text-obsidian-400">
                  {t('องศา Typology ITA°', 'ITA Angle')}
                </div>
                <div className="font-mono-telemetry text-base font-bold text-obsidian-900">
                  {isStandby
                    ? 'STANDBY'
                    : liveAnalysis?.itaAngle != null
                      ? `${liveAnalysis.itaAngle > 0 ? '+' : ''}${liveAnalysis.itaAngle.toFixed(1)}°`
                      : '—'}
                </div>
              </div>
              <div className="rounded-2xl border border-pearl-200 bg-white/60 p-3 space-y-1">
                <div className="text-[10px] uppercase font-mono-telemetry text-obsidian-400">
                  {t('ความมั่นใจ', 'Confidence')}
                </div>
                <div className="font-mono-telemetry text-base font-bold text-emerald-600">
                  {isStandby
                    ? 'STANDBY'
                    : liveAnalysis?.confidence
                      ? liveAnalysis.confidence.toUpperCase()
                      : 'CALIBRATED'}
                </div>
              </div>
            </div>

            {/* Embedded Drag-to-Compare Slider */}
            <div className="space-y-2 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-obsidian-700">
                <span className="font-serif font-semibold text-obsidian-900">
                  {t('เปรียบเทียบสีผิวจริงกับรองพื้น (Drag to Compare):', 'Live Drag-to-Compare:')}
                </span>
                <span className="text-obsidian-500 font-mono-telemetry text-[11px]">
                  {selectedFoundation?.shade.name || t('เฉดที่แมตช์สูงสุด', 'Top Match')}
                </span>
              </div>

              <CompareSlider
                leftColor={currentSkinHex}
                rightColor={currentFoundationHex}
                leftLabel={`Skin (MST ${currentMonkLevel})`}
                rightLabel={selectedFoundation?.shade.name || 'Foundation'}
                className="h-44 sm:h-48"
              />
            </div>
          </div>

          {/* Foundation Matches List in Pro Lab */}
          <FoundationMatchesList
            compact
            matches={liveMatches}
            thOnly={thOnly}
            onToggleThOnly={setThOnly}
            selectedShadeId={selectedFoundation?.shade.id}
            onSelectShade={(m) => setSelectedFoundation(m)}
          />

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-full bg-obsidian-950 px-8 py-3.5 text-xs tracking-wide font-semibold text-white shadow-studio hover:bg-obsidian-850 hover:shadow-studio-hover transition cursor-pointer active:scale-98"
            >
              <StudioIcon name="palette" className="w-4 h-4 text-atelier-gold" />
              <span>{t('ดูตลับเมคอัพพาเลทส่วนบุคคลฉบับเต็ม', 'View Full Personal Color Palette')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

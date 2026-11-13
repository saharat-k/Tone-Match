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
import { MONK_SCALE } from '../lib/color';
import { createSkinAnalyzer, createProductMatcher } from '../lib/adapters/remoteApi';

type StudioStep = 1 | 2 | 3;

export function Analyze() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [currentStep, setCurrentStep] = useState<StudioStep>(1);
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

  const currentMonkLevel = liveAnalysis?.monkLevel ?? manualMonk;
  const currentSkinHex = MONK_SCALE.find((m) => m.level === currentMonkLevel)?.hex ?? '#eadaba';
  const currentFoundationHex =
    selectedFoundation?.shade.hex ?? liveMatches[0]?.shade.hex ?? '#e0c29f';

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-pearl-200">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-quartz-100 px-3.5 py-1 text-xs font-semibold text-rose-quartz-800 border border-rose-quartz-200">
            <span>🔒 100% Client-Side Privacy</span>
            <span>•</span>
            <span>{t('ภาพถ่ายไม่ถูกส่งออกภายนอก', 'Zero Server Upload')}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-obsidian-900 tracking-tight">
            {t('สตูดิโอวิเคราะห์สีผิวระดับโปร', 'Pro Shade & Colorimetry Lab')}
          </h1>
          <p className="text-xs sm:text-sm text-obsidian-500">
            {t(
              'ระบบสแกนใบหน้า วิเคราะห์สมดุลแสง และจับคู่เฉดรองพื้นเคาน์เตอร์ไทยแบบเรียลไทม์',
              'Real-time face vision, CIELAB colorimetry, and live foundation shade matching.'
            )}
          </p>
        </div>

        {/* Mobile Tab Switcher */}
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
            {t('1. เครื่องมือวิเคราะห์', '1. Studio Controls')}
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
            {t('2. ผลลัพธ์และรองพื้น', '2. Live Matches')}
          </button>
        </div>
      </div>

      {/* Side-by-Side Dual-Pane Workstation */}
      <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Pane: Studio Input Controls (6 cols) */}
        <div
          className={`lg:col-span-6 space-y-6 min-w-0 ${
            activeTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Step Pill Navigation */}
          <div className="glass-card rounded-2xl p-2 grid grid-cols-3 gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className={`flex items-center justify-center gap-1 rounded-xl py-2.5 px-2 sm:px-3 text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
                currentStep === 1
                  ? 'bg-obsidian-900 text-white shadow-sm'
                  : 'bg-white/80 border border-obsidian-200/70 text-obsidian-700 hover:border-obsidian-900 hover:text-obsidian-900'
              }`}
            >
              <span>{Boolean(features) || useManualMode ? '✓' : '1.'}</span>
              <span className="truncate">{t('ภาพถ่าย/สีผิว', 'Skin Tone')}</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className={`flex items-center justify-center gap-1 rounded-xl py-2.5 px-2 sm:px-3 text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
                currentStep === 2
                  ? 'bg-obsidian-900 text-white shadow-sm'
                  : 'bg-white/80 border border-obsidian-200/70 text-obsidian-700 hover:border-obsidian-900 hover:text-obsidian-900'
              }`}
            >
              <span>{currentStep > 2 ? '✓' : '2.'}</span>
              <span className="truncate">{t('ตรวจคุณภาพ', 'Quality')}</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className={`flex items-center justify-center gap-1 rounded-xl py-2.5 px-2 sm:px-3 text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
                currentStep === 3
                  ? 'bg-obsidian-900 text-white shadow-sm'
                  : 'bg-white/80 border border-obsidian-200/70 text-obsidian-700 hover:border-obsidian-900 hover:text-obsidian-900'
              }`}
            >
              <span>3.</span>
              <span className="truncate">{t('อันเดอร์โทน', 'Undertone')}</span>
            </button>
          </div>

          {/* STEP 1: Face Scan & Monk Picker */}
          {currentStep === 1 && (
            <div className="glass-card rounded-3xl p-5 sm:p-7 space-y-5 shadow-studio">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-pearl-200">
                <h2 className="font-display font-bold text-lg text-obsidian-900">
                  {t('ขั้นตอนที่ 1: ตรวจจับสีผิวหน้า', 'Step 1: Face Capture & Skin Tone')}
                </h2>

                {/* Explicit Mode Switcher */}
                <div className="inline-flex rounded-full border border-obsidian-200 bg-white p-1 text-xs font-semibold self-start sm:self-auto shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setUseManualMode(false)}
                    className={`rounded-full px-3 py-1 transition cursor-pointer whitespace-nowrap ${
                      !useManualMode
                        ? 'bg-obsidian-900 text-white shadow-xs'
                        : 'text-obsidian-700 hover:text-obsidian-900'
                    }`}
                  >
                    📷 {t('กล้อง / รูปถ่าย', 'Photo Scan')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUseManualMode(true)}
                    className={`rounded-full px-3 py-1 transition cursor-pointer whitespace-nowrap ${
                      useManualMode
                        ? 'bg-obsidian-900 text-white shadow-xs'
                        : 'text-obsidian-700 hover:text-obsidian-900'
                    }`}
                  >
                    🎨 {t('เลือก Monk เอง', 'Manual MST')}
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
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-rose-quartz-500 border-t-transparent" />
                      <span>
                        {t(
                          'กำลังรัน MediaPipe Vision วิเคราะห์ผิว...',
                          'Running MediaPipe Face Landmarker...'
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
                    <div className="rounded-2xl border border-pearl-200 bg-white p-3 flex items-center gap-4">
                      <img
                        src={previewUrl}
                        alt="Captured Face"
                        className="h-16 w-16 rounded-xl object-cover border border-pearl-200"
                      />
                      <div className="space-y-1 text-xs">
                        <span className="font-semibold text-obsidian-900">
                          {t('ภาพใบหน้าปัจจุบัน', 'Active Face Sample')}
                        </span>
                        <div className="text-obsidian-500">
                          {features
                            ? t('สกัดพิกเซลผิวเรียบร้อยแล้ว ✓', 'Skin pixels successfully sampled ✓')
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

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    features || useManualMode
                      ? 'bg-obsidian-900 text-white shadow-md hover:bg-obsidian-800'
                      : 'border border-obsidian-200 bg-white text-obsidian-900 hover:border-obsidian-900'
                  }`}
                >
                  <span>{t('ถัดไป: ตรวจสอบคุณภาพภาพ', 'Next: Quality Check')}</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Quality Issues & Lighting */}
          {currentStep === 2 && (
            <div className="glass-card rounded-3xl p-6 sm:p-7 space-y-6 shadow-studio">
              <h2 className="font-display font-bold text-lg text-obsidian-900 pb-3 border-b border-pearl-200">
                {t('ขั้นตอนที่ 2: ตรวจสอบแสงและคุณภาพภาพ', 'Step 2: Lighting & Image Quality')}
              </h2>

              <QualityWarningBanner issues={qualityIssues} />

              {qualityIssues.length === 0 && (
                <div
                  className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                    features || useManualMode
                      ? 'border-sage-200 bg-sage-50/70 text-sage-700'
                      : 'border-obsidian-200 bg-pearl-50/80 text-obsidian-700'
                  }`}
                >
                  {features ? (
                    <div className="flex items-start gap-2.5">
                      <span className="shrink-0 font-bold">✓</span>
                      <div className="space-y-1">
                        <p className="font-semibold text-obsidian-900">
                          {t('คุณภาพภาพและแสงผ่านเกณฑ์', 'Lighting & Image Quality Passed')}
                        </p>
                        <p>
                          {t(
                            'ระบบไม่พบปัญหาแสงย้อน ความมืด หรือความเบลอ สามารถดำเนินการต่อได้ทันที',
                            'No backlighting, underexposure, or motion blur detected. Ready for calibration.'
                          )}
                        </p>
                      </div>
                    </div>
                  ) : useManualMode ? (
                    <div className="flex items-start gap-2.5">
                      <span className="shrink-0 font-bold">🎨</span>
                      <div className="space-y-1">
                        <p className="font-semibold text-obsidian-900">
                          {t('กำลังใช้โหมดเลือกเฉด Monk ด้วยตนเอง', 'Manual Monk Scale Mode Active')}
                        </p>
                        <p>
                          {t(
                            `คุณเลือกระดับ MST ${manualMonk} ด้วยตนเอง ข้ามการตรวจคุณภาพภาพถ่ายและทำแบบสอบถามอันเดอร์โทนต่อได้เลย`,
                            `Manual MST ${manualMonk} selected. Skipping photo check—proceed to confirm your undertone.`
                          )}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2.5">
                      <span className="shrink-0 font-bold">ℹ️</span>
                      <div className="space-y-1">
                        <p className="font-semibold text-obsidian-900">
                          {t('ยังไม่ได้ถ่ายภาพหรืออัปโหลดรูป', 'No Photo Scanned Yet')}
                        </p>
                        <p>
                          {t(
                            'ย้อนกลับไปขั้นตอนที่ 1 เพื่อถ่ายภาพ/เลือก Monk Scale หรือทำแบบสอบถามอันเดอร์โทนต่อในขั้นตอนถัดไป',
                            'Return to Step 1 to scan a photo or pick a Monk level, or continue to the undertone quiz.'
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="rounded-full border border-obsidian-200 bg-white px-5 py-2.5 text-xs font-semibold text-obsidian-900 hover:border-obsidian-900 transition cursor-pointer"
                >
                  ← {t('ย้อนกลับ', 'Back')}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="inline-flex items-center gap-2 rounded-full bg-obsidian-900 px-6 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-obsidian-800 transition cursor-pointer"
                >
                  <span>{t('ถัดไป: ทำแบบสอบถามอันเดอร์โทน', 'Next: Undertone Quiz')}</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Undertone Quiz */}
          {currentStep === 3 && (
            <div className="glass-card rounded-3xl p-6 sm:p-7 space-y-6 shadow-studio">
              <div className="space-y-1 pb-3 border-b border-pearl-200">
                <h2 className="font-display font-bold text-lg text-obsidian-900">
                  {t(
                    'ขั้นตอนที่ 3: แบบสอบถามยืนยันอันเดอร์โทน (4 ข้อ)',
                    'Step 3: Undertone Confirmation (4 Questions)'
                  )}
                </h2>
                <p className="text-xs text-obsidian-500">
                  {t(
                    'ช่วยยืนยันสัญญาณอันเดอร์โทนระหว่างกล้องกับพฤติกรรมผิวจริงในชีวิตประจำวัน',
                    'Calibrates vision signals with your everyday skin observations.'
                  )}
                </p>
              </div>

              <UndertoneQuiz answers={quizAnswers} onChange={updateQuizAnswer} />

              <div className="flex flex-wrap justify-between gap-3 pt-3 border-t border-pearl-200">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="rounded-full border border-obsidian-200 bg-white px-5 py-2.5 text-xs font-semibold text-obsidian-900 hover:border-obsidian-900 transition cursor-pointer"
                >
                  ← {t('ย้อนกลับ', 'Back')}
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 rounded-full bg-obsidian-900 px-7 py-3 text-sm font-semibold text-white shadow-lg hover:bg-obsidian-800 transition cursor-pointer active:scale-98"
                >
                  <span>✨</span>
                  <span>{t('บันทึกและเปิดดูสมุดผลลัพธ์ฉบับเต็ม', 'Open Full Beauty Dossier')}</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Pane: Live Pro Colorimetry & Matches Dossier (6 cols) */}
        <div
          className={`lg:col-span-6 space-y-6 ${
            activeTab === 'input' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Live Skin Tone & Colorimetry Card */}
          <div className="glass-card rounded-3xl p-6 sm:p-7 space-y-5 shadow-studio">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-pearl-200">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-quartz-500 animate-pulse" />
                <h3 className="font-display font-bold text-base text-obsidian-900">
                  {t('การวิเคราะห์สีผิวแบบสด (Live Dossier)', 'Live Colorimetry Dossier')}
                </h3>
              </div>
              <span className="shrink-0 rounded-full bg-rose-quartz-100 px-3 py-1 text-xs font-bold text-rose-quartz-800 border border-rose-quartz-200">
                MST {currentMonkLevel} • {liveAnalysis?.undertone.toUpperCase() || 'WARM'}
              </span>
            </div>

            {/* Live Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl glass-card-subtle p-3 space-y-1">
                <div className="text-[10px] uppercase font-bold text-obsidian-400">
                  {t('ระดับความสว่าง L*', 'Lightness L*')}
                </div>
                <div className="font-mono text-base font-bold text-obsidian-900">
                  {liveAnalysis?.skinLab.L.toFixed(1) || '64.2'}
                </div>
              </div>
              <div className="rounded-2xl glass-card-subtle p-3 space-y-1">
                <div className="text-[10px] uppercase font-bold text-obsidian-400">
                  {t('มุม Typology ITA°', 'ITA Angle')}
                </div>
                <div className="font-mono text-base font-bold text-obsidian-900">
                  {liveAnalysis?.itaAngle?.toFixed(1) || '+24.8°'}
                </div>
              </div>
              <div className="rounded-2xl glass-card-subtle p-3 space-y-1">
                <div className="text-[10px] uppercase font-bold text-obsidian-400">
                  {t('ความมั่นใจ', 'Confidence')}
                </div>
                <div className="font-mono text-base font-bold text-sage-600">
                  {liveAnalysis?.confidence ? liveAnalysis.confidence.toUpperCase() : 'HIGH'}
                </div>
              </div>
            </div>

            {/* Embedded Drag-to-Compare Slider */}
            <div className="space-y-2 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-obsidian-700">
                <span className="font-semibold">
                  {t('เปรียบเทียบสีผิวจริงกับรองพื้น (Drag to Compare):', 'Live Drag-to-Compare:')}
                </span>
                <span className="text-obsidian-500 font-mono">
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
              className="inline-flex items-center gap-2 rounded-full bg-obsidian-900 px-8 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-obsidian-800 transition cursor-pointer active:scale-98"
            >
              <span>💄</span>
              <span>{t('ดูตลับเมคอัพพาเลทส่วนบุคคลฉบับเต็ม', 'View Full Personal Color Palette')}</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

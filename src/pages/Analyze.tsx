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

  const [step, setStep] = useState<1 | 2 | 3>(1);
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
  const [promptStep1Action, setPromptStep1Action] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState<QuizAnswer[]>([0, 0, 0, 0]);
  const [touchedQuestions, setTouchedQuestions] = useState<boolean[]>([false, false, false, false]);

  // Live Dossier State
  const [liveAnalysis, setLiveAnalysis] = useState<AnalysisOutput | null>(null);
  const [liveMatches, setLiveMatches] = useState<FoundationMatch[]>([]);
  const [selectedFoundation, setSelectedFoundation] = useState<FoundationMatch | null>(null);
  const [thOnly, setThOnly] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const promptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      if (promptTimerRef.current) clearTimeout(promptTimerRef.current);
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
    setPromptStep1Action(false);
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
    setPromptStep1Action(false);
    try {
      const { visionResult } = await detectAndAnalyzeImageElement(imgEl);
      setQualityIssues(visionResult.qualityIssues);
      if (!visionResult.ok || !visionResult.featureVector) {
        setFeatures(null);
        setImgError(
          t(
            'ตรวจไม่พบพื้นที่ผิวหน้าที่ชัดเจน (อาจมีหน้าม้า/แว่นตาบัง หรือแสงมืดเกินไป) กรุณาถ่ายใหม่หรือเลือกเฉดผิวเอง',
            'Could not detect clear facial skin regions (check bangs, glasses, or lighting). Please retake or pick your Monk shade manually.'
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
          'Error running face landmarker model. You can select your Monk shade manually to continue.'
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
    setTouchedQuestions((prev) => {
      const next = [...prev];
      next[idx] = true;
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

  const triggerStep1Highlight = () => {
    setPromptStep1Action(true);
    if (promptTimerRef.current) clearTimeout(promptTimerRef.current);
    promptTimerRef.current = setTimeout(() => {
      setPromptStep1Action(false);
    }, 2400);
  };

  const isStep1Ready = Boolean(features) || useManualMode;
  const isStandby = !features && !useManualMode;
  const currentMonkLevel = isStandby ? 4 : (liveAnalysis?.monkLevel ?? manualMonk);
  const currentSkinHex = MONK_SCALE.find((m) => m.level === currentMonkLevel)?.hex ?? '#eadaba';
  const currentFoundationHex =
    selectedFoundation?.shade.hex ?? liveMatches[0]?.shade.hex ?? '#e0c29f';
  const answeredCount = touchedQuestions.filter(Boolean).length;

  const steps = [
    { id: 1 as const, labelTh: '1. สแกนสีผิว', labelEn: '1. Skin Scan' },
    { id: 2 as const, labelTh: '2. ยืนยันอันเดอร์โทน', labelEn: '2. Undertone' },
    { id: 3 as const, labelTh: '3. ตรวจสอบและรับผล', labelEn: '3. Review Match' },
  ];

  const handleStepClick = (targetStep: 1 | 2 | 3) => {
    if (targetStep === 1 || isStep1Ready) {
      setStep(targetStep);
      return;
    }
    triggerStep1Highlight();
  };

  const handleNextFromDock = () => {
    if (step === 1) {
      if (!isStep1Ready) {
        triggerStep1Highlight();
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
      return;
    }
    handleSubmit();
  };

  return (
    <div className="max-w-3xl mx-auto pb-28 space-y-6">
      {/* Compact Atelier Header & 3-Step Guided Stepper */}
      <header className="space-y-4 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-obsidian-900 tracking-tight">
              {t('สตูดิโอวิเคราะห์สีผิว', 'Personal Shade Studio')}
            </h1>
            <p className="text-xs sm:text-sm text-obsidian-600 mt-1 max-w-[60ch]">
              {t(
                'ทำตาม 3 ขั้นตอนสั้นๆ เพื่อวัดค่าสีผิวจริงและแนะนำรองพื้นที่แม่นยำที่สุดบนเครื่องของคุณ',
                'Complete 3 focused steps for on-device optical colorimetry and shade matching.'
              )}
            </p>
          </div>

          {/* Compact Floating Telemetry Pill */}
          <div
            data-testid="compact-status-pill"
            className="inline-flex items-center gap-2.5 self-center sm:self-auto rounded-full chiseled-glass px-3.5 py-2 text-xs shadow-2xs"
          >
            <span
              className="h-4 w-4 rounded-full border border-black/15 shrink-0 transition-colors duration-300"
              style={{ backgroundColor: currentSkinHex }}
            />
            <span
              className={`h-2 w-2 rounded-full ${isStandby ? 'bg-amber-400' : 'bg-emerald-500 animate-pulse'}`}
            />
            <span className="font-mono-telemetry font-semibold text-obsidian-900 whitespace-nowrap">
              {isStandby
                ? 'STANDBY'
                : `MST ${currentMonkLevel} / ${(liveAnalysis?.undertone || 'WARM').toUpperCase()}`}
            </span>
          </div>
        </div>

        {/* 3-Step Horizontal Guided Stepper */}
        <nav
          data-testid="atelier-stepper"
          aria-label="Analysis steps"
          className="grid grid-cols-3 gap-2 rounded-2xl border border-pearl-200 bg-white/80 p-1.5 shadow-2xs backdrop-blur-md"
        >
          {steps.map((s) => {
            const active = step === s.id;
            const completed = step > s.id || (s.id === 1 && isStep1Ready);
            const reachable = s.id === 1 || isStep1Ready;

            return (
              <button
                key={s.id}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => handleStepClick(s.id)}
                className={`relative flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-obsidian-900 text-white shadow-sm'
                    : completed
                      ? 'bg-emerald-50/90 text-emerald-900 hover:bg-emerald-100/80'
                      : reachable
                        ? 'text-obsidian-700 hover:bg-pearl-100'
                        : 'text-obsidian-400 hover:text-obsidian-600'
                }`}
              >
                {completed && !active && (
                  <StudioIcon name="check" className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                )}
                <span className="truncate">{t(s.labelTh, s.labelEn)}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Centered Single-Focus Active Stage */}
      <section key={step} className="animate-atelier-step">
        {step === 1 && (
          <div className="chiseled-glass rounded-3xl p-6 sm:p-8 space-y-6 shadow-studio">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-pearl-200">
              <div className="flex items-center gap-2.5">
                <StudioIcon name="camera" className="w-5 h-5 text-obsidian-900" />
                <div>
                  <h2 className="font-serif font-bold text-xl text-obsidian-900">
                    {t('ขั้นตอนที่ 1: ตรวจจับสีผิวหน้า', 'Step 1: Facial Skin Capture')}
                  </h2>
                  <p className="text-xs text-obsidian-500">
                    {t(
                      'เลือกถ่ายภาพ/อัปโหลด หรือเลือกเฉดสีผิว Monk Scale ได้ทันที',
                      'Scan via camera/photo or pick your Monk shade manually.'
                    )}
                  </p>
                </div>
              </div>

              {/* Input Method Switcher */}
              <div className="inline-flex rounded-full border border-obsidian-200 bg-white p-1 text-xs font-semibold self-start sm:self-auto shadow-2xs">
                <button
                  type="button"
                  onClick={() => {
                    setUseManualMode(false);
                    setPromptStep1Action(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition cursor-pointer whitespace-nowrap ${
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
                  onClick={() => {
                    setUseManualMode(true);
                    setPromptStep1Action(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition cursor-pointer whitespace-nowrap ${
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
                  highlightCaptureGuide={promptStep1Action}
                />

                {isAnalyzingImg && (
                  <div className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-pearl-100 text-xs text-obsidian-800 font-medium">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-obsidian-900 border-t-transparent" />
                    <span>
                      {t(
                        'กำลังประมวลผล MediaPipe 478 จุดและวิเคราะห์สีผิว...',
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
                      className="font-bold underline cursor-pointer text-obsidian-900"
                    >
                      {t('สลับไปเลือกเฉดสีผิวเองจาก Monk Scale', 'Switch to Manual Monk Scale Picker')}
                    </button>
                  </div>
                )}

                {previewUrl && (
                  <div className="relative overflow-hidden rounded-2xl border border-pearl-200 bg-white p-3.5 flex items-center gap-4 shadow-sm">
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
                      <div className="text-obsidian-600 font-mono-telemetry text-[11px]">
                        {features
                          ? t(
                              'สกัดพิกเซลผิว 4 ตำแหน่งสำเร็จ — กดปุ่ม "ถัดไป" ด้านล่างได้เลย',
                              '4-ROI skin sampling calibrated — Press Next below'
                            )
                          : t('กำลังรอการสกัดค่าสี...', 'Awaiting colorimetry...')}
                      </div>
                    </div>
                  </div>
                )}

                {qualityIssues.length > 0 && <QualityWarningBanner issues={qualityIssues} />}

                {features && qualityIssues.length === 0 && (
                  <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 flex items-center gap-2.5">
                    <StudioIcon name="check" className="w-4 h-4 text-emerald-600 shrink-0" />
                    <p className="font-medium">
                      {t(
                        'แสงสว่างและภาพถ่ายผ่านเกณฑ์ความแม่นยำ — พร้อมไปขั้นตอนถัดไป',
                        'Studio lighting passed — Ready to advance to Undertone Confirmation'
                      )}
                    </p>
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
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 text-xs text-emerald-900 flex items-center gap-2">
                  <StudioIcon name="check" className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {t(
                      `เลือก MST ${manualMonk} เรียบร้อย — กดปุ่ม "ถัดไป" ด้านล่างเพื่อยืนยันอันเดอร์โทน`,
                      `MST ${manualMonk} selected — Press Next below to confirm your undertone.`
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="chiseled-glass rounded-3xl p-6 sm:p-8 space-y-5 shadow-studio">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-pearl-200">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <StudioIcon name="palette" className="w-5 h-5 text-atelier-gold" />
                  <h2 className="font-serif font-bold text-xl text-obsidian-900">
                    {t('ขั้นตอนที่ 2: ยืนยันอันเดอร์โทน 4 ข้อ', 'Step 2: Undertone Material Quiz')}
                  </h2>
                </div>
                <p className="text-xs text-obsidian-600">
                  {t(
                    'แตะเลือกวัสดุและสีที่ขับผิวของคุณมากที่สุด เพื่อปรับสมการสีให้แม่นยำขึ้น',
                    'Tap the materials and hues that flatter your natural skin tone.'
                  )}
                </p>
              </div>
              <span className="self-start sm:self-auto rounded-full bg-pearl-100 border border-pearl-200 px-3 py-1 font-mono-telemetry text-xs font-semibold text-obsidian-800">
                {t(`ตอบแล้ว ${answeredCount} / 4 ข้อ`, `${answeredCount} / 4 answered`)}
              </span>
            </div>

            <UndertoneQuiz answers={quizAnswers} onChange={updateQuizAnswer} />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            {/* Compact Colorimetry Summary & Interactive Macro Compare */}
            <div className="chiseled-glass rounded-3xl p-6 sm:p-8 space-y-6 shadow-studio">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-pearl-200">
                <div className="flex items-center gap-2">
                  <StudioIcon name="lux" className="w-5 h-5 text-atelier-gold" />
                  <h2 className="font-serif font-bold text-xl text-obsidian-900">
                    {t(
                      'ขั้นตอนที่ 3: ตรวจสอบการจับคู่สีเบื้องต้น',
                      'Step 3: Review Colorimetry & Top Matches'
                    )}
                  </h2>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-mono-telemetry font-semibold text-emerald-800">
                  {`MST ${currentMonkLevel} / ${(liveAnalysis?.undertone || 'WARM').toUpperCase()}`}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl border border-pearl-200 bg-white/80 p-3 space-y-1">
                  <div className="text-[11px] font-mono-telemetry text-obsidian-500">
                    {t('ความสว่าง L*', 'Lightness L*')}
                  </div>
                  <div className="font-mono-telemetry text-base font-bold text-obsidian-900">
                    {liveAnalysis?.skinLab.L.toFixed(1) || '—'}
                  </div>
                </div>
                <div className="rounded-2xl border border-pearl-200 bg-white/80 p-3 space-y-1">
                  <div className="text-[11px] font-mono-telemetry text-obsidian-500">
                    {t('องศา ITA°', 'ITA Angle')}
                  </div>
                  <div className="font-mono-telemetry text-base font-bold text-obsidian-900">
                    {liveAnalysis?.itaAngle != null
                      ? `${liveAnalysis.itaAngle > 0 ? '+' : ''}${liveAnalysis.itaAngle.toFixed(1)}°`
                      : '—'}
                  </div>
                </div>
                <div className="rounded-2xl border border-pearl-200 bg-white/80 p-3 space-y-1">
                  <div className="text-[11px] font-mono-telemetry text-obsidian-500">
                    {t('ความมั่นใจ', 'Confidence')}
                  </div>
                  <div className="font-mono-telemetry text-base font-bold text-emerald-700">
                    {liveAnalysis?.confidence
                      ? liveAnalysis.confidence.toUpperCase()
                      : 'CALIBRATED'}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-obsidian-700">
                  <span className="font-serif font-semibold text-obsidian-900">
                    {t('ลากสไลเดอร์เพื่อเทียบผิวจริงกับรองพื้น:', 'Drag to Compare Skin vs Shade:')}
                  </span>
                  <span className="text-obsidian-600 font-mono-telemetry text-[11px]">
                    {selectedFoundation?.shade.name || t('เฉดแนะนำอันดับ 1', 'Top Match')}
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

            <FoundationMatchesList
              compact
              matches={liveMatches}
              thOnly={thOnly}
              onToggleThOnly={setThOnly}
              selectedShadeId={selectedFoundation?.shade.id}
              onSelectShade={(m) => setSelectedFoundation(m)}
            />
          </div>
        )}
      </section>

      {/* Sticky Bottom Action Dock — Always Clear Next Step */}
      <div data-testid="sticky-action-dock" className="sticky bottom-4 z-30">
        <div className="rounded-2xl sm:rounded-full chiseled-glass border border-obsidian-200/80 px-4 py-3 sm:px-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-studio-hover backdrop-blur-xl">
          {/* Left Context / Back Control */}
          <div className="flex items-center justify-between sm:justify-start gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                className="rounded-full border border-obsidian-200 bg-white px-4 py-2 text-xs font-semibold text-obsidian-800 hover:border-obsidian-900 transition cursor-pointer active:scale-[0.98]"
              >
                {t('ย้อนกลับ', 'Back')}
              </button>
            ) : !isStep1Ready ? (
              <div className="flex items-center gap-2 text-xs text-obsidian-700">
                <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                <span>
                  {t('ถ่ายภาพ อัปโหลด หรือ', 'Scan photo or')}{' '}
                  <button
                    type="button"
                    onClick={() => setUseManualMode(true)}
                    className="font-bold underline text-obsidian-900 hover:text-atelier-gold cursor-pointer"
                  >
                    {t('เลือก Monk เอง', 'pick Monk')}
                  </button>
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
                <StudioIcon name="check" className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('พร้อมไปขั้นตอนถัดไป', 'Ready for next step')}</span>
              </div>
            )}
          </div>

          {/* Right Unmistakable Primary Next Button */}
          <button
            type="button"
            onClick={handleNextFromDock}
            className={`btn-atelier-primary inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3 text-xs sm:text-sm font-semibold tracking-wide cursor-pointer ${
              step > 1 || isStep1Ready ? 'btn-atelier-ready-pulse' : 'opacity-90'
            }`}
          >
            <StudioIcon name="sparkles" className="w-4 h-4 text-atelier-gold shrink-0" />
            <span>
              {step === 1
                ? isStep1Ready
                  ? t('ถัดไป: ยืนยันอันเดอร์โทน (2/3)', 'Next: Undertone Quiz (2/3)')
                  : t('กรุณาสแกนผิว หรือเลือก Monk ก่อน', 'Capture Skin or Pick Monk First')
                : step === 2
                  ? t('ถัดไป: ดูผลเทียบสีและรองพื้น (3/3)', 'Next: Review Matches (3/3)')
                  : t('เปิดสมุด Beauty Passport ฉบับเต็ม', 'Open Full Beauty Passport')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

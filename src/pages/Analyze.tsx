import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import type { MonkLevel, QuizAnswer, SkinFeatureVector, QualityIssue } from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { detectAndAnalyzeImageElement } from '../lib/mediapipe';
import { saveSession } from '../lib/storage';
import { revokeBlobUrl, stopMediaStream } from '../lib/cleanup';
import { CameraCapture } from '../components/CameraCapture';
import { MonkScalePicker } from '../components/MonkScalePicker';
import { UndertoneQuiz } from '../components/UndertoneQuiz';
import { QualityWarningBanner } from '../components/QualityWarningBanner';

export function Analyze() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [useManualMode, setUseManualMode] = useState(searchParams.get('mode') === 'manual');
  const [manualMonk, setManualMonk] = useState<MonkLevel>(4);
  const [features, setFeatures] = useState<SkinFeatureVector | null>(null);
  const [qualityIssues, setQualityIssues] = useState<QualityIssue[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzingImg, setIsAnalyzingImg] = useState(false);
  const [imgError, setImgError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState<QuizAnswer[]>([0, 0, 0, 0]);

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

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-stone-900">
          {t('วิเคราะห์สีผิวและอันเดอร์โทนของคุณ', 'Analyze Your Skin Tone & Undertone')}
        </h1>
        <p className="text-sm text-stone-600">
          🔒{' '}
          {t(
            'รูปภาพของคุณถูกประมวลผลในหน่วยความจำของเบราว์เซอร์เท่านั้น ไม่มีการส่งขึ้นเซิร์ฟเวอร์และไม่ถูกบันทึกลงเครื่อง',
            'Your photo is processed strictly in browser memory and is never uploaded or saved.'
          )}
        </p>
      </div>

      {/* Step 1: Image or Manual Monk Selection */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-stone-900">
            {t(
              'ขั้นตอนที่ 1: วัดระดับสีผิวจากใบหน้า (หรือเลือกเฉดเอง)',
              'Step 1: Measure Facial Skin Tone (or Pick Manually)'
            )}
          </h2>
          <div className="flex rounded-lg border border-stone-200 p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setUseManualMode(false)}
              className={`rounded-md px-3 py-1.5 transition ${
                !useManualMode ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('ใช้รูปถ่ายใบหน้า', 'Use Face Photo')}
            </button>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setUseManualMode(true);
              }}
              className={`rounded-md px-3 py-1.5 transition ${
                useManualMode ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t('เลือกเฉด Monk เอง', 'Pick Monk Shade')}
            </button>
          </div>
        </div>

        {!useManualMode ? (
          <div className="space-y-4">
            <CameraCapture
              cameraActive={cameraActive}
              videoRef={videoRef}
              onStartCamera={startCamera}
              onStopCamera={stopCamera}
              onCapture={captureFromVideo}
              onFileUpload={handleFileUpload}
            />

            {previewUrl && !cameraActive && (
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-40 h-40 object-cover rounded-xl border border-stone-200"
                />
                <div className="space-y-2 text-sm">
                  {isAnalyzingImg && (
                    <div className="text-stone-700 font-medium">
                      ⏳{' '}
                      {t(
                        'กำลังสกัดพิกเซลผิว 4 จุดและปรับสมดุลแสงขาว...',
                        'Extracting 4 skin regions & calibrating white balance...'
                      )}
                    </div>
                  )}
                  {features && !isAnalyzingImg && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1 text-xs text-emerald-950">
                      <div className="font-semibold">
                        ✅{' '}
                        {t(
                          `สกัดสีผิวสำเร็จ (${features.validRoiCount}/4 จุดผ่านเกณฑ์ ΔE2000 ≤ 6.0)`,
                          `Skin extracted (${features.validRoiCount}/4 ROIs coherent)`
                        )}
                      </div>
                      <div className="font-mono">
                        CIELAB: L*={features.aggregatedLab.L} a*={features.aggregatedLab.a} b*=
                        {features.aggregatedLab.b} · ITA°={features.itaAngleDeg}°
                      </div>
                      <div className="font-mono text-[11px] text-emerald-800">
                        WB Gains: [{features.whiteBalanceGains.join(', ')}]
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <QualityWarningBanner issues={qualityIssues} />

            {imgError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 space-y-2">
                <div>{imgError}</div>
                <button
                  type="button"
                  onClick={() => setUseManualMode(true)}
                  className="rounded-lg bg-rose-800 px-3 py-1.5 text-white font-medium hover:bg-rose-700 transition"
                >
                  {t('สลับไปเลือกเฉดผิวเองจาก Monk Scale', 'Switch to Manual Monk Picker')}
                </button>
              </div>
            )}
          </div>
        ) : (
          <MonkScalePicker selectedLevel={manualMonk} onSelect={(lvl) => setManualMonk(lvl)} />
        )}
      </section>

      {/* Step 2: 4 Undertone Questions */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5 shadow-xs">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-stone-900">
            {t(
              'ขั้นตอนที่ 2: แบบสอบถามยืนยันอันเดอร์โทน (4 ข้อ)',
              'Step 2: Undertone Confirmation Quiz (4 Questions)'
            )}
          </h2>
          <p className="text-xs text-stone-600">
            {t(
              'วัดเฉพาะมิติอันเดอร์โทน (ไม่ใช้คำถามการไหม้แดด/คล้ำแดด เพื่อไม่ให้ลำเอียงต่อผิวคนไทยและผิวเข้ม)',
              'Measures undertone directly without UV tanning bias.'
            )}
          </p>
        </div>

        <UndertoneQuiz answers={quizAnswers} onChange={updateQuizAnswer} />
      </section>

      {/* Submit Action */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={handleSubmit}
          className="rounded-2xl bg-stone-900 px-8 py-3.5 text-sm font-bold text-white shadow-md hover:bg-stone-800 transition"
        >
          {t('ดูผลลัพธ์และคำแนะนำเครื่องสำอาง →', 'View Skin Match & Recommendations →')}
        </button>
      </div>
    </div>
  );
}

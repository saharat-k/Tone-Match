import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import type { MonkLevel, QuizAnswer, SkinFeatureVector, QualityIssue } from '../lib/contracts';
import { MONK_SCALE } from '../lib/color';
import { useI18n } from '../lib/i18n';
import { detectAndAnalyzeImageElement } from '../lib/mediapipe';
import { UNDERTONE_QUIZ_QUESTIONS } from '../lib/scoring';
import { saveSession } from '../lib/storage';
import { revokeBlobUrl, stopMediaStream } from '../lib/cleanup';

export function Analyze() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [useManualMode, setUseManualMode] = useState(
    searchParams.get('mode') === 'manual'
  );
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
      manualMonkLevel: useManualMode ? manualMonk : undefined,
      overrideMode: useManualMode ? 'replace_all' : 'none',
      hasQualityWarning: qualityIssues.length > 0,
    });
    navigate('/result');
  };

  const canProceed = useManualMode || features !== null;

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
            {t('ขั้นตอนที่ 1: วัดระดับสีผิวจากใบหน้า (หรือเลือกเฉดเอง)', 'Step 1: Measure Facial Skin Tone (or Pick Manually)')}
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
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
              <div className="font-semibold">
                {t('คำแนะนำก่อนถ่ายเพื่อให้สีผิวแม่นยำที่สุด:', 'Tips for accurate skin color measurement:')}
              </div>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>{t('ถอดแว่นตา เปิดผมหน้าม้าให้เห็นหน้าผาก และใช้หน้าสด', 'Remove glasses, pull back bangs, and use bare skin')}</li>
                <li>{t('หันหน้าเข้าหาแสงธรรมชาติ (ริมหน้าต่าง) เลี่ยงไฟสีส้มจัดหรือไฟนีออนมืด', 'Face natural daylight; avoid strong yellow bulbs or dim rooms')}</li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
                >
                  📷 {t('เปิดกล้องถ่ายภาพ', 'Open Camera')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={captureFromVideo}
                    className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600"
                  >
                    ✨ {t('กดถ่ายและวิเคราะห์', 'Capture & Analyze')}
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700"
                  >
                    {t('ปิดกล้อง', 'Cancel')}
                  </button>
                </>
              )}

              <label className="cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50">
                📁 {t('อัปโหลดรูปหน้าตรง', 'Upload Photo')}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {cameraActive && (
              <div className="overflow-hidden rounded-xl border border-stone-300 bg-black max-w-md">
                <video ref={videoRef} className="w-full h-auto" playsInline muted />
              </div>
            )}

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
                      ⏳ {t('กำลังสกัดพิกเซลผิว 4 จุดและปรับสมดุลแสงขาว...', 'Extracting 4 skin regions & calibrating white balance...')}
                    </div>
                  )}
                  {features && !isAnalyzingImg && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1 text-xs text-emerald-950">
                      <div className="font-semibold">
                        ✅ {t(`สกัดสีผิวสำเร็จ (${features.validRoiCount}/4 จุดผ่านเกณฑ์ ΔE2000 ≤ 6.0)`, `Skin extracted (${features.validRoiCount}/4 ROIs coherent)`)}
                      </div>
                      <div className="font-mono">
                        CIELAB: L*={features.aggregatedLab.L} a*={features.aggregatedLab.a} b*={features.aggregatedLab.b} · ITA°={features.itaAngleDeg}°
                      </div>
                      <div className="font-mono text-[11px] text-emerald-800">
                        WB Gains: [{features.whiteBalanceGains.join(', ')}]
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {qualityIssues.length > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-900 space-y-1.5">
                <div className="font-semibold">
                  ⚠️ {t('คำเตือนสภาพแสงในรูป:', 'Lighting Quality Notice:')}
                </div>
                <p>
                  {t(
                    'ตรวจพบว่าแสงในภาพมืด/สว่างเกินไปหรือมีแสงสีเพี้ยนแรง ระบบได้จำกัดเพดานแก้สีไว้แล้ว แต่คุณสามารถถ่ายใหม่ในแสงธรรมชาติ หรือสลับไปเลือกเฉดผิวเองจาก Monk Scale ได้',
                    'Strong lighting cast or extreme brightness detected. Gains were safely clamped, or you can switch to manual Monk selection.'
                  )}
                </p>
              </div>
            )}

            {imgError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 space-y-2">
                <div>{imgError}</div>
                <button
                  type="button"
                  onClick={() => setUseManualMode(true)}
                  className="rounded-lg bg-rose-800 px-3 py-1.5 text-white font-medium"
                >
                  {t('สลับไปเลือกเฉดผิวเองจาก Monk Scale', 'Switch to Manual Monk Picker')}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-stone-600">
              {t(
                'เลือกเฉดสีผิวจากมาตรฐาน Monk Skin Tone (1–10) ที่ใกล้เคียงกับสีผิวบริเวณกรามหรือแก้มของคุณมากที่สุด:',
                'Select the Monk Skin Tone swatch (1–10) closest to your jawline/cheek skin:'
              )}
            </p>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {MONK_SCALE.map((m) => {
                const selected = manualMonk === m.level;
                return (
                  <button
                    key={m.level}
                    type="button"
                    onClick={() => setManualMonk(m.level)}
                    className={`rounded-xl p-2 border text-center transition ${
                      selected
                        ? 'border-stone-900 ring-2 ring-stone-900 bg-stone-100'
                        : 'border-stone-200 bg-white hover:border-stone-400'
                    }`}
                  >
                    <div
                      className="h-10 w-full rounded-lg border border-black/10"
                      style={{ backgroundColor: m.hex }}
                    />
                    <div className="mt-1 text-xs font-bold">MST {m.level}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Step 2: 4 Undertone Questions */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5 shadow-xs">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-stone-900">
            {t('ขั้นตอนที่ 2: แบบสอบถามยืนยันอันเดอร์โทน (4 ข้อ)', 'Step 2: Undertone Confirmation Quiz (4 Questions)')}
          </h2>
          <p className="text-xs text-stone-600">
            {t(
              'วัดเฉพาะมิติอันเดอร์โทน (ไม่ใช้คำถามการไหม้แดด/คล้ำแดด เพื่อไม่ให้ลำเอียงต่อผิวคนไทยและผิวเข้ม)',
              'Measures undertone directly without UV tanning bias.'
            )}
          </p>
        </div>

        <div className="space-y-5">
          {UNDERTONE_QUIZ_QUESTIONS.map((q, qIdx) => (
            <div key={q.id} className="space-y-2">
              <div className="text-sm font-medium text-stone-900">
                {t(q.titleTh, q.titleEn)}
              </div>
              <div className="grid sm:grid-cols-3 gap-2">
                {q.options.map((opt) => {
                  const active = quizAnswers[qIdx] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateQuizAnswer(qIdx, opt.value)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        active
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100'
                      }`}
                    >
                      {t(opt.labelTh, opt.labelEn)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!canProceed}
          onClick={handleSubmit}
          className="rounded-xl bg-stone-900 px-7 py-3.5 text-sm font-semibold text-white shadow disabled:opacity-40 hover:bg-stone-800 transition"
        >
          {t('ดูผลลัพธ์และเครื่องสำอางที่เหมาะกับคุณ →', 'View Results & Recommendations →')}
        </button>
      </div>
    </div>
  );
}

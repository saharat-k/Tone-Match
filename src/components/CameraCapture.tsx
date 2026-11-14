import { useState, useEffect, useRef, type ChangeEvent, type RefObject } from 'react';
import { useI18n } from '../lib/i18n';
import { StudioIcon } from './icons/StudioIcons';

interface Props {
  cameraActive: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onCapture: () => void;
  onFileUpload: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function CameraCapture({
  cameraActive,
  videoRef,
  onStartCamera,
  onStopCamera,
  onCapture,
  onFileUpload,
}: Props) {
  const { t } = useI18n();
  const [luxValue, setLuxValue] = useState<number | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Lightweight 16x16 video luminance sampler (Every 250ms, zero lag on mobile)
  useEffect(() => {
    if (!cameraActive) {
      setLuxValue(null);
      return;
    }

    if (!sampleCanvasRef.current) {
      sampleCanvasRef.current = document.createElement('canvas');
      sampleCanvasRef.current.width = 16;
      sampleCanvasRef.current.height = 16;
    }

    const canvas = sampleCanvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const interval = setInterval(() => {
      const video = videoRef.current;
      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        ctx.drawImage(video, 0, 0, 16, 16);
        const imgData = ctx.getImageData(0, 0, 16, 16).data;
        let sum = 0;
        // Standard Rec. 709 luminance calculation
        for (let i = 0; i < imgData.length; i += 4) {
          sum += 0.2126 * imgData[i] + 0.7152 * imgData[i + 1] + 0.0722 * imgData[i + 2];
        }
        const avgLum = Math.round(sum / (16 * 16));
        setLuxValue(avgLum);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [cameraActive, videoRef]);

  // Lux quality status
  const getLuxStatus = (lux: number) => {
    if (lux < 70) {
      return {
        label: t('แสงสว่างน้อยเกินไป (Low Light)', 'Low Light: Move closer to daylight'),
        color: 'text-amber-400 border-amber-400/30 bg-amber-950/40',
      };
    }
    if (lux > 220) {
      return {
        label: t('แสงจ้าเกินไป (Overexposed)', 'Overexposed: Avoid direct glare'),
        color: 'text-amber-400 border-amber-400/30 bg-amber-950/40',
      };
    }
    return {
      label: t('ความสว่างสมบูรณ์แบบระดับสตูดิโอ', 'Optimal Daylight Lux'),
      color: 'text-emerald-400 border-emerald-400/30 bg-emerald-950/40',
    };
  };

  return (
    <div className="space-y-6">
      {/* Precision Lighting Guidelines */}
      <div className="rounded-2xl chiseled-glass p-5 text-xs text-obsidian-800 space-y-3 shadow-studio">
        <div className="flex items-center gap-2 font-serif font-bold text-sm tracking-wide text-obsidian-900">
          <StudioIcon name="lux" className="w-4 h-4 text-atelier-gold" />
          <span>
            {t(
              'คำแนะนำการจัดแสงระดับสตูดิโอ (Studio Lighting Protocol):',
              'Studio lighting recommendations for optimal accuracy:'
            )}
          </span>
        </div>
        <ul className="grid sm:grid-cols-2 gap-3 pl-1 text-[12px] text-obsidian-700">
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span>
              {t(
                'หันหน้าเข้าหาแสงธรรมชาติ (ริมหน้าต่าง) เลี่ยงแสงไฟนีออนหรือหลอดไฟสีส้มจัด',
                'Face natural daylight; avoid strong tungsten yellow bulbs.'
              )}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span>
              {t(
                'ถอดแว่นตา เปิดผมหน้าม้าให้เห็นหน้าผาก และใช้หน้าสดปราศจากแป้ง/รองพื้น',
                'Remove glasses, tuck bangs back, and use bare unpowdered skin.'
              )}
            </span>
          </li>
        </ul>
      </div>

      {/* Camera Actions Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {!cameraActive ? (
          <button
            type="button"
            onClick={onStartCamera}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-obsidian-900 px-6 py-3 text-xs uppercase tracking-wider font-semibold text-white shadow-studio hover:bg-obsidian-800 hover:shadow-studio-hover transition-all duration-200 active:scale-98 cursor-pointer"
          >
            <StudioIcon name="camera" className="w-4 h-4" />
            <span>{t('เปิดกล้องถ่ายภาพใบหน้า', 'Open Face Camera')}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onCapture}
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-obsidian-900 px-6 py-3 text-xs uppercase tracking-wider font-semibold text-white shadow-studio hover:bg-obsidian-800 hover:shadow-studio-hover transition-all duration-200 active:scale-98 cursor-pointer border border-emerald-500/30"
            >
              <StudioIcon name="sparkles" className="w-4 h-4 text-emerald-400" />
              <span>{t('กดถ่ายและวิเคราะห์ทันที', 'Capture & Analyze Now')}</span>
            </button>
            <button
              type="button"
              onClick={onStopCamera}
              className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-200 bg-white px-5 py-3 text-xs font-semibold text-obsidian-800 hover:bg-pearl-100 hover:border-obsidian-400 transition-all duration-200 active:scale-98 cursor-pointer"
            >
              <StudioIcon name="close" className="w-3.5 h-3.5" />
              <span>{t('ปิดกล้อง', 'Close Camera')}</span>
            </button>
          </div>
        )}

        <label className="cursor-pointer inline-flex items-center justify-center gap-2.5 rounded-full border border-obsidian-200 bg-white px-5 py-3 text-xs font-semibold text-obsidian-900 shadow-xs hover:bg-pearl-50 hover:border-obsidian-400 transition-all duration-200 active:scale-98">
          <StudioIcon name="export" className="w-4 h-4 rotate-180" />
          <span>{t('อัปโหลดรูปหน้าตรง', 'Upload Portrait Photo')}</span>
          <input type="file" accept="image/*" onChange={onFileUpload} className="hidden" />
        </label>
      </div>

      {/* Live Optical Viewfinder */}
      {cameraActive && (
        <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-white/20 bg-obsidian-900 shadow-2xl">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-80 w-full object-cover -scale-x-100"
          />

          {/* Precision Optical Frame Reticle */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            {/* Outer Golden Ratio Frame Brackets */}
            <div className="relative h-64 w-52 rounded-3xl border border-white/30 flex items-center justify-center">
              {/* Corner tick marks */}
              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-atelier-gold" />
              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-atelier-gold" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-atelier-gold" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-atelier-gold" />

              {/* Sub-reticle crosshairs */}
              <div className="h-44 w-36 rounded-full border border-dashed border-white/40 flex items-center justify-center">
                <span className="rounded-full bg-black/60 px-3 py-1 text-[10px] uppercase font-mono-telemetry tracking-wider text-white backdrop-blur-md">
                  {t('จัดใบหน้ากึ่งกลาง', 'Align Face Centered')}
                </span>
              </div>
            </div>
          </div>

          {/* Live Lux Telemetry Badge */}
          {luxValue !== null && (
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <div
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono-telemetry backdrop-blur-md ${getLuxStatus(luxValue).color}`}
              >
                <StudioIcon name="lux" className="w-3.5 h-3.5" />
                <span>{getLuxStatus(luxValue).label}</span>
              </div>
              <span className="rounded-full bg-black/50 border border-white/10 px-2 py-0.5 text-[10px] font-mono-telemetry text-white/70">
                {luxValue} LUX
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

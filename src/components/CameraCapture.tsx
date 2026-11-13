import type { ChangeEvent, RefObject } from 'react';
import { useI18n } from '../lib/i18n';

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

  return (
    <div className="space-y-5">
      {/* Friendly Studio Lighting Guide */}
      <div className="rounded-2xl glass-card border border-rose-quartz-200/70 p-4 text-xs text-obsidian-800 space-y-2">
        <div className="flex items-center gap-2 font-bold text-sm text-rose-quartz-600">
          <span>💡</span>
          <span>
            {t(
              'เคล็ดลับเพื่อการวัดสีผิวที่แม่นยำระดับสตูดิโอ:',
              'Studio lighting recommendations for optimal accuracy:'
            )}
          </span>
        </div>
        <ul className="grid sm:grid-cols-2 gap-2 pl-1 text-[12px] text-obsidian-700">
          <li className="flex items-start gap-2">
            <span className="text-sage-600 font-bold">✓</span>
            <span>
              {t(
                'หันหน้าเข้าหาแสงธรรมชาติ (ริมหน้าต่าง) เลี่ยงแสงไฟนีออนหรือหลอดไฟสีส้มจัด',
                'Face natural daylight; avoid strong tungsten yellow bulbs.'
              )}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sage-600 font-bold">✓</span>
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
            className="inline-flex items-center justify-center gap-2 rounded-full bg-obsidian-900 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-obsidian-800 hover:shadow-lg transition-all duration-200 active:scale-98 cursor-pointer"
          >
            <span>📷</span>
            <span>{t('เปิดกล้องถ่ายภาพใบหน้า', 'Open Face Camera')}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onCapture}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-obsidian-900 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-obsidian-800 hover:shadow-lg transition-all duration-200 active:scale-98 cursor-pointer"
            >
              <span>✨</span>
              <span>{t('กดถ่ายและวิเคราะห์ทันที', 'Capture & Analyze Now')}</span>
            </button>
            <button
              type="button"
              onClick={onStopCamera}
              className="rounded-full border border-obsidian-200 bg-white px-5 py-3 text-sm font-semibold text-obsidian-800 hover:bg-pearl-100 hover:border-obsidian-900 transition-all duration-200 active:scale-98 cursor-pointer"
            >
              {t('ปิดกล้อง', 'Close Camera')}
            </button>
          </div>
        )}

        <label className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full border border-obsidian-200 bg-white px-5 py-3 text-sm font-semibold text-obsidian-900 shadow-xs hover:bg-rose-quartz-50/40 hover:border-obsidian-900 transition-all duration-200 active:scale-98">
          <span>📁</span>
          <span>{t('อัปโหลดรูปหน้าตรง', 'Upload Portrait Photo')}</span>
          <input type="file" accept="image/*" onChange={onFileUpload} className="hidden" />
        </label>
      </div>

      {/* Live Viewfinder with Oval Face Guide */}
      {cameraActive && (
        <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border-2 border-rose-quartz-400 bg-obsidian-900 shadow-studio">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-72 w-full object-cover -scale-x-100"
          />

          {/* Luxury Oval Guide for Face Positioning */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="relative h-56 w-44 rounded-[50%] border-2 border-dashed border-white/80 shadow-[0_0_20px_rgba(255,255,255,0.25)] flex items-center justify-center">
              <span className="rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                {t('วางใบหน้าให้อยู่ในกรอบ', 'Align Face Here')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

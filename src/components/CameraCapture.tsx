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
    <div className="space-y-4">
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
        <div className="font-semibold">
          {t('คำแนะนำก่อนถ่ายเพื่อให้สีผิวแม่นยำที่สุด:', 'Tips for accurate skin color measurement:')}
        </div>
        <ul className="list-disc pl-4 space-y-0.5">
          <li>
            {t(
              'ถอดแว่นตา เปิดผมหน้าม้าให้เห็นหน้าผาก และใช้หน้าสด',
              'Remove glasses, pull back bangs, and use bare skin'
            )}
          </li>
          <li>
            {t(
              'หันหน้าเข้าหาแสงธรรมชาติ (ริมหน้าต่าง) เลี่ยงไฟสีส้มจัดหรือไฟนีออนมืด',
              'Face natural daylight; avoid strong yellow bulbs or dim rooms'
            )}
          </li>
        </ul>
      </div>

      <div className="flex flex-wrap gap-3">
        {!cameraActive ? (
          <button
            type="button"
            onClick={onStartCamera}
            className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800 transition"
          >
            📷 {t('เปิดกล้องถ่ายภาพ', 'Open Camera')}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onCapture}
              className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600 transition"
            >
              ✨ {t('กดถ่ายและวิเคราะห์', 'Capture & Analyze')}
            </button>
            <button
              type="button"
              onClick={onStopCamera}
              className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 transition"
            >
              {t('ปิดกล้อง', 'Cancel')}
            </button>
          </>
        )}

        <label className="cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 transition">
          📁 {t('อัปโหลดรูปหน้าตรง', 'Upload Photo')}
          <input type="file" accept="image/*" onChange={onFileUpload} className="hidden" />
        </label>
      </div>

      {cameraActive && (
        <div className="overflow-hidden rounded-xl border border-stone-300 bg-black max-w-md">
          <video ref={videoRef} className="w-full h-auto" playsInline muted />
        </div>
      )}
    </div>
  );
}

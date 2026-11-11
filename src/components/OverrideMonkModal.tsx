import { MONK_SCALE } from '../lib/color';
import type { MonkLevel, OverrideMode } from '../lib/contracts';
import { useI18n } from '../lib/i18n';

interface Props {
  open: boolean;
  selectedMonk: MonkLevel;
  onSelectMonk: (level: MonkLevel) => void;
  selectedOverrideMode: OverrideMode;
  onSelectOverrideMode: (mode: OverrideMode) => void;
  hasFeatures: boolean;
  onApply: () => void;
  onClose: () => void;
}

export function OverrideMonkModal({
  open,
  selectedMonk,
  onSelectMonk,
  selectedOverrideMode,
  onSelectOverrideMode,
  hasFeatures,
  onApply,
  onClose,
}: Props) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="rounded-2xl border border-stone-300 bg-stone-50 p-5 space-y-4">
      <div className="text-sm font-semibold text-stone-900">
        {t('เลือกเฉดสีผิว Monk Scale ที่ตรงกับผิวจริงของคุณ:', 'Select your true Monk Skin Tone level:')}
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {MONK_SCALE.map((m) => (
          <button
            key={m.level}
            type="button"
            onClick={() => onSelectMonk(m.level)}
            className={`rounded-xl p-1.5 border text-center transition ${
              selectedMonk === m.level
                ? 'border-stone-900 ring-2 ring-stone-900 bg-white'
                : 'border-stone-200 bg-white hover:border-stone-400'
            }`}
          >
            <div className="h-8 w-full rounded" style={{ backgroundColor: m.hex }} />
            <div className="mt-1 text-[11px] font-bold">MST {m.level}</div>
          </button>
        ))}
      </div>

      {hasFeatures && (
        <div className="space-y-2 text-xs">
          <div className="font-semibold text-stone-800">
            {t(
              'เลือกวิธีคำนวณอันเดอร์โทนเมื่อเปลี่ยนระดับความสว่าง L*:',
              'How should undertone be recalculated?'
            )}
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={selectedOverrideMode === 'lightness_only'}
              onChange={() => onSelectOverrideMode('lightness_only')}
            />
            <span>
              {t(
                'แสงในรูปมืด/สว่างไป (ใช้ความสว่าง L* ที่เลือกใหม่ แล้วคำนวณเกณฑ์มุมสีภาพใหม่)',
                'Photo was too dark/bright (update L* and recalibrate image hue threshold)'
              )}
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={selectedOverrideMode === 'replace_all'}
              onChange={() => onSelectOverrideMode('replace_all')}
            />
            <span>
              {t(
                'สีในรูปเพี้ยนทั้งหมด (ตัดคะแนนรูปทิ้ง ใช้เฉดที่เลือกเอง + คะแนนแบบสอบถาม 100%)',
                'Photo color was inaccurate (use selected Monk swatch + 100% quiz score)'
              )}
            </span>
          </label>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onApply}
          className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 transition"
        >
          {t('บันทึกและคำนวณใหม่', 'Apply & Recompute')}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-stone-300 px-4 py-2 text-xs text-stone-700 hover:bg-stone-100 transition"
        >
          {t('ยกเลิก', 'Cancel')}
        </button>
      </div>
    </div>
  );
}

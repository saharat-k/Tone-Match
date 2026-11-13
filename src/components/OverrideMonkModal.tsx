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
    <div className="rounded-3xl border border-[#DDC3AC] bg-white p-6 shadow-studio space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#F4EAE0]">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#D48378]" />
          <h3 className="font-display font-bold text-sm text-[#2A2725]">
            {t('ปรับเลือกระดับสีผิว Monk Scale ด้วยตนเอง:', 'Select Your True Monk Skin Tone Level:')}
          </h3>
        </div>
        <span className="rounded-full bg-[#E4EFE6] px-2.5 py-0.5 text-xs font-bold text-[#23362A]">
          MST {selectedMonk}
        </span>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {MONK_SCALE.map((m) => (
          <button
            key={m.level}
            type="button"
            onClick={() => onSelectMonk(m.level)}
            className={`group rounded-2xl p-1.5 border text-center transition-all duration-200 cursor-pointer ${
              selectedMonk === m.level
                ? 'border-[#4A7259] ring-2 ring-[#4A7259]/30 bg-[#FAF8F5] shadow-xs scale-105'
                : 'border-[#EAD8C7]/70 bg-white hover:border-[#DDC3AC]'
            }`}
          >
            <div
              className="h-9 w-full rounded-xl border border-black/10 shadow-2xs"
              style={{ backgroundColor: m.hex }}
            />
            <div className="mt-1 text-[11px] font-bold text-[#2A2725]">MST {m.level}</div>
          </button>
        ))}
      </div>

      {hasFeatures && (
        <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#EAD8C7]/60 space-y-2.5 text-xs">
          <div className="font-semibold text-[#2A2725]">
            {t('เลือกวิธีคำนวณอันเดอร์โทนเมื่อปรับเปลี่ยนเฉดผิว:', 'Recalibration Mode for Adjusted Tone:')}
          </div>
          <label className="flex items-start gap-2.5 cursor-pointer text-[#55504B]">
            <input
              type="radio"
              checked={selectedOverrideMode === 'lightness_only'}
              onChange={() => onSelectOverrideMode('lightness_only')}
              className="mt-0.5 text-[#4A7259] focus:ring-[#4A7259]"
            />
            <span>
              {t(
                'แสงในรูปมืด/สว่างไป — ปรับค่าความสว่าง L* ใหม่ แล้วคำนวณเกณฑ์มุมสีจากรูปภาพซ้ำ',
                'Photo was over/underexposed — Update lightness L* and recalibrate hue threshold'
              )}
            </span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer text-[#55504B]">
            <input
              type="radio"
              checked={selectedOverrideMode === 'replace_all'}
              onChange={() => onSelectOverrideMode('replace_all')}
              className="mt-0.5 text-[#4A7259] focus:ring-[#4A7259]"
            />
            <span>
              {t(
                'สีในภาพเพี้ยนทั้งหมด — ตัดคะแนนรูปทิ้ง และใช้เฉดสีที่เลือกใหม่ร่วมกับคะแนนแบบสอบถาม 100%',
                'Photo color was skewed — Discard photo score and use selected Monk swatch + 100% quiz score'
              )}
            </span>
          </label>
        </div>
      )}

      <div className="flex gap-2.5 pt-1">
        <button
          type="button"
          onClick={onApply}
          className="rounded-full bg-[#4A7259] px-6 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#3E604A] transition-all duration-200 active:scale-98"
        >
          {t('บันทึกและคำนวณใหม่', 'Apply & Recalculate')}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[#DDC3AC] bg-white px-5 py-2.5 text-xs font-medium text-[#55504B] hover:bg-[#F4EAE0] transition-all duration-200 active:scale-98"
        >
          {t('ยกเลิก', 'Cancel')}
        </button>
      </div>
    </div>
  );
}

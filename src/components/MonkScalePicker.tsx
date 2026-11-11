import { MONK_SCALE } from '../lib/color';
import type { MonkLevel } from '../lib/contracts';
import { useI18n } from '../lib/i18n';

interface Props {
  selectedLevel: MonkLevel;
  onSelect: (level: MonkLevel) => void;
  title?: string;
  showDescriptions?: boolean;
}

export function MonkScalePicker({ selectedLevel, onSelect, title }: Props) {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <p className="text-xs text-stone-600">
        {title ||
          t(
            'เลือกเฉดสีผิวจากมาตรฐาน Monk Skin Tone (1–10) ที่ใกล้เคียงกับสีผิวบริเวณกรามหรือแก้มของคุณมากที่สุด:',
            'Select the Monk Skin Tone swatch (1–10) closest to your jawline/cheek skin:'
          )}
      </p>
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {MONK_SCALE.map((m) => {
          const selected = selectedLevel === m.level;
          return (
            <button
              key={m.level}
              type="button"
              onClick={() => onSelect(m.level)}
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
  );
}

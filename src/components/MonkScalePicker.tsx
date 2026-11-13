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
    <div className="space-y-3.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-obsidian-700 font-medium">
          {title ||
            t(
              'เลือกเฉดสีผิว Monk Skin Tone (1–10) ที่ใกล้เคียงกับผิวบริเวณกรามหรือแก้มของคุณที่สุด:',
              'Select the Monk Skin Tone level (1–10) closest to your jawline or cheek:'
            )}
        </span>
        <span className="rounded-full bg-rose-quartz-100 px-3 py-0.5 text-[11px] font-bold text-rose-quartz-800 border border-rose-quartz-200">
          MST {selectedLevel}
        </span>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 sm:gap-2.5">
        {MONK_SCALE.map((m) => {
          const selected = selectedLevel === m.level;
          return (
            <button
              key={m.level}
              type="button"
              onClick={() => onSelect(m.level)}
              className={`group rounded-2xl p-2 text-center transition-all duration-200 cursor-pointer ${
                selected
                  ? 'border border-rose-quartz-500 ring-2 ring-rose-quartz-400/30 bg-white shadow-studio scale-105'
                  : 'border border-pearl-200/90 bg-white/70 hover:border-rose-quartz-300 hover:bg-white'
              }`}
            >
              <div
                className="h-11 w-full rounded-xl border border-black/10 shadow-2xs transition-transform duration-200 group-hover:scale-98"
                style={{ backgroundColor: m.hex }}
              />
              <div className="mt-1.5 text-xs font-bold text-obsidian-900">MST {m.level}</div>
              <div className="text-[10px] font-mono text-obsidian-400">{m.hex}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

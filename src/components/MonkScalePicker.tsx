import { MONK_SCALE } from '../lib/color';
import type { MonkLevel } from '../lib/contracts';
import { useI18n } from '../lib/i18n';

interface Props {
  selectedLevel: MonkLevel;
  onSelect: (level: MonkLevel) => void;
  title?: string;
  compact?: boolean;
}

export function MonkScalePicker({ selectedLevel, onSelect, title, compact = false }: Props) {
  const { t } = useI18n();

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-obsidian-700 font-medium">
          {title ||
            t(
              'เลือกเฉดสีผิว Monk Skin Tone (1–10) ที่ใกล้เคียงกับผิวบริเวณกรามหรือแก้มของคุณที่สุด:',
              'Select the Monk Skin Tone level (1–10) closest to your jawline or cheek:'
            )}
        </span>
        <span className="shrink-0 rounded-full bg-obsidian-900 px-3 py-1 text-[11px] font-bold text-white shadow-2xs">
          MST {selectedLevel}
        </span>
      </div>

      <div
        className={`grid gap-2 sm:gap-2.5 ${compact ? 'grid-cols-5' : 'grid-cols-5 md:grid-cols-10'}`}
      >
        {MONK_SCALE.map((m) => {
          const selected = selectedLevel === m.level;
          return (
            <button
              key={m.level}
              type="button"
              onClick={() => onSelect(m.level)}
              aria-pressed={selected}
              className={`group relative rounded-2xl p-2 text-center transition-all duration-200 cursor-pointer ${
                selected
                  ? 'animate-swatch-pop border-2 border-obsidian-900 ring-2 ring-rose-quartz-300 bg-white shadow-studio'
                  : 'border border-obsidian-200 bg-white/85 hover:border-obsidian-700 hover:bg-white'
              }`}
            >
              {selected && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-obsidian-900 text-[10px] font-bold text-white shadow-xs">
                  ✓
                </span>
              )}
              <div
                className="h-11 w-full rounded-xl border border-black/10 shadow-2xs transition-transform duration-200 group-hover:scale-[0.98]"
                style={{ backgroundColor: m.hex }}
              />
              <div className="mt-1.5 text-xs font-bold text-obsidian-900 whitespace-nowrap">
                MST {m.level}
              </div>
              <div className="text-[10px] font-mono text-obsidian-500 truncate">{m.hex}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

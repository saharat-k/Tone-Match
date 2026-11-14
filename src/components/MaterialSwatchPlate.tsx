import type { JSX } from 'react';
import { StudioIcon } from './icons/StudioIcons';

export type MaterialSwatchType =
  | 'gold'
  | 'silver'
  | 'vein-warm'
  | 'vein-cool'
  | 'silk-cream'
  | 'cotton-white'
  | 'peach-velvet'
  | 'berry-rose'
  | 'neutral';

export interface MaterialSwatchPlateProps {
  type: MaterialSwatchType;
  label: string;
  sublabel?: string;
  selected: boolean;
  onClick: () => void;
}

export function MaterialSwatchPlate({
  type,
  label,
  sublabel,
  selected,
  onClick,
}: MaterialSwatchPlateProps): JSX.Element {
  const renderMaterialPlate = () => {
    switch (type) {
      case 'gold':
        return (
          <div className="material-gold relative h-10 w-full overflow-hidden rounded-lg luxury-foil-gold shadow-inner border border-amber-300/60">
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/40" />
            <div className="absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 animate-pulse" />
          </div>
        );
      case 'silver':
        return (
          <div className="material-silver relative h-10 w-full overflow-hidden rounded-lg luxury-foil-silver shadow-inner border border-slate-300/80">
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/60" />
          </div>
        );
      case 'vein-warm':
        return (
          <div className="material-vein-warm relative h-10 w-full overflow-hidden rounded-lg bg-[#EFE8DE] border border-[#D5C9B8] flex items-center justify-center gap-3">
            <span className="h-6 w-1.5 rounded-full bg-[#5D8A66] rotate-12 opacity-85 shadow-xs" />
            <span className="h-7 w-2 rounded-full bg-[#789262] -rotate-6 opacity-90 shadow-xs" />
          </div>
        );
      case 'vein-cool':
        return (
          <div className="material-vein-cool relative h-10 w-full overflow-hidden rounded-lg bg-[#EAE8F0] border border-[#CCC7DB] flex items-center justify-center gap-3">
            <span className="h-6 w-1.5 rounded-full bg-[#5C6BC0] rotate-12 opacity-85 shadow-xs" />
            <span className="h-7 w-2 rounded-full bg-[#7E57C2] -rotate-6 opacity-90 shadow-xs" />
          </div>
        );
      case 'silk-cream':
        return (
          <div className="material-silk-cream relative h-10 w-full overflow-hidden rounded-lg bg-[#FAF5EB] border border-[#E8DEC9] shadow-inner flex items-center justify-center">
            <span className="text-[10px] font-mono-telemetry uppercase tracking-widest text-amber-900/60">
              Raw Silk
            </span>
          </div>
        );
      case 'cotton-white':
        return (
          <div className="material-cotton-white relative h-10 w-full overflow-hidden rounded-lg bg-white border border-slate-200 shadow-inner flex items-center justify-center">
            <span className="text-[10px] font-mono-telemetry uppercase tracking-widest text-slate-400">
              Pure White
            </span>
          </div>
        );
      case 'peach-velvet':
        return (
          <div className="material-peach-velvet relative h-10 w-full overflow-hidden rounded-lg bg-gradient-to-r from-[#FF8C66] to-[#E07A5F] shadow-inner border border-[#D46B50]">
            <div className="absolute inset-0 bg-radial from-white/20 to-transparent" />
          </div>
        );
      case 'berry-rose':
        return (
          <div className="material-berry-rose relative h-10 w-full overflow-hidden rounded-lg bg-gradient-to-r from-[#D87093] to-[#9370DB] shadow-inner border border-[#B35375]">
            <div className="absolute inset-0 bg-radial from-white/20 to-transparent" />
          </div>
        );
      case 'neutral':
      default:
        return (
          <div className="material-neutral relative h-10 w-full overflow-hidden rounded-lg bg-gradient-to-r from-[#EFE8DE] via-[#EAE8F0] to-[#FAF5EB] border border-slate-300 flex items-center justify-center">
            <span className="text-[10px] font-mono-telemetry uppercase tracking-widest text-obsidian-500">
              Balanced Dual
            </span>
          </div>
        );
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`swatch-plate group relative flex flex-col justify-between rounded-xl p-3 text-left transition-all duration-200 cursor-pointer ${
        selected
          ? 'border-2 border-obsidian-900 bg-white shadow-studio scale-[1.02]'
          : 'border border-obsidian-200/80 bg-white/70 hover:border-obsidian-400 hover:bg-white shadow-2xs'
      }`}
    >
      {/* Top Indicator & Label */}
      <div className="flex items-start justify-between gap-2 mb-2 w-full">
        <div>
          <span className="block text-xs font-semibold text-obsidian-900 leading-snug">
            {label}
          </span>
          {sublabel && (
            <span className="block text-[11px] text-obsidian-500 font-normal">
              {sublabel}
            </span>
          )}
        </div>
        {selected && (
          <span className="shrink-0 flex h-4 w-4 items-center justify-center rounded-full bg-obsidian-900 text-white">
            <StudioIcon name="check" className="w-2.5 h-2.5" />
          </span>
        )}
      </div>

      {/* Tactile Material Swatch Visual */}
      <div className="w-full mt-auto">
        {renderMaterialPlate()}
      </div>
    </button>
  );
}

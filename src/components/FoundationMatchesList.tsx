import type { FoundationMatch } from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { TiltCard } from './TiltCard';

interface Props {
  matches: FoundationMatch[];
  thOnly: boolean;
  onToggleThOnly: (val: boolean) => void;
  selectedShadeId?: string;
  onSelectShade?: (match: FoundationMatch) => void;
  compact?: boolean;
}

export function FoundationMatchesList({
  matches,
  thOnly,
  onToggleThOnly,
  selectedShadeId,
  onSelectShade,
  compact = false,
}: Props) {
  const { t } = useI18n();

  return (
    <section className="rounded-3xl glass-card p-5 sm:p-7 shadow-studio space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-4 border-b border-pearl-200">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-quartz-500" />
            <h2 className="font-display text-lg sm:text-2xl font-bold text-obsidian-900 leading-snug">
              {t('เฉดรองพื้นที่ตรงกับสีผิวของคุณที่สุด', 'Top Foundation Shade Matches')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-obsidian-500 mt-1">
            {t(
              'คัดกรองความสว่าง (|ΔL*| ≤ 6.0) และจัดอันดับด้วยระยะสี ΔE2000 — แตะการ์ดเพื่อเทียบสี',
              'Filtered by lightness gate (|ΔL*| ≤ 6.0) and CIEDE2000 distance — tap a shade to compare.'
            )}
          </p>
        </div>

        {/* Thai Counter Brand Toggle Pill */}
        <label className="shrink-0 self-start sm:self-center inline-flex items-center gap-2 rounded-full border border-obsidian-200 bg-white px-4 py-2 text-xs font-semibold text-obsidian-900 shadow-2xs hover:border-obsidian-900 transition cursor-pointer select-none whitespace-nowrap">
          <input
            type="checkbox"
            checked={thOnly}
            onChange={(e) => onToggleThOnly(e.target.checked)}
            className="rounded text-obsidian-900 focus:ring-obsidian-900 h-4 w-4 accent-obsidian-900 cursor-pointer"
          />
          <span className="flex items-center gap-1.5">
            <span>🇹🇭</span>
            <span>{t('เฉพาะแบรนด์ในไทย', 'TH Counters Only')}</span>
          </span>
        </label>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-obsidian-200 bg-pearl-50/60 p-8 sm:p-10 text-center space-y-3 text-obsidian-700">
          <div className="text-2xl">🧴</div>
          <div className="text-sm font-bold text-obsidian-900">
            {t(
              'ไม่พบเฉดรองพื้นที่ตรงกับเงื่อนไขตัวกรองปัจจุบัน',
              'No matching foundation shades found under current filter'
            )}
          </div>
          <p className="text-xs text-obsidian-500 max-w-md mx-auto">
            {thOnly
              ? t(
                  'ลองปลดติ๊ก "เฉพาะแบรนด์ในไทย" เพื่อดูเฉดสีจากแบรนด์ระดับสากลเพิ่มเติม หรือปรับความสว่าง Monk Scale',
                  'Try unchecking "TH Counters Only" to browse the full global database of 6,700+ shades.'
                )
              : t(
                  'ลองปรับเลือกระดับเฉดผิว Monk Scale ให้ใกล้เคียงกับสีผิวจริงเพิ่มเติม',
                  'Try adjusting your Monk Skin Tone level.'
                )}
          </p>
        </div>
      ) : compact ? (
        /* Horizontal Row Stack for Side-by-Side Pro Lab */
        <div className="flex flex-col gap-3">
          {matches.map((item, idx) => {
            const isTopMatch = idx === 0;
            const isSelected = selectedShadeId === item.shade.id;
            return (
              <button
                key={item.shade.id}
                type="button"
                onClick={() => onSelectShade?.(item)}
                className={`group w-full text-left rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-2 border-obsidian-900 bg-white ring-2 ring-rose-quartz-200 shadow-studio'
                    : isTopMatch
                      ? 'border border-rose-quartz-300 bg-gradient-to-r from-rose-quartz-50/70 to-white shadow-2xs hover:border-obsidian-900'
                      : 'border border-pearl-200 bg-white/95 hover:border-obsidian-700 hover:shadow-2xs'
                }`}
              >
                {/* Swatch */}
                <div
                  className="h-12 w-12 shrink-0 rounded-xl border border-black/15 shadow-xs"
                  style={{ backgroundColor: item.shade.hex }}
                />

                {/* Details */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-obsidian-500 uppercase tracking-wider truncate">
                      {item.shade.brand}
                    </span>
                    {isTopMatch && (
                      <span className="inline-flex items-center rounded-full bg-rose-quartz-700 px-2 py-0.5 text-[10px] font-bold text-white whitespace-nowrap">
                        ⭐ Best Match
                      </span>
                    )}
                    {item.shade.availableInTH && (
                      <span className="inline-flex items-center rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold text-sage-800 whitespace-nowrap">
                        🇹🇭 เคาน์เตอร์ไทย
                      </span>
                    )}
                  </div>
                  <div className="font-display font-bold text-sm text-obsidian-900 truncate">
                    {item.shade.product} <span className="text-obsidian-400 font-normal">/</span>{' '}
                    <span className="text-rose-quartz-700">{item.shade.name}</span>
                  </div>
                  <div className="text-[11px] font-mono text-obsidian-500">
                    ΔE₀₀: {item.deltaE.toFixed(2)} <span className="text-pearl-300">/</span>{' '}
                    {item.shade.hex}
                  </div>
                </div>

                {/* Match % + Compare Cue */}
                <div className="shrink-0 flex flex-col items-end gap-1.5">
                  <span className="rounded-full bg-rose-quartz-100 px-2.5 py-0.5 text-xs font-bold text-rose-quartz-800 border border-rose-quartz-200 whitespace-nowrap">
                    {item.matchPercent}%
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap transition ${
                      isSelected
                        ? 'bg-obsidian-900 text-white'
                        : 'border border-obsidian-200 bg-pearl-50 text-obsidian-700 group-hover:border-obsidian-900 group-hover:text-obsidian-900'
                    }`}
                  >
                    {isSelected ? t('กำลังเทียบ ✓', 'Comparing ✓') : t('คลิกเทียบสี', 'Compare')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* Full-Width 5-Card Grid for Result Passport */
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {matches.map((item, idx) => {
            const isTopMatch = idx === 0;
            const isSelected = selectedShadeId === item.shade.id;
            return (
              <TiltCard key={item.shade.id} maxTilt={6} className="h-full">
                <button
                  type="button"
                  onClick={() => onSelectShade?.(item)}
                  className={`w-full text-left relative rounded-3xl p-4 flex flex-col justify-between space-y-3.5 h-full transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-2 border-obsidian-900 bg-white ring-2 ring-rose-quartz-200 shadow-studio-hover'
                      : isTopMatch
                        ? 'border border-rose-quartz-400 bg-gradient-to-b from-rose-quartz-50/70 to-white shadow-studio hover:border-obsidian-900'
                        : 'border border-pearl-200 bg-white/95 shadow-2xs hover:border-obsidian-700 hover:bg-white hover:shadow-studio'
                  }`}
                >
                  <div className="space-y-3 min-w-0">
                    {/* Swatch & Match% Row */}
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="h-11 w-11 shrink-0 rounded-2xl border border-black/10 shadow-xs"
                        style={{ backgroundColor: item.shade.hex }}
                      />
                      <div className="flex flex-col items-end gap-1 min-w-0">
                        <span className="rounded-full bg-rose-quartz-100 px-2.5 py-0.5 text-xs font-bold text-rose-quartz-800 border border-rose-quartz-200 whitespace-nowrap">
                          {item.matchPercent}%
                        </span>
                        {isTopMatch && (
                          <span className="rounded-full bg-rose-quartz-700 px-2 py-0.5 text-[10px] font-bold text-white whitespace-nowrap">
                            ⭐ Best
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Product & Shade Info */}
                    <div className="space-y-1 min-w-0">
                      <div className="text-[11px] font-semibold text-obsidian-500 uppercase tracking-wider truncate">
                        {item.shade.brand}
                      </div>
                      <div className="font-display font-bold text-sm text-obsidian-900 leading-snug line-clamp-2">
                        {item.shade.product}
                      </div>
                      <div className="text-xs font-medium text-obsidian-700 truncate">
                        {t('เฉด:', 'Shade:')}{' '}
                        <span className="font-semibold text-obsidian-900">{item.shade.name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-pearl-200/80">
                    {item.shade.availableInTH ? (
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-sage-600 truncate">
                        <span>🇹🇭</span>
                        <span className="truncate">{t('เคาน์เตอร์ไทย', 'TH Counter')}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-[11px] text-obsidian-400 truncate">
                        <span>🌐</span>
                        <span className="truncate">{t('สินค้านำเข้าสากล', 'Global Import')}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-obsidian-400">
                      <span>ΔE₀₀: {item.deltaE.toFixed(2)}</span>
                      <span
                        className={`font-sans rounded-full px-2 py-0.5 font-semibold whitespace-nowrap ${
                          isSelected
                            ? 'bg-obsidian-900 text-white'
                            : 'bg-pearl-100 text-obsidian-700'
                        }`}
                      >
                        {isSelected ? t('กำลังเทียบ ✓', 'Active ✓') : t('เทียบสี', 'Compare')}
                      </span>
                    </div>
                  </div>
                </button>
              </TiltCard>
            );
          })}
        </div>
      )}
    </section>
  );
}

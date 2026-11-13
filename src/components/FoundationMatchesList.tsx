import type { FoundationMatch } from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { TiltCard } from './TiltCard';

interface Props {
  matches: FoundationMatch[];
  thOnly: boolean;
  onToggleThOnly: (val: boolean) => void;
  selectedShadeId?: string;
  onSelectShade?: (match: FoundationMatch) => void;
}

export function FoundationMatchesList({
  matches,
  thOnly,
  onToggleThOnly,
  selectedShadeId,
  onSelectShade,
}: Props) {
  const { t } = useI18n();

  return (
    <section className="rounded-3xl glass-card p-6 sm:p-8 shadow-studio space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-pearl-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-quartz-500" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-obsidian-900">
              {t('เฉดรองพื้นที่ตรงกับสีผิวของคุณที่สุด', 'Top Foundation Shade Matches')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-obsidian-500 mt-1">
            {t(
              'คัดกรองความสว่าง (|ΔL*| ≤ 6.0) และจัดอันดับด้วยระยะการรับรู้สี ΔE2000 พร้อมคะแนนอันเดอร์โทน',
              'Filtered by lightness gate (|ΔL*| ≤ 6.0) and ranked by CIEDE2000 color distance.'
            )}
          </p>
        </div>

        {/* Thai Counter Brand Toggle Pill */}
        <label className="inline-flex items-center gap-2.5 rounded-full border border-pearl-200 bg-white/90 px-4 py-2 text-xs font-semibold text-obsidian-800 shadow-2xs hover:bg-rose-quartz-50/50 hover:border-rose-quartz-300 transition cursor-pointer select-none">
          <input
            type="checkbox"
            checked={thOnly}
            onChange={(e) => onToggleThOnly(e.target.checked)}
            className="rounded text-rose-quartz-500 focus:ring-rose-quartz-400 h-4 w-4"
          />
          <span className="flex items-center gap-1.5">
            <span>🇹🇭</span>
            <span>{t('เฉพาะแบรนด์ที่มีเคาน์เตอร์ในไทย', 'Thailand Counters Only')}</span>
          </span>
        </label>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-pearl-300 bg-pearl-50/60 p-10 text-center space-y-3 text-obsidian-700">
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
                  'ลองปลดติ๊ก "เฉพาะแบรนด์ที่มีเคาน์เตอร์ในไทย" เพื่อดูเฉดสีจากแบรนด์ระดับสากลเพิ่มเติม หรือปรับความสว่าง Monk Scale',
                  'Try unchecking "Thailand Counters Only" to browse the full global database of 6,700+ shades.'
                )
              : t(
                  'ลองปรับเลือกระดับเฉดผิว Monk Scale ให้ใกล้เคียงกับสีผิวจริงเพิ่มเติม',
                  'Try adjusting your Monk Skin Tone level.'
                )}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {matches.map((item, idx) => {
            const isTopMatch = idx === 0;
            const isSelected = selectedShadeId === item.shade.id;
            return (
              <TiltCard key={item.shade.id} maxTilt={7} className="h-full">
                <div
                  onClick={() => onSelectShade?.(item)}
                  className={`relative rounded-3xl p-4.5 flex flex-col justify-between space-y-4 h-full transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-2 border-rose-quartz-500 bg-white ring-2 ring-rose-quartz-300 shadow-studio-hover'
                      : isTopMatch
                        ? 'border border-rose-quartz-400 bg-gradient-to-b from-rose-quartz-50/60 to-white shadow-studio'
                        : 'border border-pearl-200/90 bg-white/90 shadow-2xs hover:border-rose-quartz-300 hover:bg-white hover:shadow-studio'
                  }`}
                >
                  {isTopMatch && (
                    <div className="absolute -top-3 left-4 rounded-full bg-rose-quartz-500 px-3 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                      ⭐ Best Match
                    </div>
                  )}

                  <div className="space-y-3">
                    {/* Swatch & Match% Badge */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="relative">
                        <div
                          className="h-11 w-11 rounded-2xl border border-black/10 shadow-xs"
                          style={{ backgroundColor: item.shade.hex }}
                        />
                        <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-white flex items-center justify-center text-[8px] shadow-2xs">
                          💧
                        </span>
                      </div>

                      <span className="rounded-full bg-rose-quartz-100 px-2.5 py-1 text-xs font-bold text-rose-quartz-800 border border-rose-quartz-200">
                        {item.matchPercent}%
                      </span>
                    </div>

                    {/* Product & Shade Info */}
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-obsidian-500 uppercase tracking-wider">
                        {item.shade.brand}
                      </div>
                      <div className="font-display font-bold text-sm text-obsidian-900 leading-snug line-clamp-2">
                        {item.shade.product}
                      </div>
                      <div className="text-xs font-medium text-obsidian-700">
                        {t('เฉด:', 'Shade:')}{' '}
                        <span className="font-semibold">{item.shade.name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-pearl-200/80">
                    {/* Thai Counter Badge */}
                    {item.shade.availableInTH ? (
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-sage-600">
                        <span>🇹🇭</span>
                        <span>{t('เคาน์เตอร์ไทย (Sephora/Eve)', 'Thailand Counter')}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-[11px] text-obsidian-400">
                        <span>🌐</span>
                        <span>{t('สินค้านำเข้าสากล', 'Global Import')}</span>
                      </div>
                    )}

                    {/* Delta E metric */}
                    <div className="flex items-center justify-between text-[10px] text-obsidian-400 font-mono">
                      <span>ΔE₀₀: {item.deltaE.toFixed(2)}</span>
                      <span>ΔE_eff: {item.deltaEEff.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}
    </section>
  );
}

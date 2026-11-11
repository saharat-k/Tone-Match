import type { FoundationMatch } from '../lib/contracts';
import { useI18n } from '../lib/i18n';

interface Props {
  matches: FoundationMatch[];
  thOnly: boolean;
  onToggleThOnly: (val: boolean) => void;
}

export function FoundationMatchesList({ matches, thOnly, onToggleThOnly }: Props) {
  const { t } = useI18n();

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-900">
            {t('รองพื้นที่ใกล้เคียงสีผิวของคุณที่สุด (Top 5)', 'Top 5 Matching Foundation Shades')}
          </h2>
          <p className="text-xs text-stone-500">
            {t(
              'คัดกรองเฉพาะเฉดที่ความสว่างใกล้เคียงผิว (|ΔL*| ≤ 6.0) และจัดอันดับด้วย ΔE2000 + โบนัสอันเดอร์โทน',
              'Filtered by lightness gate (|ΔL*| ≤ 6.0) and ranked by perceptual ΔE2000 distance.'
            )}
          </p>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-800 cursor-pointer">
          <input
            type="checkbox"
            checked={thOnly}
            onChange={(e) => onToggleThOnly(e.target.checked)}
            className="rounded"
          />
          🇹🇭 {t('เฉพาะแบรนด์ที่มีเคาน์เตอร์ในไทย', 'Thailand Counter Brands Only')}
        </label>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-8 text-center space-y-2 text-stone-600">
          <div className="text-sm font-semibold">
            {t(
              'ไม่พบเฉดรองพื้นที่ตรงกับตัวกรองปัจจุบัน',
              'No matching foundation shades found under current filter'
            )}
          </div>
          <p className="text-xs text-stone-500">
            {thOnly
              ? t(
                  'ลองปลดตัวกรอง "เฉพาะแบรนด์ที่มีเคาน์เตอร์ในไทย" เพื่อดูเฉดสีจากแบรนด์ระดับสากลเพิ่มเติม',
                  'Try unchecking "Thailand Counter Brands Only" to view international brand matches.'
                )
              : t(
                  'ลองปรับเลือกระดับเฉดผิว Monk Scale ที่ใกล้เคียง',
                  'Try adjusting your Monk Skin Tone level.'
                )}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {matches.map((item) => (
            <div
              key={item.shade.id}
              className="rounded-2xl border border-stone-200 p-4 flex flex-col justify-between space-y-3 bg-stone-50/50"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="h-10 w-10 rounded-xl border border-black/15 shrink-0"
                    style={{ backgroundColor: item.shade.hex }}
                  />
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                    {item.matchPercent}% match
                  </span>
                </div>
                <div className="text-xs font-bold uppercase tracking-wide text-stone-500">
                  {item.shade.brand}
                </div>
                <div className="text-sm font-semibold text-stone-900 leading-snug">
                  {item.shade.product}
                </div>
                <div className="text-xs text-stone-700 font-medium">
                  {t('เฉด:', 'Shade:')} <span className="font-bold">{item.shade.specific}</span> (
                  {item.shade.undertone})
                </div>
              </div>
              <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between text-[11px] text-stone-500 font-mono">
                <span>{item.shade.hex}</span>
                <span>ΔE00 = {item.deltaE}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

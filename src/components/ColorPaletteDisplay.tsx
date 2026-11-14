import { useState, type JSX } from 'react';
import type { MakeupPalette, ColorSwatch, Undertone } from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { StudioIcon } from './icons/StudioIcons';

interface Props {
  undertone: Undertone;
  palette: MakeupPalette;
}

export function ColorPaletteDisplay({ undertone, palette }: Props): JSX.Element {
  const { t } = useI18n();
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<'all' | 'lip' | 'blush' | 'eyeshadow'>(
    'all'
  );

  const copyToClipboard = (hex: string) => {
    navigator.clipboard?.writeText(hex).then(() => {
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1800);
    });
  };

  const categories = [
    {
      key: 'lip' as const,
      titleTh: 'ลิปสติก',
      titleEn: 'Lipstick',
      icon: 'palette' as const,
      tag: 'Lip Shades',
    },
    {
      key: 'blush' as const,
      titleTh: 'บลัชออน',
      titleEn: 'Blush',
      icon: 'sparkles' as const,
      tag: 'Cheek Colors',
    },
    {
      key: 'eyeshadow' as const,
      titleTh: 'อายแชโดว์',
      titleEn: 'Eyeshadow',
      icon: 'lux' as const,
      tag: 'Eye Palettes',
    },
  ];

  const visibleCategories =
    activeCategory === 'all' ? categories : categories.filter((c) => c.key === activeCategory);

  return (
    <section className="rounded-3xl chiseled-glass p-6 sm:p-8 shadow-studio space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-pearl-200">
        <div>
          <div className="flex items-center gap-2.5">
            <StudioIcon name="palette" className="w-5 h-5 text-atelier-gold" />
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-obsidian-900 tracking-tight">
              {t('ตลับสีเครื่องสำอางที่เข้ากับคุณ', 'Curated Cosmetic Compact Pans')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-obsidian-500 mt-1">
            {t(
              `จับคู่เฉดตามทฤษฎีสีส่วนบุคคลสำหรับอันเดอร์โทน ${undertone.toUpperCase()} และระดับความสว่าง ${palette.depthGroup.toUpperCase()}`,
              `Tailored color harmony for ${undertone.toUpperCase()} undertone and ${palette.depthGroup.toUpperCase()} skin depth.`
            )}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap rounded-full border border-obsidian-200 bg-white p-1 text-xs font-semibold self-start sm:self-auto shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`rounded-full px-3.5 py-1 transition cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-obsidian-900 text-white shadow-xs'
                : 'text-obsidian-700 hover:text-obsidian-900'
            }`}
          >
            {t('ทั้งหมด', 'All')}
          </button>
          {categories.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setActiveCategory(c.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 transition cursor-pointer ${
                activeCategory === c.key
                  ? 'bg-obsidian-900 text-white shadow-xs'
                  : 'text-obsidian-700 hover:text-obsidian-900'
              }`}
            >
              <StudioIcon name={c.icon} className="w-3.5 h-3.5" />
              <span>{t(c.titleTh, c.titleEn)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        {visibleCategories.map((cat) => {
          const group = palette[cat.key];
          return (
            <div key={cat.key} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-obsidian-900 flex items-center gap-2">
                  <StudioIcon name={cat.icon} className="w-4 h-4 text-obsidian-700" />
                  <span>{t(cat.titleTh, cat.titleEn)}</span>
                  <span className="text-xs font-normal text-obsidian-400 font-mono-telemetry">
                    ({cat.tag})
                  </span>
                </h3>
                <span className="text-[11px] text-obsidian-500 font-mono-telemetry flex items-center gap-1">
                  <StudioIcon name="copy" className="w-3 h-3 text-obsidian-400" />
                  <span>{t('แตะที่สีเพื่อคัดลอก Hex', 'Tap swatch to copy hex')}</span>
                </span>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5 font-mono-telemetry">
                  <StudioIcon name="check" className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {t('เฉดสีที่ขับผิวให้เปล่งประกาย (Harmonious Accents)', 'Harmonious Accents')}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {group.recommended.map((item: ColorSwatch) => (
                    <button
                      key={item.hex}
                      type="button"
                      onClick={() => copyToClipboard(item.hex)}
                      className="group relative rounded-2xl border border-pearl-200 bg-white/90 p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-obsidian-400 hover:shadow-studio cursor-pointer"
                    >
                      <div
                        className="h-14 w-full rounded-xl border border-black/10 shadow-xs transition-transform duration-200 group-hover:scale-98"
                        style={{ backgroundColor: item.hex }}
                      />
                      <div className="mt-2.5 text-xs font-serif font-bold text-obsidian-900 truncate">
                        {t(item.nameTh, item.nameEn)}
                      </div>
                      <div className="text-[10px] text-obsidian-400 font-mono-telemetry">
                        {item.hex}
                      </div>

                      {copiedHex === item.hex && (
                        <span className="absolute top-2 right-2 rounded-full bg-obsidian-900 px-2 py-0.5 text-[9px] font-bold text-white shadow-md">
                          {t('คัดลอกแล้ว!', 'Copied!')}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {group.avoid && group.avoid.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="text-xs font-semibold text-rose-quartz-700 flex items-center gap-1.5 font-mono-telemetry">
                    <StudioIcon name="close" className="w-3.5 h-3.5 text-rose-quartz-600" />
                    <span>{t('เฉดสีที่ควรเลี่ยง (Dissonant Tones)', 'Dissonant Tones')}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {group.avoid.map((item: ColorSwatch) => (
                      <button
                        key={item.hex}
                        type="button"
                        onClick={() => copyToClipboard(item.hex)}
                        className="group relative rounded-2xl border border-rose-quartz-200/60 bg-rose-quartz-50/40 p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-quartz-300 hover:shadow-studio cursor-pointer"
                      >
                        <div
                          className="h-12 w-full rounded-xl border border-black/10 shadow-xs transition-transform duration-200 group-hover:scale-98"
                          style={{ backgroundColor: item.hex }}
                        />
                        <div className="mt-2 text-xs font-serif font-medium text-obsidian-700 truncate">
                          {t(item.nameTh, item.nameEn)}
                        </div>
                        <div className="text-[10px] text-obsidian-400 font-mono-telemetry">
                          {item.hex}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

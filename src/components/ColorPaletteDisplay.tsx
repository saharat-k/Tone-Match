import type { MakeupPalette, ColorSwatch, Undertone } from '../lib/contracts';
import { useI18n } from '../lib/i18n';

interface Props {
  undertone: Undertone;
  palette: MakeupPalette;
}

export function ColorPaletteDisplay({ undertone, palette }: Props) {
  const { t } = useI18n();

  const categories = [
    { key: 'lip' as const, titleTh: '💄 ลิปสติก (Lipstick)', titleEn: '💄 Lipstick' },
    { key: 'blush' as const, titleTh: '🌸 บลัชออน (Blush)', titleEn: '🌸 Blush' },
    { key: 'eyeshadow' as const, titleTh: '✨ อายแชโดว์ (Eyeshadow)', titleEn: '✨ Eyeshadow' },
  ];

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-xs space-y-6">
      <div>
        <h2 className="text-xl font-bold text-stone-900">
          {t(
            'พาเลทสีลิปสติก บลัชออน และอายแชโดว์ที่เหมาะกับคุณ',
            'Recommended Lip, Blush & Eyeshadow Palettes'
          )}
        </h2>
        <p className="text-xs text-stone-500">
          {t(
            `ออกแบบตามทฤษฎีสีสำหรับอันเดอร์โทน ${undertone.toUpperCase()} และความลึกสีผิวระดับ ${palette.depthGroup.toUpperCase()}`,
            `Tailored for ${undertone.toUpperCase()} undertone and ${palette.depthGroup.toUpperCase()} skin depth.`
          )}
        </p>
      </div>

      {categories.map((cat) => {
        const group = palette[cat.key];
        return (
          <div
            key={cat.key}
            className="space-y-3 border-t border-stone-100 pt-4 first:border-t-0 first:pt-0"
          >
            <h3 className="text-sm font-bold text-stone-900">{t(cat.titleTh, cat.titleEn)}</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-2">
                <div className="text-xs font-semibold text-emerald-800">
                  ✓ {t('สีที่แนะนำ (ขับผิวให้สว่างผ่อง)', 'Recommended Shades')}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {group.recommended.map((sw: ColorSwatch) => (
                    <div
                      key={sw.hex}
                      className="rounded-xl border border-stone-200 p-2.5 bg-white space-y-1.5"
                    >
                      <div
                        className="h-10 w-full rounded-lg border border-black/10"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <div className="text-xs font-medium text-stone-800 leading-tight">
                        {t(sw.nameTh, sw.nameEn)}
                      </div>
                      <div className="text-[10px] font-mono text-stone-400">{sw.hex}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-rose-800">
                  ✕ {t('สีที่ควรเลี่ยง (อาจทำให้หน้าหมอง/ลอย)', 'Shades to Avoid')}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {group.avoid.map((sw: ColorSwatch) => (
                    <div
                      key={sw.hex}
                      className="rounded-xl border border-rose-100 bg-rose-50/40 p-2.5 space-y-1.5"
                    >
                      <div
                        className="h-10 w-full rounded-lg border border-black/10"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <div className="text-xs font-medium text-stone-700 leading-tight">
                        {t(sw.nameTh, sw.nameEn)}
                      </div>
                      <div className="text-[10px] font-mono text-stone-400">{sw.hex}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

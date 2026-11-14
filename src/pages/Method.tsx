import type { JSX } from 'react';
import { useI18n } from '../lib/i18n';
import { StudioIcon } from '../components/icons/StudioIcons';

export function Method(): JSX.Element {
  const { t } = useI18n();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full chiseled-glass px-4 py-1 text-xs font-semibold text-obsidian-800 shadow-2xs">
          <StudioIcon name="lux" className="w-3.5 h-3.5 text-atelier-gold" />
          <span className="font-mono-telemetry tracking-wide text-[11px] text-obsidian-700">
            Optical Metrology & Vision Architecture
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-obsidian-900 tracking-tight">
          {t(
            'หลักการทำงาน วิทยาศาสตร์สี และเอกสารอ้างอิง',
            'Methodology, Colorimetry Science & References'
          )}
        </h1>
        <p className="text-xs sm:text-sm text-obsidian-500 leading-relaxed max-w-2xl">
          {t(
            'รายละเอียดอัลกอริทึม การสกัดพิกเซลผิว การปรับสมดุลแสงขาว และสมการคำนวณความเข้ากันได้ของสีรองพื้น',
            'Under-the-hood vision pipeline, white balance algorithms, and color difference mathematics.'
          )}
        </p>
      </div>

      <section className="rounded-3xl chiseled-glass p-7 sm:p-9 space-y-4 text-sm text-obsidian-700 leading-relaxed shadow-studio">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-obsidian-900 font-mono-telemetry text-xs font-bold text-white">
            01
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian-900">
            {t(
              'การสกัดสีผิว 4 บริเวณด้วยโมเดลสำเร็จรูปและการตัดจุดเพี้ยน (4-ROI Extraction)',
              '4-ROI Facial Skin Extraction & Outlier Rejection'
            )}
          </h2>
        </div>
        <p>
          {t(
            'ใช้โมเดลสำเร็จรูป Google MediaPipe Face Landmarker (478 จุด) และ Multiclass Selfie Segmentation (selfie_multiclass_256x256.tflite) เพื่อแยกพิกเซลผิวหน้าออกจากเส้นผม (หน้าม้า) แว่นตา และเสื้อผ้า จากนั้นคำนวณค่ามัธยฐาน CIELAB ของหน้าผาก แก้มซ้ายล่าง แก้มขวาล่าง และคาง หากจุดใดมีระยะห่างสี ΔE2000 ห่างจากค่ากลางของกลุ่มเกิน 6.0 ระบบจะตัดจุดนั้นทิ้งอัตโนมัติ',
            'Uses pre-trained MediaPipe Face Landmarker (478 landmarks) and Multiclass Selfie Segmentation to isolate facial skin from bangs, glasses, and clothing across forehead, left/right lower cheeks, and chin, automatically rejecting any ROI with ΔE2000 > 6.0 from the group median.'
          )}
        </p>
      </section>

      <section className="rounded-3xl chiseled-glass p-7 sm:p-9 space-y-4 text-sm text-obsidian-700 leading-relaxed shadow-studio">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-obsidian-900 font-mono-telemetry text-xs font-bold text-white">
            02
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian-900">
            {t(
              'การปรับสมดุลแสงขาว (Sclera + Clamped Shades-of-Gray WB)',
              'White Balance Calibration (Sclera + Clamped Shades-of-Gray)'
            )}
          </h2>
        </div>
        <p>
          {t(
            'หลีกเลี่ยงการใช้ Gray-World แบบทั้งภาพที่มักถูกเสื้อสีสดหรือผมดำดึงให้สีเพี้ยน โดยใช้อัลกอริทึม Shades-of-Gray (Minkowski norm p=6; Finlayson & Trezzi, 2004) เฉพาะพิกเซลที่ความอิ่มตัวสีต่ำ ร่วมกับจุดอ้างอิงตาขาว (Sclera) และจำกัดเพดานตัวคูณแก้สีไว้ในช่วง [0.88, 1.15]',
            'Combines Shades-of-Gray (p=6; Finlayson & Trezzi, 2004) on unsaturated non-hair/non-clothing pixels with sclera reference points, clamping channel gains to [0.88, 1.15].'
          )}
        </p>
      </section>

      <section className="rounded-3xl chiseled-glass p-7 sm:p-9 space-y-4 text-sm text-obsidian-700 leading-relaxed shadow-studio">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-obsidian-900 font-mono-telemetry text-xs font-bold text-white">
            03
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian-900">
            {t(
              'การคำนวณ ITA°, มุมสี h_ab, และ Zero-Training Weighted k-NN',
              'CIELAB ITA°, Hue Angle h_ab & Zero-Training Weighted k-NN'
            )}
          </h2>
        </div>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm font-mono-telemetry">
          <li>
            <strong className="text-obsidian-900 font-serif text-sm">
              Individual Typology Angle (ITA°):
            </strong>{' '}
            <code className="bg-white/80 px-2 py-0.5 rounded border border-pearl-200 text-obsidian-900">
              ITA° = atan2(L* - 50, b*) × 180 / π
            </code>{' '}
            (Chardon et al., 1991; Ly et al., 2020)
          </li>
          <li>
            <strong className="text-obsidian-900 font-serif text-sm">Hue Angle (h_ab):</strong>{' '}
            <code className="bg-white/80 px-2 py-0.5 rounded border border-pearl-200 text-obsidian-900">
              h_ab = atan2(b*, a*) × 180 / π
            </code>
          </li>
          <li>
            <strong className="text-obsidian-900 font-serif text-sm">Zero-Training k-NN:</strong>{' '}
            {t(
              'คำนวณระยะสี ΔE2000 เทียบกับฐานข้อมูลรองพื้น 6,779 เฉด โดยกรองเฉดที่มีความต่างความสว่าง |ΔL*| ≤ 6.0 และเลือก 15 เพื่อนบ้านที่ใกล้ที่สุดเพื่อประมาณค่าอันเดอร์โทนและเลือกรองพื้นที่ดีที่สุด',
              'Evaluates CIEDE2000 against 6,779 foundation shades with lightness gate |ΔL*| ≤ 6.0 and k=15 nearest neighbors.'
            )}
          </li>
        </ul>
      </section>

      <section className="rounded-3xl chiseled-glass p-7 sm:p-9 space-y-4 text-sm text-obsidian-700 leading-relaxed shadow-studio">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-obsidian-900 font-mono-telemetry text-xs font-bold text-white">
            04
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian-900">
            {t('สมการระยะห่างสีสากล CIEDE2000 (ΔE₀₀)', 'CIEDE2000 Color Difference Equation (ΔE₀₀)')}
          </h2>
        </div>
        <p>
          {t(
            'ใช้สมการมาตรฐานสากล ISO/CIE 11664-6:2014 (Sharma, Wu, Dalal, 2005) ในการวัดระยะห่างความรู้สึกของมนุษย์ระหว่างสีผิวจริงและสีรองพื้น โดยค่า ΔE₀₀ < 1.5 ถือว่ากลมกลืนจนตาเปล่าแยกไม่ออก (Imperceptible Match)',
            'Uses standard ISO/CIE 11664-6:2014 formula to measure perceptual color differences. A value of ΔE₀₀ < 1.5 indicates an imperceptible difference to the human eye.'
          )}
        </p>
      </section>
    </div>
  );
}

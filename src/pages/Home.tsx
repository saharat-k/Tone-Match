import { Link } from 'react-router';
import { MONK_SCALE } from '../lib/color';
import { useI18n } from '../lib/i18n';

export function Home() {
  const { t } = useI18n();

  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-gradient-to-br from-amber-50 via-rose-50 to-stone-100 p-8 md:p-12 border border-stone-200 shadow-sm">
        <div className="max-w-3xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-semibold text-emerald-900">
            🔒{' '}
            {t(
              'ประมวลผลในเบราว์เซอร์ 100% — รูปไม่ถูกส่งออกจากเครื่องของคุณ',
              '100% In-Browser Processing — Your photo never leaves your device'
            )}
          </span>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-stone-900">
            {t(
              'วิเคราะห์อันเดอร์โทนสีผิว และจับคู่เฉดเครื่องสำอางที่ใช่สำหรับคุณ',
              'Discover Your Skin Undertone & Matching Cosmetics'
            )}
          </h1>
          <p className="text-base md:text-lg text-stone-700 leading-relaxed">
            {t(
              'ผสานวิทยาศาสตร์สีมาตรฐานสากล (CIELAB, ITA°, ΔE2000) โมเดลตรวจจับใบหน้าและแยกเส้นผมสำเร็จรูปของ Google MediaPipe และฐานข้อมูลรองพื้นจริงกว่า 6,700 เฉด โดยไม่ต้องสมัครสมาชิกและไม่มีค่าใช้จ่าย',
              'Powered by CIELAB colorimetry (ITA°, ΔE2000), pre-trained Google MediaPipe face & hair segmentation, and 6,700+ real foundation shades via Zero-Training k-NN.'
            )}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/analyze"
              className="rounded-xl bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white shadow hover:bg-stone-800 transition"
            >
              {t('เริ่มวิเคราะห์สีผิว (รูปถ่าย + แบบสอบถาม)', 'Start Analysis (Photo + Quiz)')}
            </Link>
            <Link
              to="/analyze?mode=manual"
              className="rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-stone-800 border border-stone-300 hover:bg-stone-100 transition"
            >
              {t('เลือกเฉดผิวเองจาก Monk Scale', 'Pick Monk Shade Manually')}
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-stone-900">
          {t(
            'ครอบคลุมทุกระดับสีผิวตามมาตรฐาน Monk Skin Tone Scale (1–10)',
            'Inclusive Across All 10 Monk Skin Tone Levels'
          )}
        </h2>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {MONK_SCALE.map((m) => (
            <div
              key={m.level}
              className="rounded-xl border border-stone-200 bg-white p-2 text-center shadow-xs"
            >
              <div
                className="h-12 w-full rounded-lg border border-black/10"
                style={{ backgroundColor: m.hex }}
              />
              <div className="mt-1.5 text-xs font-semibold text-stone-800">MST {m.level}</div>
              <div className="text-[10px] text-stone-500 font-mono">{m.hex}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-2">
          <div className="text-sm font-bold text-amber-800">01 · Pre-trained Vision</div>
          <h3 className="font-semibold text-stone-900">
            {t('สกัดสีผิว 4 จุด ตัดหน้าม้าและแว่นตาอัตโนมัติ', '4-Region Skin Extraction & Outlier Filtering')}
          </h3>
          <p className="text-sm text-stone-600">
            {t(
              'ใช้โมเดลสำเร็จรูป MediaPipe Face Landmarker และ Multiclass Segmentation คัดเฉพาะผิวหน้าผาก แก้มล่าง และคาง พร้อมปรับสมดุลแสงขาวอัตโนมัติ',
              'Uses MediaPipe Face Landmarker & Multiclass Segmentation to sample forehead, lower cheeks, and chin while rejecting occluded regions.'
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-2">
          <div className="text-sm font-bold text-rose-800">02 · Zero-Training Hybrid</div>
          <h3 className="font-semibold text-stone-900">
            {t(
              'สมการสีศาสตร์ + Weighted k-NN + แบบสอบถาม',
              'Colorimetry + Weighted k-NN + Undertone Quiz'
            )}
          </h3>
          <p className="text-sm text-stone-600">
            {t(
              'คำนวณมุมสีผิว h_ab คู่กับเพื่อนบ้านใกล้สุด 15 เฉดในปริภูมิ CIELAB และยืนยันผลด้วยแบบสอบถามอันเดอร์โทน 4 ข้อ',
              'Combines CIELAB hue angle h_ab with 15-nearest-neighbor cosmetic swatches and a 4-question undertone quiz.'
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-2">
          <div className="text-sm font-bold text-emerald-800">03 · Pluggable Architecture</div>
          <h3 className="font-semibold text-stone-900">
            {t(
              'รองพื้นระดับสินค้าจริง + พาเลทลิป/บลัช/อายแชโดว์',
              'Real Foundation Matches + Full Color Palettes'
            )}
          </h3>
          <p className="text-sm text-stone-600">
            {t(
              'กรองความสว่าง |ΔL*| ≤ 6.0 ก่อนเรียงด้วย ΔE2000 พร้อมตัวกรองแบรนด์ที่มีเคาน์เตอร์ในไทย และรองรับการต่อยอดเชื่อม ML API',
              'Two-stage ΔE2000 foundation ranking with a Thailand counter brand filter and pluggable ML/API adapters.'
            )}
          </p>
        </div>
      </section>
    </div>
  );
}

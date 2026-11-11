import { useI18n } from '../lib/i18n';

export function Method() {
  const { t } = useI18n();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold text-stone-900">
        {t(
          'หลักการทำงาน สมการสีศาสตร์ และเอกสารอ้างอิง',
          'Methodology, Colorimetry Formulas & Academic References'
        )}
      </h1>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3 text-sm text-stone-700 leading-relaxed">
        <h2 className="text-base font-bold text-stone-900">
          1.{' '}
          {t(
            'การสกัดสีผิว 4 บริเวณด้วยโมเดลสำเร็จรูปและการตัดจุดเพี้ยน',
            '4-ROI Facial Skin Extraction & Outlier Rejection'
          )}
        </h2>
        <p>
          {t(
            'ใช้โมเดลสำเร็จรูป Google MediaPipe Face Landmarker (478 จุด) และ Multiclass Selfie Segmentation (selfie_multiclass_256x256.tflite) เพื่อแยกพิกเซลผิวหน้าออกจากเส้นผม (หน้าม้า) แว่นตา และเสื้อผ้า จากนั้นคำนวณค่ามัธยฐาน CIELAB ของหน้าผาก แก้มซ้ายล่าง แก้มขวาล่าง และคาง หากจุดใดมีระยะห่างสี ΔE2000 ห่างจากค่ากลางของกลุ่มเกิน 6.0 ระบบจะตัดจุดนั้นทิ้งอัตโนมัติ',
            'Uses pre-trained MediaPipe Face Landmarker (478 landmarks) and Multiclass Selfie Segmentation to isolate facial skin from bangs, glasses, and clothing across forehead, left/right lower cheeks, and chin, automatically rejecting any ROI with ΔE2000 > 6.0 from the group median.'
          )}
        </p>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3 text-sm text-stone-700 leading-relaxed">
        <h2 className="text-base font-bold text-stone-900">
          2.{' '}
          {t(
            'การปรับสมดุลแสงขาว (Sclera + Clamped Shades-of-Gray)',
            'White Balance Calibration (Sclera + Clamped Shades-of-Gray)'
          )}
        </h2>
        <p>
          {t(
            'หลีกเลี่ยงการใช้ Gray-World แบบทั้งภาพที่มักถูกเสื้อสีสดหรือผมดำดึงให้สีเพี้ยน โดยใช้อัลกอริทึม Shades-of-Gray (Minkowski norm p=6; Finlayson & Trezzi, 2004) เฉพาะพิกเซลที่ความอิ่มตัวสีต่ำ ร่วมกับจุดอ้างอิงตาขาว (Sclera) และจำกัดเพดานตัวคูณแก้สีไว้ในช่วง [0.88, 1.15]',
            'Combines Shades-of-Gray (p=6; Finlayson & Trezzi, 2004) on unsaturated non-hair/non-clothing pixels with sclera reference points, clamping channel gains to [0.88, 1.15].'
          )}
        </p>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3 text-sm text-stone-700 leading-relaxed">
        <h2 className="text-base font-bold text-stone-900">
          3.{' '}
          {t(
            'การคำนวณ ITA°, มุมสี h_ab, และ Zero-Training Weighted k-NN',
            'CIELAB ITA°, Hue Angle h_ab & Zero-Training Weighted k-NN'
          )}
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Individual Typology Angle (ITA°):</strong>{' '}
            <code>ITA° = atan2(L* - 50, b*) × 180 / π</code> (Chardon et al., 1991; Ly et al., 2020)
          </li>
          <li>
            <strong>Zero-Training Hybrid Undertone Score:</strong>{' '}
            {t(
              'ผสานคะแนนมุมสีผิว h_ab = atan2(b*, a*) เทียบเส้นค่ากลางตามระดับ L* (50%) เข้ากับ Distance-Weighted k-NN (k=15, น้ำหนัก 1/(ΔE2000+0.5)²) บนฐานข้อมูลรองพื้นจริง 6,779 เฉด (50%) แล้วรวมกับแบบสอบถามอันเดอร์โทน 4 ข้อในสัดส่วน 60:40',
              'Combines L*-calibrated hue angle h_ab (50%) with inverse-distance weighted k-NN (k=15) over 6,779 foundation shades (50%), fused 60/40 with the 4-question undertone quiz.'
            )}
          </li>
          <li>
            <strong>Perceptual Match%:</strong>{' '}
            <code>Match% = round(100 × exp(-(ΔE2000 / 8.0)²))</code> (Sharma, Wu & Dalal, 2005)
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-2 text-xs text-stone-600">
        <h2 className="text-sm font-bold text-stone-900">
          {t('เอกสารอ้างอิงทางวิชาการ (Academic References)', 'Academic References')}
        </h2>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            Ly, B. C. K., Dyer, E. B., Feig, J. L., Chien, A. L., & Del Bino, S. (2020). Research
            Techniques Made Simple: Cutaneous Colorimetry: A Reliable Technique for Objective Skin
            Color Measurement. <em>Journal of Investigative Dermatology</em>, 140(1), 3–12.e1.
          </li>
          <li>
            Chardon, A., Cretois, I., & Hourseau, C. (1991). Skin colour typology and suntanning
            pathways. <em>International Journal of Cosmetic Science</em>, 13(4), 191–208.
          </li>
          <li>
            Sharma, G., Wu, W., & Dalal, E. N. (2005). The CIEDE2000 color-difference formula:
            Implementation notes, supplementary test data, and mathematical observations.{' '}
            <em>Color Research & Application</em>, 30(1), 21–30.
          </li>
          <li>
            Finlayson, G. D., & Trezzi, E. (2004). Shades of gray and colour constancy.{' '}
            <em>Proc. IS&T/SID 12th Color Imaging Conference</em>, 37–41.
          </li>
        </ol>
      </section>
    </div>
  );
}

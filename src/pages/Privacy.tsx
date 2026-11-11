import { useI18n } from '../lib/i18n';

export function Privacy() {
  const { t } = useI18n();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold text-stone-900">
        {t(
          'นโยบายความเป็นส่วนตัวและสัญญาอนุญาตข้อมูล (Open Source Credits)',
          'Privacy Policy & Open Data Attributions'
        )}
      </h1>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3 text-sm text-stone-700">
        <h2 className="text-base font-bold text-stone-900">
          🔒{' '}
          {t(
            'การคุ้มครองข้อมูลภาพถ่ายใบหน้า (Zero-Upload Guarantee)',
            'Zero-Upload Facial Privacy Guarantee'
          )}
        </h2>
        <p>
          {t(
            'ในโหมดเริ่มต้นของ ToneMatch การตรวจจับใบหน้าและการคำนวณสีผิวทั้งหมดทำงานอยู่ในหน่วยความจำชั่วคราว (RAM) ของเว็บเบราว์เซอร์บนอุปกรณ์ของคุณ รูปภาพของคุณไม่เคยถูกส่งออกไปยังเซิร์ฟเวอร์ใด ๆ และไม่มีการเก็บรูปลงในคุกกี้หรือหน่วยความจำถาวร ระบบจะเก็บเฉพาะค่าตัวเลขผลลัพธ์ (CIELAB และคำตอบแบบสอบถาม) ไว้ใน sessionStorage ชั่วคราวเพื่อให้กดรีเฟรชหน้าผลลัพธ์ได้เท่านั้น',
            'In default local mode, all facial landmark detection and color calculations run entirely inside your browser RAM. Photos are never uploaded to any server and never written to storage. Only numerical CIELAB coordinates and quiz answers are kept in sessionStorage for page-refresh continuity.'
          )}
        </p>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3 text-sm text-stone-700">
        <h2 className="text-base font-bold text-stone-900">
          📜 {t('เครดิตแหล่งข้อมูลสาธารณะและโมเดลสำเร็จรูป', 'Open Data & Pre-trained Model Credits')}
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>
              The Pudding Makeup Shades Dataset (<code>allShades.csv</code>):
            </strong>{' '}
            MIT License — Copyright © 2019 The Pudding (Amber Thomas & Ofunne Amaka, archived via
            TidyTuesday 2021-03-30).
          </li>
          <li>
            <strong>Monk Skin Tone (MST) Scale:</strong> Creative Commons Attribution 4.0
            International (CC BY 4.0) — Dr. Ellis Monk & Google Skin Tone Research (
            <code>skintone.google</code>).
          </li>
          <li>
            <strong>Google MediaPipe Face Landmarker & Selfie Multiclass Segmenter:</strong> Apache
            License 2.0.
          </li>
        </ul>
      </section>
    </div>
  );
}

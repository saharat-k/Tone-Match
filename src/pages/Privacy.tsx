import { useI18n } from '../lib/i18n';

export function Privacy() {
  const { t } = useI18n();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#E4EFE6] px-3.5 py-1 text-xs font-semibold text-[#23362A] border border-[#C9DFCE]">
          <span>🔒 Privacy-by-Design & Open Data</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#2A2725]">
          {t(
            'นโยบายความเป็นส่วนตัวและสัญญาอนุญาตข้อมูล (Open Source Credits)',
            'Privacy Pledge & Open Data Attributions'
          )}
        </h1>
        <p className="text-xs sm:text-sm text-[#7E7771]">
          {t(
            'คำมั่นสัญญาด้านความปลอดภัยของภาพถ่ายใบหน้า และการให้เครดิตแหล่งข้อมูลโอเพนซอร์ส',
            'Our privacy architecture and full attributions for open-source datasets and pre-trained models.'
          )}
        </p>
      </div>

      <section className="rounded-3xl border border-[#C9DFCE] bg-gradient-to-br from-[#F3F7F4] via-white to-white p-6 sm:p-8 space-y-3.5 text-sm text-[#324D3C] leading-relaxed shadow-studio">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔒</span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#23362A]">
            {t(
              'การคุ้มครองข้อมูลภาพถ่ายใบหน้า (Zero-Upload Guarantee)',
              'Zero-Upload Facial Privacy Guarantee'
            )}
          </h2>
        </div>
        <p>
          {t(
            'ในโหมดเริ่มต้นของ ToneMatch การตรวจจับใบหน้าและการคำนวณสีผิวทั้งหมดทำงานอยู่ในหน่วยความจำชั่วคราว (RAM) ของเว็บเบราว์เซอร์บนอุปกรณ์ของคุณ รูปภาพของคุณไม่เคยถูกส่งออกไปยังเซิร์ฟเวอร์ใด ๆ และไม่มีการเก็บรูปลงในคุกกี้หรือหน่วยความจำถาวร ระบบจะเก็บเฉพาะค่าตัวเลขผลลัพธ์ (CIELAB และคำตอบแบบสอบถาม) ไว้ใน sessionStorage ชั่วคราวเพื่อให้กดรีเฟรชหน้าผลลัพธ์ได้เท่านั้น',
            'In default local mode, all facial landmark detection and color calculations run entirely inside your browser RAM. Photos are never uploaded to any server and never written to storage. Only numerical CIELAB coordinates and quiz answers are kept in sessionStorage for page-refresh continuity.'
          )}
        </p>
      </section>

      <section className="rounded-3xl border border-[#EAD8C7]/80 bg-white p-6 sm:p-8 space-y-3.5 text-sm text-[#55504B] shadow-studio">
        <div className="flex items-center gap-2 text-[#4A7259]">
          <span className="text-xl">📜</span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#2A2725]">
            {t('เครดิตแหล่งข้อมูลสาธารณะและโมเดลสำเร็จรูป', 'Open Data & Pre-trained Model Credits')}
          </h2>
        </div>
        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm leading-relaxed">
          <li>
            <strong className="text-[#2A2725]">
              The Pudding Makeup Shades Dataset (<code>allShades.csv</code>):
            </strong>{' '}
            MIT License — Copyright © 2019 The Pudding (Amber Thomas & Ofunne Amaka, archived via
            TidyTuesday 2021-03-30).
          </li>
          <li>
            <strong className="text-[#2A2725]">Monk Skin Tone (MST) Scale:</strong> Creative Commons
            Attribution 4.0 International (CC BY 4.0) — Dr. Ellis Monk & Google Skin Tone Research (
            <code>skintone.google</code>).
          </li>
          <li>
            <strong className="text-[#2A2725]">
              Google MediaPipe Face Landmarker & Selfie Multiclass Segmenter:
            </strong>{' '}
            Apache License 2.0.
          </li>
        </ul>
      </section>

      <section className="rounded-3xl border border-[#EAD8C7]/80 bg-white p-6 sm:p-8 space-y-3.5 text-sm text-[#55504B] shadow-studio">
        <div className="flex items-center gap-2 text-[#9E7A5E]">
          <span className="text-xl">⚖️</span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#2A2725]">
            {t('ข้อสงวนสิทธิ์เครื่องหมายการค้า (Trademark Disclaimer)', 'Trademark Disclaimer')}
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-[#7E7771]">
          {t(
            'ชื่อแบรนด์ ชื่อสินค้า และเครื่องหมายการค้าทั้งหมดที่ปรากฏในการแนะนำผลิตภัณฑ์รองพื้น เป็นทรัพย์สินของเจ้าของสิทธิ์แต่ละราย การแสดงชื่อในเว็บไซต์นี้เป็นไปตามหลักการใช้งานโดยชอบธรรม (Nominative Fair Use) เพื่อระบุเฉดสีและเพื่อการศึกษาเท่านั้น โดยมิได้รับการสนับสนุนหรือมีความเกี่ยวข้องทางการค้ากับแบรนด์ดังกล่าว',
            'All brand names, product names, and trademarks referenced in foundation recommendations are the property of their respective owners. Their display adheres to Nominative Fair Use solely for shade identification and educational purposes, without endorsement or commercial affiliation.'
          )}
        </p>
      </section>

      <section className="rounded-3xl border border-[#EAD8C7]/80 bg-white p-6 sm:p-8 space-y-3.5 text-sm text-[#55504B] shadow-studio">
        <div className="flex items-center gap-2 text-[#4A7259]">
          <span className="text-xl">🛡️</span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#2A2725]">
            {t('ความสอดคล้องตามกฎหมาย PDPA & GDPR', 'PDPA & GDPR Compliance')}
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-[#7E7771]">
          {t(
            'ระบบปฏิบัติตามหลักการลดการเก็บข้อมูล (Data Minimization) และความเป็นส่วนตัวโดยการออกแบบ (Privacy by Design) โดยไม่มีการเก็บรวบรวมข้อมูลส่วนบุคคลที่ระบุตัวตนได้ (PII) หรือข้อมูลชีวมาตร (Biometric Templates) ใด ๆ บนเซิร์ฟเวอร์',
            'ToneMatch adheres to Data Minimization and Privacy by Design principles. No personally identifiable information (PII) or biometric templates are collected or processed on any server.'
          )}
        </p>
      </section>
    </div>
  );
}

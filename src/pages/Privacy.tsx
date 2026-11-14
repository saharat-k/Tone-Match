import type { JSX } from 'react';
import { useI18n } from '../lib/i18n';
import { StudioIcon } from '../components/icons/StudioIcons';

export function Privacy(): JSX.Element {
  const { t } = useI18n();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full chiseled-glass px-4 py-1 text-xs font-semibold text-obsidian-800 shadow-2xs">
          <StudioIcon name="shield" className="w-3.5 h-3.5 text-emerald-600" />
          <span className="font-mono-telemetry tracking-wide text-[11px] text-obsidian-700">
            Biometric Privacy Architecture & Open Data
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-obsidian-900 tracking-tight">
          {t(
            'นโยบายความเป็นส่วนตัวและสัญญาอนุญาตข้อมูล (Open Source Credits)',
            'Privacy Pledge & Open Data Attributions'
          )}
        </h1>
        <p className="text-xs sm:text-sm text-obsidian-500 leading-relaxed max-w-2xl">
          {t(
            'คำมั่นสัญญาด้านความปลอดภัยของภาพถ่ายใบหน้า และการให้เครดิตแหล่งข้อมูลโอเพนซอร์ส',
            'Our privacy architecture and full attributions for open-source datasets and pre-trained models.'
          )}
        </p>
      </div>

      <section className="rounded-3xl chiseled-glass p-7 sm:p-9 space-y-4 text-sm text-obsidian-700 leading-relaxed shadow-studio border-emerald-500/20">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            <StudioIcon name="shield" className="w-4 h-4" />
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian-900">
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

      <section className="rounded-3xl chiseled-glass p-7 sm:p-9 space-y-4 text-sm text-obsidian-700 leading-relaxed shadow-studio">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-atelier-gold/15 text-atelier-gold">
            <StudioIcon name="sparkles" className="w-4 h-4" />
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian-900">
            {t('เครดิตแหล่งข้อมูลสาธารณะและโมเดลสำเร็จรูป', 'Open Data & Pre-trained Model Credits')}
          </h2>
        </div>
        <ul className="list-disc pl-5 space-y-2.5 text-xs sm:text-sm font-mono-telemetry">
          <li>
            <strong className="text-obsidian-900 font-serif text-sm">
              The Pudding Makeup Shades Dataset (<code>allShades.csv</code>):
            </strong>{' '}
            MIT License — Copyright © 2019 The Pudding (Amber Thomas & Ofunne Amaka, archived via
            TidyTuesday 2021-03-30).
          </li>
          <li>
            <strong className="text-obsidian-900 font-serif text-sm">
              Monk Skin Tone (MST) Scale:
            </strong>{' '}
            Creative Commons Attribution 4.0 International (CC BY 4.0) — Dr. Ellis Monk & Google
            Skin Tone Research (<code>skintone.google</code>).
          </li>
          <li>
            <strong className="text-obsidian-900 font-serif text-sm">
              Google MediaPipe Face Landmarker & Selfie Multiclass Segmenter:
            </strong>{' '}
            Apache License 2.0.
          </li>
        </ul>
      </section>

      <section className="rounded-3xl chiseled-glass p-7 sm:p-9 space-y-4 text-sm text-obsidian-700 leading-relaxed shadow-studio">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-obsidian-100 text-obsidian-800">
            <StudioIcon name="sliders" className="w-4 h-4" />
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian-900">
            {t('ข้อสงวนสิทธิ์เครื่องหมายการค้า (Trademark Disclaimer)', 'Trademark Disclaimer')}
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-obsidian-500 font-mono-telemetry">
          {t(
            'ชื่อแบรนด์และชื่อผลิตภัณฑ์เครื่องสำอางทั้งหมดที่ปรากฏในระบบนี้ (เช่น NARS, Fenty Beauty, Maybelline, MAC ฯลฯ) เป็นเครื่องหมายการค้าของเจ้าของลิขสิทธิ์แต่ละราย การอ้างอิงถึงชื่อดังกล่าวมีจุดประสงค์เพื่อระบุเฉดสีในการเปรียบเทียบเชิงวิชาการและการแนะนำสำหรับผู้บริโภคตามหลักการใช้งานโดยชอบธรรม (Nominative Fair Use) เท่านั้น โดยไม่มีความเกี่ยวข้องหรือได้รับการสนับสนุนจากเจ้าของเครื่องหมายการค้าดังกล่าว',
            'All cosmetic brand names and product names displayed in this project are trademarks of their respective owners. Mention of them is solely for nominative fair-use identification and consumer shade matching reference.'
          )}
        </p>
      </section>
    </div>
  );
}

import type { QualityIssue } from '../lib/contracts';
import { useI18n } from '../lib/i18n';

interface Props {
  issues: QualityIssue[];
}

export function QualityWarningBanner({ issues }: Props) {
  const { t } = useI18n();
  if (!issues || issues.length === 0) return null;

  return (
    <div className="rounded-2xl bg-[#FFF9E6] border border-[#F3DE9C] p-4 text-xs text-[#7A5B0B] space-y-1.5 shadow-2xs">
      <div className="flex items-center gap-2 font-bold text-sm text-[#8C660D]">
        <span>⚠️</span>
        <span>{t('คำแนะนำเรื่องสภาพแสงในภาพ:', 'Lighting Quality Notice:')}</span>
      </div>
      <p className="leading-relaxed">
        {t(
          'ระบบตรวจพบว่าแสงในภาพอาจมืด สว่าง หรือมีแสงไฟสีส้มสะท้อนมากเกินไป เราได้จำกัดเพดานการปรับสีเพื่อป้องกันความคลาดเคลื่อน คุณสามารถถ่ายใหม่ในแสงธรรมชาติ หรือเลือกเฉดผิวเองจาก Monk Scale ได้เสมอ',
          'Extreme brightness or color cast detected. Sclera gains were clamped to preserve true skin undertone, or you can pick your shade manually.'
        )}
      </p>
    </div>
  );
}

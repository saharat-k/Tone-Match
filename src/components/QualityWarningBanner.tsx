import type { QualityIssue } from '../lib/contracts';
import { useI18n } from '../lib/i18n';

interface Props {
  issues: QualityIssue[];
}

export function QualityWarningBanner({ issues }: Props) {
  const { t } = useI18n();
  if (!issues || issues.length === 0) return null;

  return (
    <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-900 space-y-1.5">
      <div className="font-semibold">
        ⚠️ {t('คำเตือนสภาพแสงในรูป:', 'Lighting Quality Notice:')}
      </div>
      <p>
        {t(
          'ตรวจพบว่าแสงในภาพมืด/สว่างเกินไปหรือมีแสงสีเพี้ยนแรง ระบบได้จำกัดเพดานแก้สีไว้แล้ว แต่คุณสามารถถ่ายใหม่ในแสงธรรมชาติ หรือสลับไปเลือกเฉดผิวเองจาก Monk Scale ได้',
          'Strong lighting cast or extreme brightness detected. Gains were safely clamped, or you can switch to manual Monk selection.'
        )}
      </p>
    </div>
  );
}

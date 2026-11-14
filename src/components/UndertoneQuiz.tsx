import type { QuizAnswer } from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { UNDERTONE_QUIZ_QUESTIONS } from '../lib/scoring';
import { MaterialSwatchPlate, type MaterialSwatchType } from './MaterialSwatchPlate';

interface Props {
  answers: QuizAnswer[];
  onChange: (index: number, answer: QuizAnswer) => void;
}

export function UndertoneQuiz({ answers, onChange }: Props) {
  const { t } = useI18n();

  const getMaterialType = (questionId: string, value: QuizAnswer): MaterialSwatchType => {
    if (questionId === 'jewelry') {
      if (value === 1) return 'gold';
      if (value === -1) return 'silver';
      return 'neutral';
    }
    if (questionId === 'veins') {
      if (value === 1) return 'vein-warm';
      if (value === -1) return 'vein-cool';
      return 'neutral';
    }
    if (questionId === 'white_shirt') {
      if (value === 1) return 'silk-cream';
      if (value === -1) return 'cotton-white';
      return 'neutral';
    }
    if (questionId === 'bare_lip_top') {
      if (value === 1) return 'peach-velvet';
      if (value === -1) return 'berry-rose';
      return 'neutral';
    }
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      {UNDERTONE_QUIZ_QUESTIONS.map((q, qIdx) => (
        <div key={q.id} className="rounded-2xl chiseled-glass p-5 shadow-studio space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-obsidian-900 text-[10px] font-mono-telemetry font-bold text-white">
              0{qIdx + 1}
            </span>
            <div className="text-sm font-serif font-bold text-obsidian-900 leading-snug tracking-tight">
              {t(q.titleTh, q.titleEn)}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {q.options.map((opt) => {
              const active = answers[qIdx] === opt.value;
              return (
                <MaterialSwatchPlate
                  key={opt.value}
                  type={getMaterialType(q.id, opt.value)}
                  label={t(opt.labelTh, opt.labelEn)}
                  selected={active}
                  onClick={() => onChange(qIdx, opt.value)}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

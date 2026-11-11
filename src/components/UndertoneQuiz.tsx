import type { QuizAnswer } from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { UNDERTONE_QUIZ_QUESTIONS } from '../lib/scoring';

interface Props {
  answers: QuizAnswer[];
  onChange: (index: number, answer: QuizAnswer) => void;
}

export function UndertoneQuiz({ answers, onChange }: Props) {
  const { t } = useI18n();

  return (
    <div className="space-y-5">
      {UNDERTONE_QUIZ_QUESTIONS.map((q, qIdx) => (
        <div key={q.id} className="space-y-2">
          <div className="text-sm font-medium text-stone-900">
            {t(q.titleTh, q.titleEn)}
          </div>
          <div className="grid sm:grid-cols-3 gap-2">
            {q.options.map((opt) => {
              const active = answers[qIdx] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange(qIdx, opt.value)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    active
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100'
                  }`}
                >
                  {t(opt.labelTh, opt.labelEn)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

import type { QuizAnswer } from '../lib/contracts';
import { useI18n } from '../lib/i18n';
import { UNDERTONE_QUIZ_QUESTIONS } from '../lib/scoring';

interface Props {
  answers: QuizAnswer[];
  onChange: (index: number, answer: QuizAnswer) => void;
}

export function UndertoneQuiz({ answers, onChange }: Props) {
  const { t } = useI18n();

  const getOptionBadge = (questionId: string, value: QuizAnswer) => {
    if (questionId === 'veins') {
      if (value === 1) {
        return (
          <span className="flex items-center gap-1">
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#5D8A66] shadow-2xs border border-white" />
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#789262] shadow-2xs border border-white -ml-2" />
          </span>
        );
      }
      if (value === -1) {
        return (
          <span className="flex items-center gap-1">
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#5C6BC0] shadow-2xs border border-white" />
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#7E57C2] shadow-2xs border border-white -ml-2" />
          </span>
        );
      }
      return <span className="text-xs text-obsidian-400">⚖️</span>;
    }

    if (questionId === 'jewelry') {
      if (value === 1) {
        return (
          <span className="inline-block h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-[#D4AF37] to-[#F3E5AB] shadow-2xs border border-white" />
        );
      }
      if (value === -1) {
        return (
          <span className="inline-block h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-[#B0BEC5] to-[#ECEFF1] shadow-2xs border border-white" />
        );
      }
      return <span className="text-xs text-obsidian-400">✨</span>;
    }

    if (questionId === 'white_shirt') {
      if (value === 1) {
        return (
          <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#FDF6E2] border border-pearl-300 shadow-2xs" />
        );
      }
      if (value === -1) {
        return (
          <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#FFFFFF] border border-obsidian-400 shadow-2xs" />
        );
      }
      return <span className="text-xs text-obsidian-400">👔</span>;
    }

    if (questionId === 'bare_lip_top') {
      if (value === 1) {
        return (
          <span className="flex items-center gap-1">
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#FF7F50] shadow-2xs border border-white" />
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#E07A5F] shadow-2xs border border-white -ml-2" />
          </span>
        );
      }
      if (value === -1) {
        return (
          <span className="flex items-center gap-1">
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#D87093] shadow-2xs border border-white" />
            <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#9370DB] shadow-2xs border border-white -ml-2" />
          </span>
        );
      }
      return <span className="text-xs text-obsidian-400">💄</span>;
    }

    return null;
  };

  return (
    <div className="space-y-4">
      {UNDERTONE_QUIZ_QUESTIONS.map((q, qIdx) => (
        <div
          key={q.id}
          className="rounded-2xl glass-card-subtle p-4 sm:p-5 shadow-2xs space-y-3"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-quartz-100 text-[11px] font-bold text-rose-quartz-800">
              {qIdx + 1}
            </span>
            <div className="text-sm font-semibold text-obsidian-900 leading-snug">
              {t(q.titleTh, q.titleEn)}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            {q.options.map((opt) => {
              const active = answers[qIdx] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange(qIdx, opt.value)}
                  className={`group flex items-center justify-between gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition-all duration-200 cursor-pointer ${
                    active
                      ? 'border-rose-quartz-500 bg-rose-quartz-50/80 text-rose-quartz-800 ring-1 ring-rose-quartz-400 shadow-xs'
                      : 'border-pearl-200 bg-white/80 text-obsidian-700 hover:border-rose-quartz-300 hover:bg-white hover:text-obsidian-900'
                  }`}
                >
                  <span className="leading-tight">{t(opt.labelTh, opt.labelEn)}</span>
                  <div className="shrink-0">{getOptionBadge(q.id, opt.value)}</div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

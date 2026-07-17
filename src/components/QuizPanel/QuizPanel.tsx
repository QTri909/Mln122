'use client';

import { CheckCircle2, ChevronLeft, ChevronRight, XCircle } from 'lucide-react';

export interface QuizItem {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface QuizPanelProps {
  quiz: QuizItem;
  index: number;
  total: number;
  score: number;
  maxScore: number;
  selectedAnswer: string | null;
  quizState: 'unanswered' | 'correct' | 'incorrect';
  disabled?: boolean;
  onSelect: (option: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizPanel({
  quiz,
  index,
  total,
  score,
  maxScore,
  selectedAnswer,
  quizState,
  disabled,
  onSelect,
  onPrev,
  onNext,
}: QuizPanelProps) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-surface shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <p className="text-sm font-bold text-foreground">
          Câu {index + 1} / {total}
        </p>
        <p className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
          {score}/{maxScore}
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        <p className="text-sm font-semibold leading-relaxed text-foreground">{quiz.question}</p>

        <div className="space-y-2.5">
          {quiz.options.map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const isCorrect = option === quiz.answer;
            let style =
              'border-border bg-surface hover:border-primary/40 hover:bg-primary-soft/40';

            if (quizState !== 'unanswered') {
              if (isCorrect) {
                style = 'border-success/50 bg-success/10 text-foreground';
              } else if (isSelected) {
                style = 'border-accent-m/50 bg-accent-m/10 text-foreground';
              } else {
                style = 'border-border/60 bg-surface-muted/50 text-muted opacity-70';
              }
            } else if (isSelected) {
              style = 'border-primary bg-primary-soft text-foreground';
            }

            return (
              <button
                key={option}
                type="button"
                disabled={quizState !== 'unanswered' || disabled}
                onClick={() => onSelect(option)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs transition ${style}`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                    quizState !== 'unanswered' && isCorrect
                      ? 'bg-success text-white'
                      : isSelected
                        ? 'bg-primary text-white'
                        : 'bg-surface-muted text-muted'
                  }`}
                >
                  {LETTERS[idx]}
                </span>
                <span className="flex-1 font-medium leading-snug">{option}</span>
                {quizState !== 'unanswered' && isCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                )}
                {quizState !== 'unanswered' && isSelected && !isCorrect && (
                  <XCircle className="h-4 w-4 shrink-0 text-accent-m" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border px-5 py-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted disabled:opacity-40 hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Câu trước
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={index >= total - 1}
          className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white disabled:opacity-40 hover:bg-primary-hover"
        >
          Câu sau
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

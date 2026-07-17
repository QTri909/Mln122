'use client';

import { CheckCircle2, Circle } from 'lucide-react';

interface QuestionSidebarProps {
  total: number;
  currentIndex: number;
  answered?: Record<number, 'correct' | 'incorrect' | 'done'>;
  onSelect: (index: number) => void;
  title?: string;
}

export default function QuestionSidebar({
  total,
  currentIndex,
  answered = {},
  onSelect,
  title = 'Danh sách câu hỏi',
}: QuestionSidebarProps) {
  return (
    <aside className="flex h-full flex-col rounded-2xl border border-border bg-surface shadow-sm">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-bold text-foreground">{title}</h2>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
        {Array.from({ length: total }).map((_, idx) => {
          const active = idx === currentIndex;
          const state = answered[idx];
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(idx)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                active
                  ? 'bg-primary text-white'
                  : 'text-muted hover:bg-surface-muted hover:text-foreground'
              }`}
            >
              {state === 'correct' || state === 'done' ? (
                <CheckCircle2
                  className={`h-4 w-4 ${active ? 'text-white' : 'text-success'}`}
                />
              ) : state === 'incorrect' ? (
                <CheckCircle2
                  className={`h-4 w-4 ${active ? 'text-white' : 'text-accent-m'}`}
                />
              ) : (
                <Circle className={`h-4 w-4 ${active ? 'text-white' : 'text-border'}`} />
              )}
              Câu {idx + 1}
            </button>
          );
        })}
      </div>
    </aside>
  );
}

'use client';

interface LessonSidebarProps {
  titles: string[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

export default function LessonSidebar({ titles, currentIndex, onSelect }: LessonSidebarProps) {
  const progress = titles.length ? Math.round(((currentIndex + 1) / titles.length) * 100) : 0;

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-border bg-surface shadow-sm">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-bold text-foreground">Nội dung bài học</h2>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
        {titles.map((title, idx) => {
          const active = idx === currentIndex;
          const done = idx < currentIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(idx)}
              className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                active
                  ? 'bg-primary-soft text-primary'
                  : 'text-muted hover:bg-surface-muted hover:text-foreground'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  active
                    ? 'bg-primary text-white'
                    : done
                      ? 'bg-success/15 text-success'
                      : 'bg-surface-muted text-muted'
                }`}
              >
                {idx + 1}
              </span>
              <span className={`text-xs leading-snug ${active ? 'font-semibold' : 'font-medium'}`}>
                {title}
              </span>
            </button>
          );
        })}
      </div>
      <div className="border-t border-border px-4 py-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
          <span className="text-muted">Tiến độ bài học</span>
          <span className="text-primary">
            {currentIndex + 1}/{titles.length} · {progress}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </aside>
  );
}

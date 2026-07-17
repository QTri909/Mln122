'use client';

import dynamic from 'next/dynamic';

const Live2DCanvas = dynamic(() => import('@/components/Live2DCanvas/Live2DCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center text-xs text-muted">Đang tải…</div>
  ),
});

export type InstructorStatus =
  | 'idle'
  | 'teaching'
  | 'listening'
  | 'thinking'
  | 'explaining'
  | 'grading';

interface InstructorPanelProps {
  audioAnalyser: AnalyserNode | null;
  motion: string | null;
  status: InstructorStatus;
  isPlaying: boolean;
}

const STATUS_LABEL: Record<InstructorStatus, string> = {
  idle: 'Sẵn sàng',
  teaching: 'Đang giảng',
  listening: 'Đang nghe',
  thinking: 'Đang suy nghĩ',
  explaining: 'Đang giải thích',
  grading: 'Đang chấm điểm',
};

export default function InstructorPanel({
  audioAnalyser,
  motion,
  status,
  isPlaying,
}: InstructorPanelProps) {
  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-4 py-3 shrink-0">
        <div>
          <p className="text-sm font-bold text-foreground">Shizuku</p>
          <p className="text-[10px] font-medium text-muted">Giảng viên ảo</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          {STATUS_LABEL[status]}
        </span>
      </div>

      {/* Avatar Container - Full height flex-1 */}
      <div className="relative z-10 mx-3 my-3 flex-1 overflow-hidden rounded-xl border border-border bg-gradient-to-b from-primary-soft/60 to-surface-muted">
        <Live2DCanvas audioAnalyser={audioAnalyser} motion={motion} isPlaying={isPlaying} />
      </div>
    </aside>
  );
}

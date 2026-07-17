'use client';

import { Loader2, Mic, Star, Volume2 } from 'lucide-react';
import type { OralEvaluation } from '@/services/api';

export type OralExamState =
  | 'idle'
  | 'reading_question'
  | 'waiting_answer'
  | 'evaluating'
  | 'finished';

interface OralPanelProps {
  question: string;
  index: number;
  total: number;
  examState: OralExamState;
  isRecording: boolean;
  isProcessing: boolean;
  studentAnswer: string;
  recordingDuration?: string;
  evaluation: OralEvaluation | null;
  onStart: () => void;
  onRecordStart: () => void;
  onRecordEnd: () => void;
  onRetry: () => void;
  onNext: () => void;
  onListenFeedback: () => void;
}

export default function OralPanel({
  question,
  index,
  total,
  examState,
  isRecording,
  isProcessing,
  studentAnswer,
  recordingDuration = '00:00',
  evaluation,
  onStart,
  onRecordStart,
  onRecordEnd,
  onRetry,
  onNext,
  onListenFeedback,
}: OralPanelProps) {
  return (
    <div className="flex h-full flex-col gap-3 lg:flex-row">
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <p className="text-sm font-bold text-foreground">
            Câu hỏi {index + 1} / {total}
          </p>
          {examState === 'evaluating' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-2.5 py-1 text-[10px] font-bold text-warning">
              <Loader2 className="h-3 w-3 animate-spin" />
              Đang chấm điểm
            </span>
          )}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="rounded-xl border border-primary/20 bg-primary-soft/50 p-4">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-primary">
              Câu hỏi của Shizuku
            </p>
            <p className="text-sm font-semibold leading-relaxed text-foreground">{question}</p>
          </div>

          {examState === 'idle' && (
            <div className="flex justify-center py-8">
              <button
                type="button"
                onClick={onStart}
                disabled={isProcessing}
                className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-md shadow-primary/20 hover:bg-primary-hover disabled:opacity-50"
              >
                Bắt đầu vấn đáp
              </button>
            </div>
          )}

          {(examState === 'waiting_answer' || examState === 'reading_question') && (
            <div className="flex flex-col items-center gap-3 py-6">
              <button
                type="button"
                onMouseDown={onRecordStart}
                onMouseUp={onRecordEnd}
                onTouchStart={onRecordStart}
                onTouchEnd={onRecordEnd}
                disabled={examState === 'reading_question' || isProcessing}
                className={`flex h-16 w-16 items-center justify-center rounded-full border-4 shadow-lg transition disabled:opacity-40 ${
                  isRecording
                    ? 'animate-pulse border-red-300 bg-red-500 text-white'
                    : 'border-primary/30 bg-primary text-white hover:bg-primary-hover'
                }`}
              >
                <Mic className="h-6 w-6" />
              </button>
              <p className="text-xs text-muted">
                {isRecording
                  ? 'Đang thu âm… thả để gửi'
                  : 'Nhấn giữ micro để trả lời câu hỏi'}
              </p>
            </div>
          )}

          {(examState === 'evaluating' || examState === 'finished') && studentAnswer && (
            <div className="rounded-xl border border-border bg-surface-muted p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold text-foreground">
                  Câu trả lời của bạn ({recordingDuration})
                </p>
              </div>
              <div className="mb-3 flex h-8 items-center gap-0.5">
                {Array.from({ length: 32 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full bg-primary/50"
                    style={{ height: `${25 + ((i * 13) % 75)}%` }}
                  />
                ))}
              </div>
              <p className="text-xs italic leading-relaxed text-muted">&ldquo;{studentAnswer}&rdquo;</p>
              {examState === 'evaluating' && (
                <p className="mt-3 flex items-center gap-2 text-xs font-medium text-warning">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Đang chấm điểm… Vui lòng chờ trong giây lát
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {examState === 'finished' && evaluation && (
        <div className="flex w-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm lg:w-72 xl:w-80">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
            Kết quả đánh giá
          </p>
          <p className="text-3xl font-extrabold text-primary">
            {evaluation.score.toFixed(1)} <span className="text-lg text-muted">/ 10</span>
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-bold text-success">
              {evaluation.label}
            </span>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < evaluation.stars ? 'fill-warning text-warning' : 'text-border'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 flex-1">
            <p className="mb-1.5 text-xs font-bold text-foreground">Nhận xét của Shizuku</p>
            <p className="text-xs leading-relaxed text-muted">{evaluation.comment}</p>
          </div>

          <button
            type="button"
            onClick={onListenFeedback}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-xs font-bold text-foreground hover:border-primary/40"
          >
            <Volume2 className="h-3.5 w-3.5 text-primary" />
            Nghe nhận xét
          </button>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onRetry}
              className="flex-1 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted hover:text-foreground"
            >
              Thi lại
            </button>
            <button
              type="button"
              onClick={onNext}
              className="flex-1 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              Câu tiếp
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

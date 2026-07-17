'use client';

import { Maximize2, Mic, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface BottomToolbarProps {
  isPlaying: boolean;
  isMuted: boolean;
  isRecording: boolean;
  isProcessing: boolean;
  isInterrupted: boolean;
  onPauseResume: () => void;
  onToggleMute: () => void;
  onRaiseHandStart: () => void;
  onRaiseHandEnd: () => void;
  onResumeLecture?: () => void;
  onFullscreen?: () => void;
}

function Waveform({ active }: { active: boolean }) {
  return (
    <div className="flex h-6 flex-1 items-center gap-0.5 px-3 max-w-[280px] md:max-w-[340px]">
      {Array.from({ length: 24 }).map((_, i) => (
        <span
          key={i}
          className={`wave-bar w-0.5 rounded-full bg-primary/70 ${active ? '' : 'opacity-30'}`}
          style={{
            height: `${30 + ((i * 13) % 70)}%`,
            animationDelay: `${(i % 8) * 0.08}s`,
            animationPlayState: active ? 'running' : 'paused',
          }}
        />
      ))}
    </div>
  );
}

export default function BottomToolbar({
  isPlaying,
  isMuted,
  isRecording,
  isProcessing,
  isInterrupted,
  onPauseResume,
  onToggleMute,
  onRaiseHandStart,
  onRaiseHandEnd,
  onResumeLecture,
  onFullscreen,
}: BottomToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-4 py-2 shadow-sm">
      {/* Left Area: Fullscreen Controls */}
      <div className="flex w-36 justify-start">
        <button
          type="button"
          onClick={onFullscreen}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-semibold text-foreground hover:border-primary/40 transition"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Toàn màn hình</span>
        </button>
      </div>

      {/* Center Area: Consolidated Player + Mic */}
      <div className="flex flex-1 max-w-[620px] items-center gap-3 rounded-xl border border-border bg-surface-muted/60 px-4 py-1.5 justify-between">
        <button
          type="button"
          onClick={onPauseResume}
          className="flex h-8 w-8 items-center justify-center shrink-0 rounded-lg bg-primary text-white hover:bg-primary-hover shadow-md transition"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
        </button>

        <Waveform active={isPlaying} />

        {/* Mic / Raise Hand Button */}
        <div className="shrink-0 flex items-center pr-1 border-r border-border mr-1">
          {isInterrupted ? (
            <button
              type="button"
              onClick={onResumeLecture}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-primary-hover shadow transition"
            >
              Tiếp tục
            </button>
          ) : (
            <button
              type="button"
              onMouseDown={onRaiseHandStart}
              onMouseUp={onRaiseHandEnd}
              onMouseLeave={() => {
                if (isRecording) onRaiseHandEnd();
              }}
              onTouchStart={onRaiseHandStart}
              onTouchEnd={onRaiseHandEnd}
              disabled={isProcessing}
              className={`flex h-8 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm transition disabled:opacity-50 ${isRecording
                  ? 'animate-pulse bg-red-500 text-white'
                  : 'bg-surface border border-border text-foreground hover:border-primary/40'
                }`}
            >
              <Mic className="h-3.5 w-3.5 text-primary" />
              <span className="hidden md:inline">
                {isRecording ? 'Đang ghi âm…' : 'Giơ tay'}
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="flex h-8 w-8 items-center justify-center shrink-0 rounded-lg bg-surface border border-border text-foreground hover:border-primary/40 transition"
        >
          {isMuted ? <VolumeX className="h-4 w-4 text-muted" /> : <Volume2 className="h-4 w-4 text-primary" />}
        </button>
      </div>

      {/* Right Area: Status Branding */}
      <div className="flex w-36 justify-end text-[10px] font-bold text-muted tracking-widest uppercase">
        MLN122 Audio Engine
      </div>
    </div>
  );
}

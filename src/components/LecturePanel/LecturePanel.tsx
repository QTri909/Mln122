'use client';

import SlidePresenter from '@/components/SlidePresenter';

interface LecturePanelProps {
  currentSlide: number;
  totalSlides: number;
  onNext: () => void;
  onPrev: () => void;
}

export default function LecturePanel({
  currentSlide,
  totalSlides,
  onNext,
  onPrev,
}: LecturePanelProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <SlidePresenter
        currentSlide={currentSlide}
        totalSlides={totalSlides}
        onNext={onNext}
        onPrev={onPrev}
      />
    </div>
  );
}

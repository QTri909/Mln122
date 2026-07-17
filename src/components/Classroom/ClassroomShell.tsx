'use client';

import { Settings } from 'lucide-react';
import ModeTabs, { type ClassroomMode } from './ModeTabs';
import BottomToolbar from './BottomToolbar';
import lecturesData from '@/data/lectures.json';

interface ClassroomShellProps {
  mode: ClassroomMode;
  onModeChange: (mode: ClassroomMode) => void;
  onOpenSettings: () => void;
  onBackHome: () => void;
  sidebar: React.ReactNode;
  center: React.ReactNode;
  subtitle: string;
  currentSlide: number;
  instructor: React.ReactNode;
  toolbar: React.ComponentProps<typeof BottomToolbar>;
}

export default function ClassroomShell({
  mode,
  onModeChange,
  onOpenSettings,
  onBackHome,
  sidebar,
  center,
  subtitle,
  currentSlide,
  instructor,
  toolbar,
}: ClassroomShellProps) {
  return (
    <div className="bg-classroom-atmosphere flex h-screen flex-col overflow-hidden">
      {/* Global Header */}
      <header className="shrink-0 border-b border-border/80 bg-surface/90 backdrop-blur z-20">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="flex items-center gap-2 rounded-xl hover:opacity-80"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-xs font-extrabold text-white">
                ML
              </div>
              <div className="text-left">
                <p className="text-sm font-extrabold text-foreground">MLN122</p>
                <p className="text-[10px] font-semibold text-primary">Virtual Classroom</p>
              </div>
            </button>
            <nav className="ml-4 hidden items-center gap-4 text-xs font-medium text-muted lg:flex">
              <button type="button" onClick={onBackHome} className="hover:text-primary">
                Trang chủ
              </button>
              <span>Giới thiệu</span>
              <span>Hướng dẫn</span>
              <span>Liên hệ</span>
            </nav>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground shadow-sm hover:border-primary/40"
          >
            <Settings className="h-4 w-4 text-primary" />
            Cài đặt
          </button>
        </div>
      </header>

      {/* Prominent Tab Navigation in Sub-header */}
      <div className="shrink-0 border-b border-border bg-surface-muted/30 py-2.5 flex justify-center z-10">
        <div className="w-full max-w-[500px] px-4">
          <ModeTabs active={mode} onChange={onModeChange} />
        </div>
      </div>

      {/* Main Content Area - Scrollable wrapper. Since it spans full width (w-full), the scrollbar is at the far right edge of the screen! */}
      <div className="w-full flex-1 overflow-y-auto flex flex-col items-center scrollbar-thin">
        {/* Columns Grid Wrapper */}
        <div className="w-full max-w-[1440px] px-3 py-3 md:px-5 md:py-4 shrink-0 flex flex-col">
          {/* Columns Grid - Constrained to fit viewport height between Tabs and Footer exactly */}
          <div className="h-[calc(100vh-210px)] min-h-[500px] shrink-0 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
            <div className="lg:col-span-3 xl:col-span-2 flex flex-col min-h-0 h-full overflow-hidden">
              {sidebar}
            </div>
            <div className="lg:col-span-5 xl:col-span-6 flex flex-col min-h-0 h-full overflow-hidden">
              {center}
            </div>
            <div className="lg:col-span-4 xl:col-span-4 flex flex-col min-h-0 h-full overflow-hidden">
              {instructor}
            </div>
          </div>
        </div>

        {/* Full-width Speech Script (Lời giảng) list box below columns - Requires global scrolling down to see */}
        <div className="w-full max-w-[1440px] px-3 py-4 md:px-5 mb-8 shrink-0">
          <div className="rounded-xl border border-border bg-surface p-5 shadow-md flex flex-col h-[230px]">
            <p className="mb-2.5 text-[10px] font-extrabold uppercase tracking-wider text-primary shrink-0">
              Lời giảng của giáo viên (Tất cả các Slide)
            </p>
            <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3 pr-2">
              {lecturesData.map((slide, index) => {
                const isActive = index === currentSlide;
                return (
                  <div
                    key={slide.id}
                    className={`p-3 rounded-lg border transition duration-200 ${isActive
                        ? 'border-primary/30 bg-primary-soft/40 text-foreground font-semibold shadow-sm'
                        : 'border-transparent text-muted hover:text-foreground'
                      }`}
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary-hover mb-0.5">
                      Slide {slide.id}: {slide.title}
                    </p>
                    <p className="text-xs leading-relaxed">
                      {slide.script}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Control Bar - Sits below the scrollable area, fixed at the viewport bottom at all times */}
      <footer className="shrink-0 border-t border-border bg-surface py-2.5 shadow-md z-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-4">
          <BottomToolbar {...toolbar} />
        </div>
      </footer>
    </div>
  );
}

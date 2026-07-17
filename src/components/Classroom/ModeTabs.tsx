'use client';

import { BookOpen, HelpCircle, Mic } from 'lucide-react';

export type ClassroomMode = 'lecture' | 'quiz' | 'oral';

interface ModeTabsProps {
  active: ClassroomMode;
  onChange: (mode: ClassroomMode) => void;
}

const TABS: { id: ClassroomMode; label: string; icon: typeof BookOpen; hint: string }[] = [
  { id: 'lecture', label: 'Bài giảng', icon: BookOpen, hint: 'Đang học' },
  { id: 'quiz', label: 'Trắc nghiệm', icon: HelpCircle, hint: 'Chưa bắt đầu' },
  { id: 'oral', label: 'Vấn đáp', icon: Mic, hint: 'Chưa bắt đầu' },
];

export default function ModeTabs({ active, onChange }: ModeTabsProps) {
  return (
    <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border bg-surface p-1.5 shadow-sm">
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-2 py-2.5 text-center transition ${
              isActive
                ? 'bg-primary text-white shadow-md shadow-primary/20'
                : 'text-muted hover:bg-surface-muted hover:text-foreground'
            }`}
          >
            <span className="flex items-center gap-1.5 text-xs font-bold sm:text-sm">
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </span>
            <span className={`text-[10px] ${isActive ? 'text-white/80' : 'text-muted/80'}`}>
              {isActive ? 'Đang học' : tab.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}

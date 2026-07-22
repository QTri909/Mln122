'use client';

import dynamic from 'next/dynamic';
import { ArrowRight, BookOpen, HelpCircle, Mic, Settings } from 'lucide-react';

const Live2DCanvas = dynamic(() => import('@/components/Live2DCanvas/Live2DCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[320px] items-center justify-center text-sm text-muted">
      Đang tải Shizuku...
    </div>
  ),
});

interface LandingHeroProps {
  onStart: () => void;
  onOpenSettings: () => void;
}

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Virtual Classroom',
    desc: 'Slide tương tác và giọng giảng của AI theo từng chủ đề.',
  },
  {
    icon: HelpCircle,
    title: 'Trắc nghiệm',
    desc: 'Luyện tập chọn đáp án với giải thích tức thì từ Shizuku.',
  },
  {
    icon: Mic,
    title: 'Vấn đáp',
    desc: 'Trả lời bằng giọng nói và nhận đánh giá chi tiết.',
  },
];

export default function LandingHero({ onStart, onOpenSettings }: LandingHeroProps) {
  return (
    <div className="bg-classroom-atmosphere relative min-h-screen">
      <div className="bg-hero-grid pointer-events-none absolute inset-0" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white shadow-lg shadow-primary/25">
            ML
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-foreground">MLN122</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">
              Virtual Classroom
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
          <a href="#home" className="text-foreground hover:text-primary">
            Trang chủ
          </a>
          <a href="#team" className="hover:text-primary" onClick={(e) => { e.preventDefault(); document.getElementById('team')?.scrollIntoView({ behavior: 'smooth' }); }}>
            Giới thiệu
          </a>
          <a href="#features" className="hover:text-primary">
            Hướng dẫn
          </a>
          <span className="hover:text-primary">Liên hệ</span>
        </nav>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm hover:border-primary/40"
        >
          <Settings className="h-4 w-4 text-primary" />
          <span className="hidden sm:inline">Cài đặt</span>
        </button>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 md:grid-cols-2 md:px-8 md:pt-12">
        <div className="animate-fade-up space-y-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            FPT University · MLN122
          </p>
          <h1 className="font-display text-3xl font-bold leading-tight text-foreground md:text-5xl">
            LỚP HỌC ẢO
            <br />
            <span className="text-primary">KINH TẾ CHÍNH TRỊ</span>
            <br />
            MÁC - LÊNIN
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-muted md:text-base">
            Học chuyên đề Giá trị thặng dư cùng giảng viên ảo Shizuku — bài giảng,
            trắc nghiệm và vấn đáp trong một lớp học ảo.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/25 transition hover:bg-primary-hover hover:shadow-xl"
            >
              Bắt đầu học ngay
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-xl border border-border bg-surface px-5 py-3.5 text-sm font-semibold text-muted hover:text-foreground"
            >
              Cấu hình API
            </button>
          </div>
        </div>

        {/* Cụm chứa Live2DCanvas đã được đảo hộp tên lên phía trên */}
        <div className="animate-fade-up relative mx-auto flex flex-col gap-3 w-full max-w-md" style={{ animationDelay: '0.12s' }}>

          {/* Hộp tên nằm TRÊN khung hình */}
          <div className="rounded-2xl border border-border bg-surface/90 px-4 py-3 shadow-sm flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                Giảng viên ảo
              </p>
              <p className="text-sm font-semibold text-foreground">Shizuku · Sẵn sàng giảng bài</p>
            </div>
            {/* Chấm tròn trạng thái xanh lá nhấp nháy cho sinh động */}
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          {/* Khung Canvas chứa nhân vật nằm dưới hộp tên */}
          <div className="relative h-[340px] md:h-[400px] w-full rounded-[2rem] bg-gradient-to-b from-primary-soft/80 to-surface border border-border shadow-xl overflow-hidden">
            <Live2DCanvas audioAnalyser={null} motion="Idle" />
          </div>

        </div>

      </main>

      <section id="features" className="relative z-10 mx-auto max-w-6xl px-5 pb-10 md:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="animate-fade-up rounded-2xl border border-border bg-surface/80 p-5 shadow-sm backdrop-blur"
              style={{ animationDelay: `${0.15 + i * 0.08}s` }}
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-1 text-sm font-bold text-foreground">{f.title}</h3>
              <p className="text-xs leading-relaxed text-muted">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-8 border-t border-border/80 pt-6 text-center">
          {[
            { n: '20+', l: 'Bài giảng' },
            { n: '100+', l: 'Câu trắc nghiệm' },
            { n: '∞', l: 'Tương tác AI' },
          ].map((s) => (
            <div key={s.l}>
              <p className="text-2xl font-extrabold text-primary">{s.n}</p>
              <p className="text-xs font-medium text-muted">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer: Thông tin nhóm ── */}
      <footer
        id="team"
        className="relative z-10 border-t border-border/60 bg-surface/70 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-6xl px-5 py-5 md:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Tiêu đề nhóm */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-0.5">
                Nhóm thực hiện · MLN122
              </p>
              <p className="text-xs font-medium text-muted">Tool AI: Gemini</p>
            </div>

            {/* Danh sách thành viên */}
            <div className="flex flex-wrap gap-x-6 gap-y-1.5">
              {[
                { name: 'Quách Minh Trí', id: 'SE180783' },
                { name: 'Đặng Nguyễn Thảo Nhi', id: 'SE180689' },
                { name: 'Đinh Minh Trí', id: 'SE196459' },
                { name: 'Nguyễn Chí Tân', id: 'SE184029' },
              ].map((m) => (
                <div key={m.id} className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
                  <span className="text-xs font-semibold text-foreground">{m.name}</span>
                  <span className="text-[10px] text-muted font-mono">· {m.id}</span>
                </div>
              ))}
            </div>

            {/* Copyright */}
            <p className="text-[10px] text-muted whitespace-nowrap">
              © 2026 FPT University
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

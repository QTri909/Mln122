'use client';

import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import type { AppSettings } from '@/hooks/useSettings';

interface SettingsDrawerProps {
  open: boolean;
  draft: AppSettings;
  onClose: () => void;
  onSave: () => void;
  onChange: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
}

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-foreground">{label}</label>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 pr-10 font-mono text-xs text-foreground outline-none transition focus:border-primary"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
          aria-label={visible ? 'Ẩn' : 'Hiện'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export default function SettingsDrawer({
  open,
  draft,
  onClose,
  onSave,
  onChange,
}: SettingsDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f2744]/40 backdrop-blur-sm"
        aria-label="Đóng cài đặt"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl animate-fade-up">
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-base font-bold text-foreground">Cài đặt</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-muted">API Keys</h3>
            <PasswordField
              label="Groq API Key"
              value={draft.groqKey}
              placeholder="gsk_..."
              onChange={(v) => onChange('groqKey', v)}
            />
            <PasswordField
              label="Gemini API Key"
              value={draft.geminiKey}
              placeholder="AIzaSy..."
              onChange={(v) => onChange('geminiKey', v)}
            />
            <div>
              <PasswordField
                label="ElevenLabs API Key"
                value={draft.elevenLabsKey}
                placeholder="sk_..., sk_..."
                onChange={(v) => onChange('elevenLabsKey', v)}
              />
              <p className="mt-1 text-[10px] text-muted-foreground/80">
                Hỗ trợ nhập nhiều key cách nhau bằng dấu phẩy để tự động xoay vòng khi hết credit.
              </p>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                ElevenLabs Voice ID
              </label>
              <input
                type="text"
                value={draft.elevenLabsVoiceId}
                onChange={(e) => onChange('elevenLabsVoiceId', e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 font-mono text-xs outline-none focus:border-primary"
              />
            </div>
          </section>

          <section className="space-y-3 border-t border-border pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-muted">
              Cài đặt mô hình
            </h3>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                LLM Model
              </label>
              <select
                value={`${draft.llmProvider}|${draft.llmModel}`}
                onChange={(e) => {
                  const [provider, model] = e.target.value.split('|');
                  onChange('llmProvider', provider as AppSettings['llmProvider']);
                  onChange('llmModel', model);
                }}
                className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-xs outline-none focus:border-primary"
              >
                <option value="groq|openai/gpt-oss-120b">Groq · openai/gpt-oss-120b</option>
                <option value="gemini|gemini-1.5-flash">Gemini · gemini-1.5-flash</option>
                <option value="gemini|gemini-2.0-flash">Gemini · gemini-2.0-flash</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Whisper Model
              </label>
              <select
                value={draft.whisperModel}
                onChange={(e) => onChange('whisperModel', e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-xs outline-none focus:border-primary"
              >
                <option value="whisper-large-v3-turbo">whisper-large-v3-turbo</option>
                <option value="whisper-large-v3">whisper-large-v3</option>
              </select>
            </div>
          </section>

          <section className="space-y-3 border-t border-border pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-muted">
              Cài đặt khác
            </h3>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Bộ phát âm (TTS)
              </label>
              <select
                value={draft.ttsProvider}
                onChange={(e) => onChange('ttsProvider', e.target.value as any)}
                className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-xs outline-none focus:border-primary"
              >
                <option value="web-speech">Web Speech API (Miễn phí)</option>
                <option value="eleven-labs">ElevenLabs (Cao cấp)</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">Ngôn ngữ</label>
              <select
                value={draft.language}
                onChange={(e) => onChange('language', e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-xs outline-none focus:border-primary"
              >
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">Tốc độ giọng nói</label>
                <span className="text-xs font-semibold text-primary">{draft.speechRate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.2}
                step={0.05}
                value={draft.speechRate}
                onChange={(e) => onChange('speechRate', Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </section>
        </div>

        <footer className="flex gap-3 border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-muted hover:bg-surface-muted"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onSave}
            className="flex-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Lưu cài đặt
          </button>
        </footer>
      </aside>
    </div>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import type { LLMSettings } from '@/services/api';

export interface AppSettings {
  groqKey: string;
  geminiKey: string;
  elevenLabsKey: string;
  elevenLabsVoiceId: string;
  llmProvider: 'groq' | 'gemini' | 'openai';
  llmModel: string;
  whisperModel: string;
  customBaseUrl: string;
  language: string;
  speechRate: number;
  ttsProvider: 'web-speech' | 'eleven-labs';
}


const DEFAULTS: AppSettings = {
  groqKey: '',
  geminiKey: '',
  elevenLabsKey: '',
  elevenLabsVoiceId: 'hpp4J3VqNfWAUOO0d1Us',
  llmProvider: 'groq',
  llmModel: 'llama-3.3-70b-versatile',
  whisperModel: 'whisper-large-v3-turbo',
  customBaseUrl: '',
  language: 'vi',
  speechRate: 0.95,
  ttsProvider: 'eleven-labs',
};

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULTS);
  const [draft, setDraft] = useState<AppSettings>(DEFAULTS);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const loaded: AppSettings = {
      groqKey:
        localStorage.getItem('NEXT_PUBLIC_GROQ_API_KEY') ||
        process.env.NEXT_PUBLIC_GROQ_API_KEY ||
        '',
      geminiKey: localStorage.getItem('NEXT_PUBLIC_GEMINI_API_KEY') || '',
      elevenLabsKey: (() => {
        const cached = localStorage.getItem('NEXT_PUBLIC_ELEVENLABS_API_KEY');
        if (cached === 'sk_f2cf58bda9cd9adfc8613cff2e49b5dd29fbf6f2b05457d5') {
          localStorage.removeItem('NEXT_PUBLIC_ELEVENLABS_API_KEY');
          return '';
        }
        return cached || process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || '';
      })(),
      elevenLabsVoiceId: (() => {
        const cached = localStorage.getItem('NEXT_PUBLIC_ELEVENLABS_VOICE_ID');
        const envVal = process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID;
        const defaultVal = DEFAULTS.elevenLabsVoiceId;
        const finalVal = cached || envVal || defaultVal;

        if (
          finalVal === 'iSFxP4Z6YNcx9OXl62Ic' ||
          finalVal === '21m00Tcm4TlvDq8ikWAM' ||
          finalVal === 'EXAVITQu4vr4xnSDxMaL'
        ) {
          localStorage.setItem('NEXT_PUBLIC_ELEVENLABS_VOICE_ID', 'hpp4J3VqNfWAUOO0d1Us');
          return 'hpp4J3VqNfWAUOO0d1Us';
        }
        return finalVal;
      })(),
      llmProvider:
        (localStorage.getItem('NEXT_PUBLIC_LLM_PROVIDER') as AppSettings['llmProvider']) ||
        'groq',
      llmModel:
        localStorage.getItem('NEXT_PUBLIC_LLM_MODEL') ||
        process.env.NEXT_PUBLIC_LLM_MODEL ||
        DEFAULTS.llmModel,
      whisperModel:
        localStorage.getItem('NEXT_PUBLIC_WHISPER_MODEL') || DEFAULTS.whisperModel,
      customBaseUrl: localStorage.getItem('NEXT_PUBLIC_CUSTOM_BASE_URL') || '',
      language: localStorage.getItem('NEXT_PUBLIC_LANGUAGE') || 'vi',
      speechRate: Number(localStorage.getItem('NEXT_PUBLIC_SPEECH_RATE') || '0.95'),
      ttsProvider:
        (localStorage.getItem('NEXT_PUBLIC_TTS_PROVIDER') as AppSettings['ttsProvider']) ||
        'eleven-labs',
    };
    setSettings(loaded);
    setDraft(loaded);
  }, []);

  const openSettings = useCallback(() => {
    setDraft(settings);
    setShowSettings(true);
  }, [settings]);

  const closeSettings = useCallback(() => {
    setDraft(settings);
    setShowSettings(false);
  }, [settings]);

  const saveSettings = useCallback(() => {
    localStorage.setItem('NEXT_PUBLIC_GROQ_API_KEY', draft.groqKey);
    localStorage.setItem('NEXT_PUBLIC_GEMINI_API_KEY', draft.geminiKey);
    localStorage.setItem('NEXT_PUBLIC_ELEVENLABS_API_KEY', draft.elevenLabsKey);
    localStorage.setItem('NEXT_PUBLIC_ELEVENLABS_VOICE_ID', draft.elevenLabsVoiceId);
    localStorage.setItem('NEXT_PUBLIC_LLM_PROVIDER', draft.llmProvider);
    localStorage.setItem('NEXT_PUBLIC_LLM_MODEL', draft.llmModel);
    localStorage.setItem('NEXT_PUBLIC_WHISPER_MODEL', draft.whisperModel);
    localStorage.setItem('NEXT_PUBLIC_CUSTOM_BASE_URL', draft.customBaseUrl);
    localStorage.setItem('NEXT_PUBLIC_LANGUAGE', draft.language);
    localStorage.setItem('NEXT_PUBLIC_SPEECH_RATE', String(draft.speechRate));
    localStorage.setItem('NEXT_PUBLIC_TTS_PROVIDER', draft.ttsProvider);
    setSettings(draft);
    setShowSettings(false);
  }, [draft]);

  const updateDraft = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }, []);

  const getLLMSettings = useCallback((): LLMSettings => {
    return {
      provider: settings.llmProvider,
      apiKey: settings.llmProvider === 'gemini' ? settings.geminiKey : settings.groqKey,
      model: settings.llmModel,
      baseUrl: settings.customBaseUrl || undefined,
    };
  }, [settings]);

  return {
    settings,
    draft,
    showSettings,
    openSettings,
    closeSettings,
    saveSettings,
    updateDraft,
    getLLMSettings,
  };
}

'use client';

import { useCallback, useRef, useState } from 'react';
import { synthesizeSpeech } from '@/services/api';

export function useAudioEngine(
  elevenLabsKey: string,
  voiceId: string,
  speechRate: number,
  ttsProvider: 'web-speech' | 'eleven-labs'
) {
  const [audioAnalyser, setAudioAnalyser] = useState<AnalyserNode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const sourceConnectedRef = useRef<WeakSet<HTMLAudioElement>>(new WeakSet());

  const initAudioEngine = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      audioContextRef.current = ctx;
      analyserNodeRef.current = analyser;
      setAudioAnalyser(analyser);
    }
    if (audioContextRef.current.state === 'suspended') {
      void audioContextRef.current.resume();
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = '';
      currentAudioRef.current = null;
    }
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }, []);

  const pauseResume = useCallback(() => {
    if (window.speechSynthesis.speaking) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsPlaying(true);
      } else {
        window.speechSynthesis.pause();
        setIsPlaying(false);
      }
      return true;
    }

    const audio = currentAudioRef.current;
    if (!audio) return false;
    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
      return true;
    }
    initAudioEngine();
    void audio.play();
    setIsPlaying(true);
    return true;
  }, [initAudioEngine]);

  const speakText = useCallback(
    async (text: string, onEnded?: () => void): Promise<void> => {
      initAudioEngine();
      stopAudio();

      // Check if ElevenLabs key is missing when ElevenLabs is selected
      if (
        ttsProvider === 'eleven-labs' &&
        (!elevenLabsKey || elevenLabsKey.trim() === '' || elevenLabsKey.startsWith('mock'))
      ) {
        throw new Error(
          'Chưa cấu hình ElevenLabs API Key. Vui lòng nhập key trong mục Cài đặt hoặc chuyển sang bộ phát âm Web Speech API miễn phí.'
        );
      }

      // Use browser-native Speech Synthesis (100% free) if selected
      if (
        ttsProvider === 'web-speech' ||
        !elevenLabsKey ||
        elevenLabsKey.trim() === '' ||
        elevenLabsKey.startsWith('mock')
      ) {
        setIsProcessingVoice(false);
        setIsPlaying(true);

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'vi-VN';
        utterance.rate = Math.min(1.5, Math.max(0.6, speechRate));

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);

        return new Promise((resolve) => {
          utterance.onend = () => {
            setIsPlaying(false);
            onEnded?.();
            resolve();
          };
          utterance.onerror = (e) => {
            console.error('SpeechSynthesis error:', e);
            setIsPlaying(false);
            onEnded?.();
            resolve();
          };
        });
      }

      setIsProcessingVoice(true);
      const audioBlob = await synthesizeSpeech(text, elevenLabsKey, voiceId, speechRate);
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.muted = isMuted;
      currentAudioRef.current = audio;

      if (audioContextRef.current && analyserNodeRef.current) {
        if (!sourceConnectedRef.current.has(audio)) {
          const source = audioContextRef.current.createMediaElementSource(audio);
          source.connect(analyserNodeRef.current);
          analyserNodeRef.current.connect(audioContextRef.current.destination);
          sourceConnectedRef.current.add(audio);
        }
      }

      setIsPlaying(true);
      await audio.play();

      return new Promise((resolve, reject) => {
        audio.onended = () => {
          setIsPlaying(false);
          setIsProcessingVoice(false);
          URL.revokeObjectURL(audioUrl);
          onEnded?.();
          resolve();
        };
        audio.onerror = () => {
          setIsPlaying(false);
          setIsProcessingVoice(false);
          reject(new Error('Không phát được âm thanh.'));
        };
      });
    },
    [elevenLabsKey, voiceId, speechRate, isMuted, initAudioEngine, stopAudio, ttsProvider]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (currentAudioRef.current) {
        currentAudioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  return {
    audioAnalyser,
    isPlaying,
    isMuted,
    isProcessingVoice,
    setIsProcessingVoice,
    initAudioEngine,
    speakText,
    stopAudio,
    pauseResume,
    toggleMute,
    currentAudioRef,
  };
}

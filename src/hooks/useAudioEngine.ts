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
  const utteranceIdRef = useRef(0);

  const initAudioEngine = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;

      // SỬA Ở ĐÂY: Tạo MỘT Audio element duy nhất và tái sử dụng
      const audioEl = new Audio();
      // Không dùng crossOrigin = 'anonymous' với blob URLs vì nó sẽ chặn Analyser đọc data
      currentAudioRef.current = audioEl;

      // KẾT NỐI ROUTING GRAPH ĐÚNG 1 LẦN
      const source = ctx.createMediaElementSource(audioEl);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserNodeRef.current = analyser;
      setAudioAnalyser(analyser);
    }
    if (audioContextRef.current.state === 'suspended') {
      void audioContextRef.current.resume();
    }
  }, []);

  const stopAudio = useCallback(() => {
    utteranceIdRef.current++;
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = '';
      // SỬA Ở ĐÂY: KHÔNG gán currentAudioRef.current = null nữa
    }
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setAudioAnalyser(analyserNodeRef.current);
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
        // SpeechSynthesisUtterance không thể route qua AudioContext nên analyser
        // sẽ luôn trả về silence. Đặt null để Live2DCanvas dùng mock lip-sync.
        setAudioAnalyser(null);

        const currentId = ++utteranceIdRef.current;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'vi-VN';
        utterance.rate = Math.min(1.5, Math.max(0.6, speechRate));

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);

        return new Promise((resolve) => {
          utterance.onend = () => {
            if (currentId === utteranceIdRef.current) {
              setIsPlaying(false);
              // Khôi phục analyser thật khi nói xong
              setAudioAnalyser(analyserNodeRef.current);
              onEnded?.();
            }
            resolve();
          };
          utterance.onerror = (e) => {
            // Ignore error log if it is an expected cancellation
            if (e.error !== 'interrupted' && e.error !== 'canceled') {
              console.error('SpeechSynthesis error:', e);
            }
            if (currentId === utteranceIdRef.current) {
              setIsPlaying(false);
              setAudioAnalyser(analyserNodeRef.current);
              onEnded?.();
            }
            resolve();
          };
        });
      }

      setIsProcessingVoice(true);
      try {
        const audioBlob = await synthesizeSpeech(text, elevenLabsKey, voiceId, speechRate);
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = currentAudioRef.current;
        if (!audio) throw new Error('AudioEngine not initialized');

        audio.src = audioUrl;
        audio.muted = isMuted;

        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
        }

        setIsPlaying(true);
        try {
          await audio.play();
          setIsProcessingVoice(false);
          console.log("[Bước 3] AudioContext State:", audioContextRef.current?.state);
        } catch (playErr) {
          console.error('[Audio] audio.play() failed:', playErr);
          setIsPlaying(false);
          setIsProcessingVoice(false);
          URL.revokeObjectURL(audioUrl);
          throw playErr;
        }

        return new Promise((resolve, reject) => {
          audio.onended = () => {
            setIsPlaying(false);
            setIsProcessingVoice(false);
            URL.revokeObjectURL(audioUrl);
            onEnded?.();
            resolve();
          };
          audio.onerror = () => {
            // Bỏ qua nếu lỗi do stopAudio() clear src (src sẽ rỗng)
            if (!audio.src || audio.src === window.location.href) {
              resolve();
              return;
            }
            const code = audio.error?.code;
            const msg = audio.error?.message ?? 'unknown';
            console.error(`[Audio] onerror – MediaError code ${code}: ${msg}`, audio.error);
            setIsPlaying(false);
            setIsProcessingVoice(false);
            URL.revokeObjectURL(audioUrl);
            reject(new Error(`Không phát được âm thanh (code ${code}: ${msg}).`));
          };
        });
      } catch (err) {
        setIsProcessingVoice(false);
        throw err;
      }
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

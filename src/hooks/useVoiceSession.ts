'use client';

import { useCallback, useRef, useState } from 'react';
import { transcribeAudio } from '@/services/api';

export function useVoiceSession(groqKey: string, whisperModel: string) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async (onPauseAudio?: () => void) => {
    try {
      onPauseAudio?.();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingStatus('Đang lắng nghe phát biểu của em...');
    } catch {
      setRecordingStatus('Không thể truy cập Microphone của em.');
    }
  }, []);

  const stopRecording = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        setIsRecording(false);
        resolve(null);
        return;
      }

      recorder.onstop = () => {
        const tracks = recorder.stream?.getTracks?.() ?? [];
        tracks.forEach((t) => t.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setIsRecording(false);
        resolve(audioBlob);
      };

      recorder.stop();
    });
  }, []);

  const transcribe = useCallback(
    async (audioBlob: Blob): Promise<string> => {
      if (!groqKey) {
        throw new Error('Vui lòng nhập Groq API Key trong cài đặt.');
      }
      setRecordingStatus('Đang nhận diện giọng nói (Whisper)...');
      const text = await transcribeAudio(audioBlob, groqKey, 'groq', whisperModel);
      setRecordingStatus('');
      return text;
    },
    [groqKey, whisperModel]
  );

  return {
    isRecording,
    recordingStatus,
    setRecordingStatus,
    startRecording,
    stopRecording,
    transcribe,
  };
}

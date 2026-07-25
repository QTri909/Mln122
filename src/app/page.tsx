'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Settings,
  BookOpen,
  Sparkles,
  Calendar,
  Edit
} from 'lucide-react';

import lecturesData from '@/data/lectures.json';
import quizzesData from '@/data/quizzes.json';

import LandingHero from '@/components/Landing/LandingHero';
import ClassroomShell from '@/components/Classroom/ClassroomShell';
import LessonSidebar from '@/components/Classroom/LessonSidebar';
import QuestionSidebar from '@/components/Classroom/QuestionSidebar';
import InstructorPanel, { type InstructorStatus } from '@/components/Classroom/InstructorPanel';
import LecturePanel from '@/components/LecturePanel/LecturePanel';
import QuizPanel from '@/components/QuizPanel/QuizPanel';
import OralPanel from '@/components/OralPanel/OralPanel';
import SettingsDrawer from '@/components/Settings/SettingsDrawer';
import BottomToolbar from '@/components/Classroom/BottomToolbar';
import ModeTabs, { type ClassroomMode } from '@/components/Classroom/ModeTabs';

import { useSettings } from '@/hooks/useSettings';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useVoiceSession } from '@/hooks/useVoiceSession';
import { getLLMResponse, parseOralEvaluation, type OralEvaluation } from '@/services/api';

export default function ClassroomPage() {
  // App navigation state
  const [hasStarted, setHasStarted] = useState(false);
  const [mode, setMode] = useState<ClassroomMode>('lecture');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);

  // Quiz mode state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<'unanswered' | 'correct' | 'incorrect'>('unanswered');
  const [score, setScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState<Record<number, 'correct' | 'incorrect' | 'done'>>({});

  // Oral exam mode state
  const [oralIndex, setOralIndex] = useState(0);
  const [examState, setExamState] = useState<'idle' | 'reading_question' | 'waiting_answer' | 'evaluating' | 'finished'>('idle');
  const [studentAnswerText, setStudentAnswerText] = useState('');
  const [oralEvaluation, setOralEvaluation] = useState<OralEvaluation | null>(null);
  const [oralAnswered, setOralAnswered] = useState<Record<number, 'correct' | 'incorrect' | 'done'>>({});

  // Subtitle / Shizuku feedback state
  const [subtitle, setSubtitle] = useState<string>('Xin chào em! Ấn "Bắt đầu học ngay" để bắt đầu tiết học nhé.');
  const [shizukuStatus, setShizukuStatus] = useState<InstructorStatus>('idle');
  const [shizukuMotion, setShizukuMotion] = useState<string | null>('Idle');
  const [isInterrupted, setIsInterrupted] = useState(false);
  const isInterruptedRef = useRef(false);
  const updateInterrupted = (val: boolean) => {
    setIsInterrupted(val);
    isInterruptedRef.current = val;
  };

  // API Configuration & Audio Hooks
  const {
    settings,
    draft,
    showSettings,
    openSettings,
    closeSettings,
    saveSettings,
    updateDraft,
    getLLMSettings,
  } = useSettings();

  const {
    audioAnalyser,
    isPlaying,
    isMuted,
    isProcessingVoice,
    setIsProcessingVoice,
    speakText,
    stopAudio,
    pauseResume,
    toggleMute,
  } = useAudioEngine(
    settings.elevenLabsKey,
    settings.elevenLabsVoiceId,
    settings.speechRate,
    settings.ttsProvider
  );

  const {
    isRecording,
    recordingStatus,
    startRecording,
    stopRecording,
    transcribe,
  } = useVoiceSession(settings.groqKey, settings.whisperModel);

  // Sync state transitions when mode tabs change
  useEffect(() => {
    stopAudio();
    setShizukuStatus('idle');
    setShizukuMotion('Idle');
    updateInterrupted(false);

    if (mode === 'lecture') {
      // Do NOT auto-play — wait for user to press Play
      setSubtitle('Xin chào em! Hãy nhấn nút ▶ Bắt đầu giảng để bắt đầu tiết học nhé.');
    } else if (mode === 'quiz') {
      setSubtitle('Hãy đọc câu hỏi trắc nghiệm trên slide và lựa chọn câu trả lời đúng.');
    } else if (mode === 'oral') {
      setExamState('idle');
      setStudentAnswerText('');
      setOralEvaluation(null);
      setSubtitle('Chào mừng em đến với phần thi vấn đáp. Hãy ấn nút "Bắt đầu vấn đáp" để nhận câu hỏi.');
    }
  }, [mode]);

  // Sync visual status label — motion rotation is handled internally by Live2DCanvas
  useEffect(() => {
    if (isPlaying) {
      // null = let Live2DCanvas auto-rotate through TALK_MOTIONS
      setShizukuMotion(null);
      if (shizukuStatus === 'idle') {
        setShizukuStatus(mode === 'oral' ? 'grading' : mode === 'quiz' ? 'explaining' : 'teaching');
      }
    } else {
      setShizukuMotion(null); // Live2DCanvas will switch to idle rotation
      setShizukuStatus('idle');
    }
  }, [isPlaying]);

  // Audio recording status updates subtitle
  useEffect(() => {
    if (recordingStatus) {
      setSubtitle(recordingStatus);
    }
  }, [recordingStatus]);

  // Lecture slide audio narration flow
  const playLectureSlide = async (slideIdx: number) => {
    const slide = lecturesData[slideIdx];
    if (!slide) return;

    setShizukuStatus('teaching');
    setSubtitle(slide.script);

    try {
      await speakText(slide.script, () => {
        setShizukuStatus('idle');

        // Auto transition to next slide if enabled and not the last slide
        if (autoplayEnabled && slideIdx < lecturesData.length - 1) {
          setTimeout(() => {
            setCurrentSlide((prev) => {
              const next = prev + 1;
              void playLectureSlide(next);
              return next;
            });
          }, 1200);
        }
      });
    } catch (err: any) {
      console.error(err);
      setSubtitle(err.message || 'Lỗi phát giọng nói bài giảng.');
      setShizukuStatus('idle');
    }
  };

  const handleStartClass = () => {
    setHasStarted(true);
    setCurrentSlide(0);
    setSubtitle('Xin chào em! Hãy nhấn nút ▶ Bắt đầu giảng để Shizuku bắt đầu bài giảng nhé.');
    // Do NOT auto-play — user presses Play button in BottomToolbar to start narration
  };

  const handleSelectSlide = (index: number) => {
    setCurrentSlide(index);
    if (mode === 'lecture') {
      void playLectureSlide(index);
    }
  };

  const handleNextSlide = () => {
    if (currentSlide < lecturesData.length - 1) {
      handleSelectSlide(currentSlide + 1);
    }
  };

  const handlePrevSlide = () => {
    if (currentSlide > 0) {
      handleSelectSlide(currentSlide - 1);
    }
  };

  // Interruption logic (Giơ tay phát biểu)
  const handleRaiseHandStart = async () => {
    stopAudio();
    setShizukuStatus('listening');
    await startRecording();
  };

  const handleRaiseHandEnd = async () => {
    updateInterrupted(true);

    const audioBlob = await stopRecording();
    if (!audioBlob) {
      setShizukuStatus('idle');
      updateInterrupted(false);
      return;
    }

    setShizukuStatus('thinking');
    setIsProcessingVoice(true);

    try {
      const transcription = await transcribe(audioBlob);
      if (!isInterruptedRef.current) {
        setIsProcessingVoice(false);
        setShizukuStatus('idle');
        return;
      }

      if (!transcription.trim()) {
        setIsProcessingVoice(false);
        setShizukuStatus('idle');
        updateInterrupted(false);
        setSubtitle('Cô chưa nghe rõ câu hỏi của em. Em có thể nói lại được không?');
        await speakText('Cô chưa nghe rõ câu hỏi của em. Em có thể nói lại được không?');
        return;
      }

      setSubtitle(`Em hỏi: "${transcription}"`);

      const slideContext = lecturesData[currentSlide]
        ? `Slide đang học: "${lecturesData[currentSlide].title}". Nội dung bài học: "${lecturesData[currentSlide].script}"`
        : '';

      const systemPrompt = `Bạn là nữ giảng viên ảo Shizuku dạy môn Kinh tế chính trị Mác Lênin tại FPT University. Hãy đóng vai một giáo viên thân thiện, giải thích ngắn gọn, dễ hiểu khái niệm liên quan đến câu hỏi của sinh viên. Trả lời dưới 100 từ tiếng Việt.`;

      const answer = await getLLMResponse(
        transcription,
        slideContext,
        systemPrompt,
        getLLMSettings()
      );

      if (!isInterruptedRef.current) {
        setIsProcessingVoice(false);
        setShizukuStatus('idle');
        return;
      }

      updateInterrupted(true);
      setShizukuStatus('explaining');
      setIsProcessingVoice(false);

      await speakText(answer);
    } catch (err: any) {
      console.error(err);
      if (isInterruptedRef.current) {
        setSubtitle(err.message || 'Lỗi xử lý phát biểu.');
        setIsProcessingVoice(false);
        setShizukuStatus('idle');
        updateInterrupted(false);
      }
    }
  };

  const handleResumeLecture = () => {
    updateInterrupted(false);
    setIsProcessingVoice(false);
    void playLectureSlide(currentSlide);
  };

  // Quiz mode handlers
  const handleSelectQuizAnswer = async (option: string) => {
    if (quizState !== 'unanswered') return;

    setSelectedQuizAnswer(option);
    const quiz = quizzesData[quizIndex];
    const isCorrect = option === quiz.answer;

    const nextState = isCorrect ? 'correct' : 'incorrect';
    setQuizState(nextState);

    setQuizAnswered((prev) => ({ ...prev, [quizIndex]: nextState }));

    if (isCorrect) {
      setScore((s) => s + 1);
      setShizukuStatus('explaining');
      setShizukuMotion(null);
      setSubtitle(`Chúc mừng em, đáp án đúng rồi! ${quiz.explanation}`);
      await speakText(`Chúc mừng em, đáp án đúng rồi! ${quiz.explanation}`);
    } else {
      setShizukuStatus('explaining');
      setShizukuMotion(null);
      setSubtitle(`Chưa đúng rồi em ơi. Đáp án chính xác là ${quiz.answer}. ${quiz.explanation}`);
      await speakText(`Chưa đúng rồi em ơi. Đáp án chính xác là ${quiz.answer}. ${quiz.explanation}`);
    }
  };

  const handlePrevQuiz = () => {
    if (quizIndex > 0) {
      const prevIdx = quizIndex - 1;
      setQuizIndex(prevIdx);
      setSelectedQuizAnswer(null);
      setQuizState('unanswered');
    }
  };

  const handleNextQuiz = () => {
    if (quizIndex < quizzesData.length - 1) {
      const nextIdx = quizIndex + 1;
      setQuizIndex(nextIdx);
      setSelectedQuizAnswer(null);
      setQuizState('unanswered');
    }
  };

  // Oral exam handlers
  const handleStartOralExam = async () => {
    setExamState('reading_question');
    setShizukuStatus('teaching');
    setStudentAnswerText('');
    setOralEvaluation(null);

    const question = quizzesData[oralIndex].question;
    setSubtitle(`Câu hỏi vấn đáp số ${oralIndex + 1}: ${question}`);
    await speakText(`Câu hỏi vấn đáp số ${oralIndex + 1} của em là: ${question}`, () => {
      setExamState('waiting_answer');
      setShizukuStatus('idle');
    });
  };

  const handleOralRecordStart = async () => {
    stopAudio();
    setShizukuStatus('listening');
    setExamState('waiting_answer');
    await startRecording();
  };

  const handleOralRecordEnd = async () => {
    const audioBlob = await stopRecording();
    if (!audioBlob) {
      setShizukuStatus('idle');
      return;
    }

    setExamState('evaluating');
    setShizukuStatus('thinking');
    setIsProcessingVoice(true);

    try {
      const transcription = await transcribe(audioBlob);
      setStudentAnswerText(transcription);

      if (!transcription.trim()) {
        setIsProcessingVoice(false);
        setExamState('waiting_answer');
        setShizukuStatus('idle');
        setSubtitle('Cô chưa nghe rõ câu trả lời của em. Em nhấn micro để trả lời lại nhé.');
        await speakText('Cô chưa nghe rõ câu trả lời của em. Em nhấn micro để trả lời lại nhé.');
        return;
      }

      const activeQuestion = quizzesData[oralIndex].question;
      const systemPrompt = `Bạn là giảng viên chấm thi ảo Shizuku. Hãy đánh giá câu trả lời của sinh viên cho câu hỏi vấn đáp: "${activeQuestion}". Hãy chấm điểm từ 0.0 đến 10.0 và đưa ra nhận xét ngắn gọn dưới 80 từ tiếng Việt. Trả về kết quả dưới dạng JSON có cấu trúc như sau: { "score": 8.5, "label": "Tốt", "stars": 4, "comment": "Nhận xét của bạn" }`;

      const responseText = await getLLMResponse(
        transcription,
        `Câu hỏi vấn đáp: "${activeQuestion}"`,
        systemPrompt,
        getLLMSettings()
      );

      const parsedEvaluation = parseOralEvaluation(responseText);
      setOralEvaluation(parsedEvaluation);

      setOralAnswered((prev) => ({ ...prev, [oralIndex]: 'done' }));

      setExamState('finished');
      setShizukuStatus('explaining');
      setIsProcessingVoice(false);
      setShizukuMotion(null);
      setSubtitle(parsedEvaluation.comment);

      await speakText(parsedEvaluation.comment);
    } catch (err: any) {
      console.error(err);
      setSubtitle(err.message || 'Lỗi chấm điểm vấn đáp.');
      setExamState('idle');
      setIsProcessingVoice(false);
      setShizukuStatus('idle');
    }
  };

  const handleListenFeedback = async () => {
    if (oralEvaluation) {
      setShizukuStatus('explaining');
      await speakText(oralEvaluation.comment);
    }
  };

  const handleRetryOral = () => {
    void handleStartOralExam();
  };

  const handleNextOral = () => {
    const nextIdx = (oralIndex + 1) % quizzesData.length;
    setOralIndex(nextIdx);
    setExamState('idle');
    setStudentAnswerText('');
    setOralEvaluation(null);
  };

  // Fullscreen support
  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen();
    } else if (document.exitFullscreen) {
      void document.exitFullscreen();
    }
  };

  // Render Landing page when classroom has not started
  if (!hasStarted) {
    return (
      <>
        <LandingHero onStart={handleStartClass} onOpenSettings={openSettings} />
        <SettingsDrawer
          open={showSettings}
          draft={draft}
          onClose={closeSettings}
          onSave={saveSettings}
          onChange={updateDraft}
        />
      </>
    );
  }

  // Refactored layout: Screen 1 (100vh) + scrollable transcript below
  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col">

      {/* ═══════════════════════════════════════════════════════════
          SCREEN 1 — Main Interactive Workspace (one full viewport)
          ═══════════════════════════════════════════════════════════ */}
      <div className="h-screen max-h-screen flex flex-col overflow-hidden flex-none">

        {/* Header */}
        <header className="flex-none bg-white border-b border-border z-20">
          <div className="mx-auto flex max-w-full items-center justify-between px-6 py-3.5">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  stopAudio();
                  setShizukuStatus('idle');
                  setShizukuMotion('Idle');
                  setIsInterrupted(false);
                  setHasStarted(false);
                }}
                className="flex items-center gap-2 hover:opacity-80"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-xs font-extrabold text-white">
                  ML
                </div>
                <div className="text-left">
                  <p className="text-sm font-extrabold text-foreground">MLN122</p>
                  <p className="text-[10px] font-semibold text-primary">Virtual Classroom</p>
                </div>
              </button>
              <div className="h-4 w-[1px] bg-border mx-2 hidden md:block" />
              <h2 className="text-sm font-extrabold text-foreground hidden md:block">
                Học thuyết Giá trị thặng dư
              </h2>
            </div>

            <div className="flex-1 px-6 hidden sm:block">
              <ModeTabs active={mode} onChange={setMode} />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm hover:bg-slate-50"
              >
                <Calendar className="h-3.5 w-3.5 text-primary" />
                <span className="hidden md:inline">Điểm danh</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm hover:bg-slate-50"
              >
                <Edit className="h-3.5 w-3.5 text-primary" />
                <span className="hidden md:inline">Ghi chú</span>
              </button>
              <button
                type="button"
                onClick={openSettings}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-foreground shadow-sm hover:bg-slate-50"
              >
                <Settings className="h-3.5 w-3.5 text-primary" />
                <span>Cài đặt</span>
              </button>
            </div>
          </div>

          {/* Mobile tabs */}
          <div className="border-t border-border bg-slate-50 py-2 flex justify-center sm:hidden">
            <div className="w-full max-w-[360px] px-4">
              <ModeTabs active={mode} onChange={setMode} />
            </div>
          </div>
        </header>

        {/* 3-Column Content Row */}
        <div className="flex flex-1 overflow-hidden gap-4 px-6 pb-4 pt-3">

          {/* Column 1 — Nội dung bài học */}
          <div className="w-64 flex-none overflow-y-auto h-full scrollbar-thin">
            {mode === 'lecture' ? (
              <LessonSidebar
                titles={lecturesData.map((s) => s.title)}
                currentIndex={currentSlide}
                onSelect={handleSelectSlide}
              />
            ) : (
              <QuestionSidebar
                total={quizzesData.length}
                currentIndex={mode === 'quiz' ? quizIndex : oralIndex}
                answered={mode === 'quiz' ? quizAnswered : oralAnswered}
                onSelect={mode === 'quiz' ? setQuizIndex : setOralIndex}
                title={mode === 'quiz' ? 'Danh sách câu trắc nghiệm' : 'Danh sách câu vấn đáp'}
              />
            )}
          </div>

          {/* Column 2 — Slide / Quiz / Oral Viewer */}
          <div className="flex-1 h-full flex flex-col overflow-hidden">
            {mode === 'lecture' && (
              <LecturePanel
                currentSlide={currentSlide}
                totalSlides={lecturesData.length}
                onNext={handleNextSlide}
                onPrev={handlePrevSlide}
              />
            )}
            {mode === 'quiz' && (
              <QuizPanel
                quiz={quizzesData[quizIndex]}
                index={quizIndex}
                total={quizzesData.length}
                score={score}
                maxScore={quizzesData.length}
                selectedAnswer={selectedQuizAnswer}
                quizState={quizState}
                onSelect={handleSelectQuizAnswer}
                onPrev={handlePrevQuiz}
                onNext={handleNextQuiz}
              />
            )}
            {mode === 'oral' && (
              <OralPanel
                question={quizzesData[oralIndex].question}
                index={oralIndex}
                total={quizzesData.length}
                examState={examState}
                isRecording={isRecording}
                isProcessing={isProcessingVoice}
                studentAnswer={studentAnswerText}
                recordingDuration="00:00"
                evaluation={oralEvaluation}
                onStart={handleStartOralExam}
                onRecordStart={handleOralRecordStart}
                onRecordEnd={handleOralRecordEnd}
                onRetry={handleRetryOral}
                onNext={handleNextOral}
                onListenFeedback={handleListenFeedback}
              />
            )}
          </div>

          {/* Column 3 — Shizuku Live2D (fixed width) */}
          <div className="w-[360px] min-w-[360px] max-w-[360px] flex-none h-full overflow-hidden">
            <InstructorPanel
              audioAnalyser={audioAnalyser}
              motion={shizukuMotion}
              status={shizukuStatus}
              isPlaying={isPlaying}
            />
          </div>

        </div>

        {/* Bottom Audio Toolbar — inside Screen 1 so columns shrink to fit */}
        <footer className="flex-none border-t border-border bg-white px-6 py-3 shadow-xl z-20">
          <BottomToolbar
            isPlaying={isPlaying}
            isMuted={isMuted}
            isRecording={isRecording}
            isProcessing={isProcessingVoice}
            isInterrupted={isInterrupted}
            onPauseResume={() => {
              if (!isPlaying && mode === 'lecture') {
                // Nothing is playing → start narrating the current slide
                void playLectureSlide(currentSlide);
              } else {
                // Already playing → pause / resume
                pauseResume();
              }
            }}
            onToggleMute={toggleMute}
            onRaiseHandStart={handleRaiseHandStart}
            onRaiseHandEnd={handleRaiseHandEnd}
            onResumeLecture={handleResumeLecture}
            onFullscreen={handleFullscreen}
          />
        </footer>
      </div>
      {/* ─── end Screen 1 ─────────────────────────────────────────── */}

      {/* ═══════════════════════════════════════════════════════════
          SCREEN 2 — Teacher’s Transcripts (scroll to see)
          ═══════════════════════════════════════════════════════════ */}
      <div className="w-full max-w-7xl mx-auto px-6 py-8 flex-none bg-white border-t border-border mt-4 rounded-2xl shadow-sm pb-24">
        <div className="flex items-center gap-3 mb-6">
          <BookOpen className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary">
            Lời giảng của giáo viên (Tất cả các Slide)
          </h3>
          <div className="flex-1 h-px bg-border/40" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-primary">Shizuku:</span>
            <span className="text-[10px] text-foreground font-medium max-w-[360px] truncate">{subtitle}</span>
            {isPlaying && (
              <div className="flex items-center gap-px h-3">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-0.5 rounded-full bg-primary/70 animate-bounce"
                    style={{
                      height: `${40 + ((i * 11) % 60)}%`,
                      animationDelay: `${i * 0.05}s`,
                      animationDuration: '0.8s',
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {lecturesData.map((slide, index) => {
            const isActive = index === currentSlide;
            return (
              <div
                key={slide.id}
                onClick={() => handleSelectSlide(index)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 hover:shadow-md ${isActive
                    ? 'border-primary/40 bg-primary-soft/50 shadow-sm ring-1 ring-primary/20'
                    : 'border-border/50 bg-slate-50 hover:bg-white'
                  }`}
              >
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-primary mb-1">
                  Slide {slide.id} · {slide.title}
                </p>
                <p className="text-[11px] leading-relaxed text-foreground">{slide.script}</p>
              </div>
            );
          })}
        </div>
      </div>


      {/* Settings Modal Drawer */}
      <SettingsDrawer
        open={showSettings}
        draft={draft}
        onClose={closeSettings}
        onSave={saveSettings}
        onChange={updateDraft}
      />
    </div>
  );
}

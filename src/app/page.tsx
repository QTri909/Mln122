'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Mic, 
  Settings as SettingsIcon, 
  BookOpen, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Compass, 
  Volume2, 
  Sparkles,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import SlidePresenter from '@/components/SlidePresenter';
import lecturesData from '@/data/lectures.json';
import quizzesData from '@/data/quizzes.json';
import { transcribeAudio, synthesizeSpeech, getLLMResponse, LLMSettings } from '@/utils/api';

// Dynamically import Live2DViewer to prevent server-side rendering issues
const Live2DViewer = dynamic(() => import('@/components/Live2DViewer'), {
  ssr: false,
});

export default function ClassroomPage() {
  // Application Modes / States
  const [hasStarted, setHasStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<'lecture' | 'quiz' | 'exam'>('lecture');
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Audio & Web Audio API
  const [audioAnalyser, setAudioAnalyser] = useState<AnalyserNode | null>(null);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Live2D State
  const [shizukuMotion, setShizukuMotion] = useState<string | null>(null);
  const [subtitle, setSubtitle] = useState<string>('Xin chào em! Ấn "Bắt đầu học ngay" để bắt đầu tiết học nhé.');

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<string>('');
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Interruption State
  const [isInterrupted, setIsInterrupted] = useState(false);
  const [interruptionResponse, setInterruptionResponse] = useState<string>('');

  // Quiz Mode State
  const [selectedQuizIndex, setSelectedQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<'unanswered' | 'correct' | 'incorrect'>('unanswered');
  const [quizExplanationActive, setQuizExplanationActive] = useState(false);

  // Oral Exam Mode State
  const [examState, setExamState] = useState<'idle' | 'reading_question' | 'waiting_answer' | 'evaluating' | 'finished'>('idle');
  const [examQuestionIndex, setExamQuestionIndex] = useState(0);
  const [studentAnswerText, setStudentAnswerText] = useState('');
  const [examFeedback, setExamFeedback] = useState('');
  
  // Settings / API keys
  const [showSettings, setShowSettings] = useState(false);
  const [groqKey, setGroqKey] = useState('');
  const [elevenLabsKey, setElevenLabsKey] = useState('');
  const [elevenLabsVoiceId, setElevenLabsVoiceId] = useState('iSFxP4Z6YNcx9OXl62Ic');
  const [geminiKey, setGeminiKey] = useState('');
  const [llmProvider, setLlmProvider] = useState<'groq' | 'gemini' | 'openai'>('groq');
  const [llmModel, setLlmModel] = useState('llama-3.3-70b-versatile');
  const [customBaseUrl, setCustomBaseUrl] = useState('');

  // Audio Context Ref
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);

  // Load configuration keys on mount
  useEffect(() => {
    // Check local storage or environment fallbacks
    const savedGroq = localStorage.getItem('NEXT_PUBLIC_GROQ_API_KEY') || process.env.NEXT_PUBLIC_GROQ_API_KEY || '';
    const savedEleven = localStorage.getItem('NEXT_PUBLIC_ELEVENLABS_API_KEY') || process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || '';
    const savedVoice = localStorage.getItem('NEXT_PUBLIC_ELEVENLABS_VOICE_ID') || process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID || 'iSFxP4Z6YNcx9OXl62Ic';
    const savedGemini = localStorage.getItem('NEXT_PUBLIC_GEMINI_API_KEY') || '';
    const savedProvider = localStorage.getItem('NEXT_PUBLIC_LLM_PROVIDER') as any || 'groq';
    const savedModel = localStorage.getItem('NEXT_PUBLIC_LLM_MODEL') || process.env.NEXT_PUBLIC_LLM_MODEL || 'llama-3.3-70b-versatile';
    const savedBaseUrl = localStorage.getItem('NEXT_PUBLIC_CUSTOM_BASE_URL') || '';

    setGroqKey(savedGroq);
    setElevenLabsKey(savedEleven);
    setElevenLabsVoiceId(savedVoice);
    setGeminiKey(savedGemini);
    setLlmProvider(savedProvider);
    setLlmModel(savedModel);
    setCustomBaseUrl(savedBaseUrl);
  }, []);

  // Save config changes
  const saveSettings = () => {
    localStorage.setItem('NEXT_PUBLIC_GROQ_API_KEY', groqKey);
    localStorage.setItem('NEXT_PUBLIC_ELEVENLABS_API_KEY', elevenLabsKey);
    localStorage.setItem('NEXT_PUBLIC_ELEVENLABS_VOICE_ID', elevenLabsVoiceId);
    localStorage.setItem('NEXT_PUBLIC_GEMINI_API_KEY', geminiKey);
    localStorage.setItem('NEXT_PUBLIC_LLM_PROVIDER', llmProvider);
    localStorage.setItem('NEXT_PUBLIC_LLM_MODEL', llmModel);
    localStorage.setItem('NEXT_PUBLIC_CUSTOM_BASE_URL', customBaseUrl);
    setShowSettings(false);
  };

  // Web Audio Context setup
  const initAudioEngine = () => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      
      audioContextRef.current = ctx;
      analyserNodeRef.current = analyser;
      setAudioAnalyser(analyser);
    }
  };

  // Helper to get active LLM Settings object
  const getLLMSettings = (): LLMSettings => {
    return {
      provider: llmProvider,
      apiKey: llmProvider === 'gemini' 
        ? geminiKey 
        : (llmProvider === 'groq' ? groqKey : groqKey), // Fallback key
      model: llmModel,
      baseUrl: customBaseUrl || undefined
    };
  };

  // Helper to play synthesized voice from ElevenLabs with Lip-Sync
  const speakText = async (text: string, onEnded?: () => void) => {
    if (!elevenLabsKey) {
      setSubtitle('Lỗi: Chưa nhập ElevenLabs API Key.');
      return;
    }

    try {
      initAudioEngine();
      setIsProcessingVoice(true);
      setSubtitle(text);
      
      // Stop previous audio if running
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.src = '';
      }

      // Call TTS API
      const audioBlob = await synthesizeSpeech(text, elevenLabsKey, elevenLabsVoiceId);
      const audioUrl = URL.createObjectURL(audioBlob);
      
      const audio = new Audio(audioUrl);
      setCurrentAudio(audio);
      
      // Bind to analyser
      if (audioContextRef.current && analyserNodeRef.current) {
        // Source node connection
        const source = audioContextRef.current.createMediaElementSource(audio);
        source.connect(analyserNodeRef.current);
        analyserNodeRef.current.connect(audioContextRef.current.destination);
      }

      setIsPlaying(true);
      setShizukuMotion('Tap'); // Trigger talking motion
      audio.play();

      audio.onended = () => {
        setIsPlaying(false);
        setShizukuMotion('Idle');
        setIsProcessingVoice(false);
        if (onEnded) onEnded();
      };
    } catch (err: any) {
      console.error(err);
      setSubtitle(`Lỗi khi phát giọng nói: ${err.message || err}`);
      setIsProcessingVoice(false);
    }
  };

  // 1. Lecture Mode: Play Script for Current Slide
  const playLectureSlide = async (slideIdx: number) => {
    const slide = lecturesData[slideIdx];
    if (!slide) return;
    
    speakText(slide.script, () => {
      // Auto transition to next slide if enabled
      if (autoplayEnabled && slideIdx < lecturesData.length - 1) {
        setTimeout(() => {
          setCurrentSlide(prev => {
            const next = prev + 1;
            playLectureSlide(next);
            return next;
          });
        }, 1200);
      }
    });
  };

  const handleStartClass = () => {
    initAudioEngine();
    setHasStarted(true);
    setCurrentSlide(0);
    setTimeout(() => {
      playLectureSlide(0);
    }, 500);
  };

  const handlePauseResume = () => {
    if (currentAudio) {
      if (isPlaying) {
        currentAudio.pause();
        setIsPlaying(false);
        setShizukuMotion('Idle');
      } else {
        initAudioEngine();
        currentAudio.play();
        setIsPlaying(true);
        setShizukuMotion('Tap');
      }
    } else {
      playLectureSlide(currentSlide);
    }
  };

  const handleResetSlide = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    playLectureSlide(currentSlide);
  };

  // Interruption "Giơ Tay Phát Biểu" Web Recording
  const startRecording = async () => {
    try {
      initAudioEngine();
      // Pause active lecture audio
      if (currentAudio && isPlaying) {
        currentAudio.pause();
        setIsPlaying(false);
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach(track => track.stop()); // Stop mic hardware
        processUserVoice(audioBlob);
      };

      recorder.start();
      setIsRecording(true);
      setRecordingStatus('Đang lắng nghe phát biểu của em...');
    } catch (e: any) {
      console.error(e);
      setRecordingStatus('Không thể truy cập Microphone của em.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Send voice request to Whisper STT, then LLM response, then synthesize Speech
  const processUserVoice = async (audioBlob: Blob) => {
    if (!groqKey) {
      setSubtitle('Lỗi: Vui lòng nhập Groq API Key trong cài đặt.');
      return;
    }

    setIsProcessingVoice(true);
    setRecordingStatus('Đang nhận diện giọng nói (Whisper)...');

    try {
      // 1. STT
      const transcription = await transcribeAudio(audioBlob, groqKey, 'groq');
      setRecordingStatus('');
      
      if (!transcription.trim()) {
        speakText('Cô không nghe thấy gì cả, em có thể thử nói lại được không?');
        setIsProcessingVoice(false);
        return;
      }

      setSubtitle(`Em hỏi: "${transcription}"`);

      // 2. Handle based on current active tab mode
      if (activeTab === 'lecture') {
        setRecordingStatus('Shizuku đang suy nghĩ câu trả lời...');
        setIsInterrupted(true);
        
        const currentSlideScript = lecturesData[currentSlide]?.script || '';
        const systemPrompt = `Bạn là nữ giảng viên ảo Shizuku dạy môn Kinh tế chính trị Mác Lênin tại FPT University. Hãy đóng vai một giáo viên thân thiện, giải thích ngắn gọn, dễ hiểu các khái niệm về Giá trị thặng dư cho sinh viên. Hãy trả lời câu hỏi của sinh viên dưới 100 từ tiếng Việt.`;
        
        // Call LLM
        const answer = await getLLMResponse(
          transcription,
          `Slide đang học: "${lecturesData[currentSlide].title}". Nội dung slide: "${currentSlideScript}"`,
          systemPrompt,
          getLLMSettings()
        );

        setInterruptionResponse(answer);
        setRecordingStatus('');
        // Play AI Voice response
        await speakText(answer);

      } else if (activeTab === 'exam') {
        // Oral Exam answer evaluation
        setRecordingStatus('Shizuku đang đánh giá bài thi...');
        setStudentAnswerText(transcription);
        
        const activeQuestion = quizzesData[examQuestionIndex].question;
        const systemPrompt = `Bạn là giảng viên chấm thi ảo Shizuku. Hãy đánh giá câu trả lời của sinh viên cho câu hỏi vấn đáp: "${activeQuestion}". Hãy xác định câu trả lời là Đúng (Correct), Sai (Incorrect) hoặc Chưa đầy đủ (Incomplete) và đưa ra nhận xét ngắn gọn, mang tính động viên dưới 80 từ tiếng Việt.`;
        
        const result = await getLLMResponse(
          transcription,
          `Câu hỏi đang vấn đáp: "${activeQuestion}"`,
          systemPrompt,
          getLLMSettings()
        );

        setExamFeedback(result);
        setExamState('finished');
        setRecordingStatus('');
        await speakText(result);
      }
    } catch (err: any) {
      console.error(err);
      setSubtitle(`Lỗi xử lý phát biểu: ${err.message || err}`);
      setRecordingStatus('');
      setIsProcessingVoice(false);
    }
  };

  // Resume lecture after interruption response
  const resumeLecture = () => {
    setIsInterrupted(false);
    setInterruptionResponse('');
    playLectureSlide(currentSlide);
  };

  // 2. Quiz Mode: Select Option & Grade
  const handleQuizAnswer = async (option: string) => {
    if (quizState !== 'unanswered') return;

    setSelectedAnswer(option);
    const quiz = quizzesData[selectedQuizIndex];
    const isCorrect = option === quiz.answer;
    
    if (isCorrect) {
      setQuizState('correct');
      setShizukuMotion('positive');
      // Speak positive validation
      await speakText(`Hoàn toàn chính xác! ${quiz.explanation}`);
    } else {
      setQuizState('incorrect');
      setShizukuMotion('sad');
      // Speak correction
      await speakText(`Chưa đúng rồi em ơi. Đáp án đúng là: ${quiz.answer}. ${quiz.explanation}`);
    }
  };

  const handleNextQuiz = () => {
    setSelectedAnswer(null);
    setQuizState('unanswered');
    const nextIdx = (selectedQuizIndex + 1) % quizzesData.length;
    setSelectedQuizIndex(nextIdx);
    setSubtitle('Hãy chọn đáp án mà em cho là chính xác nhất.');
  };

  // 3. Oral Exam Mode Controllers
  const startOralExam = async () => {
    setExamState('reading_question');
    const question = quizzesData[examQuestionIndex].question;
    setStudentAnswerText('');
    setExamFeedback('');
    
    // Read the question aloud
    await speakText(`Câu hỏi vấn đáp của em là: ${question}`, () => {
      setExamState('waiting_answer');
      setSubtitle('Đang đợi câu trả lời từ em. Nhấn giữ nút ghi âm để phát biểu.');
    });
  };

  const handleNextExamQuestion = () => {
    const nextIdx = (examQuestionIndex + 1) % quizzesData.length;
    setExamQuestionIndex(nextIdx);
    setExamState('idle');
    setStudentAnswerText('');
    setExamFeedback('');
    setSubtitle('Ấn nút "Bắt đầu vấn đáp" để nhận câu hỏi.');
  };

  // Sync tab switches with corresponding updates
  useEffect(() => {
    if (currentAudio) {
      currentAudio.pause();
      setIsPlaying(false);
    }
    
    if (activeTab === 'lecture') {
      if (hasStarted) {
        playLectureSlide(currentSlide);
      } else {
        setSubtitle('Xin chào em! Ấn "Bắt đầu học ngay" để bắt đầu tiết học nhé.');
      }
    } else if (activeTab === 'quiz') {
      setSelectedQuizIndex(currentSlide % quizzesData.length);
      setSelectedAnswer(null);
      setQuizState('unanswered');
      setSubtitle('Hãy đọc câu hỏi trắc nghiệm trên slide và lựa chọn câu trả lời đúng.');
    } else if (activeTab === 'exam') {
      setExamState('idle');
      setExamQuestionIndex(currentSlide % quizzesData.length);
      setSubtitle('Chào mừng em đến với phần thi vấn đáp. Hãy ấn nút "Bắt đầu vấn đáp" để nhận câu hỏi.');
    }
  }, [activeTab]);

  return (
    <div className="flex-1 w-full flex flex-col justify-between max-w-7xl mx-auto p-4 md:p-6 relative">
      
      {/* 1. Header Toolbar */}
      <header className="flex items-center justify-between py-3 px-6 bg-slate-900/60 backdrop-blur border border-slate-800/80 rounded-2xl mb-6 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm md:text-base font-extrabold text-slate-100">Kinh tế Chính trị Mác - Lênin</h1>
            <p className="text-[10px] text-indigo-400 font-semibold tracking-wider">MÃ HỌC PHẦN: MLN122</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-all flex items-center gap-1.5 text-xs font-semibold"
          >
            <SettingsIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Cài đặt API</span>
          </button>
        </div>
      </header>

      {/* Landing CTA View */}
      {!hasStarted ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-950 rounded-3xl border border-slate-800/50 shadow-2xl relative overflow-hidden my-auto min-h-[500px]">
          <div className="absolute inset-0 bg-radial-gradient-grid pointer-events-none" />
          <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center mb-8 border border-indigo-400/20 shadow-2xl shadow-indigo-500/10 animate-bounce">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <span className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 rounded-full border border-indigo-500/20 mb-4">
            Đại học FPT - Khối Khoa học Chính trị
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-indigo-200 to-slate-100 tracking-tight leading-tight max-w-3xl mb-4">
            Lớp Học Ảo Kinh Tế Chính Trị Mác - Lênin
          </h2>
          <p className="text-sm md:text-base text-slate-400 max-w-xl mb-8 leading-relaxed">
            Học tập tương tác trực tiếp với trợ lý ảo giảng dạy chuyên sâu chuyên đề <strong>Giá trị thặng dư (Surplus Value)</strong> bằng giọng nói và Live2D.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 z-10">
            <button
              onClick={handleStartClass}
              className="px-8 py-4 bg-indigo-600 border border-indigo-500 text-white rounded-2xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Bắt đầu học ngay</span>
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="px-6 py-4 bg-slate-800 border border-slate-700 text-slate-300 rounded-2xl text-sm font-bold hover:bg-slate-700 transition-all"
            >
              Cài đặt khóa API
            </button>
          </div>
        </div>
      ) : (
        /* 2. Main Double-Column Layout */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Column - 65% width: Slides, Dashboard tabs */}
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl border border-slate-800/80 p-5 shadow-2xl flex-1 flex flex-col justify-between">
              
              {/* Render Slide presentation layout */}
              <div className="flex-1">
                <SlidePresenter
                  currentSlide={currentSlide}
                  totalSlides={lecturesData.length}
                  onNext={() => {
                    const next = (currentSlide + 1) % lecturesData.length;
                    setCurrentSlide(next);
                    if (activeTab === 'lecture') playLectureSlide(next);
                  }}
                  onPrev={() => {
                    const prev = (currentSlide - 1 + lecturesData.length) % lecturesData.length;
                    setCurrentSlide(prev);
                    if (activeTab === 'lecture') playLectureSlide(prev);
                  }}
                />
              </div>

              {/* Mode Tabs Controller */}
              <div className="mt-6 border-t border-slate-800 pt-5">
                <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800/60 mb-5">
                  <button
                    onClick={() => setActiveTab('lecture')}
                    className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeTab === 'lecture' 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Bài Giảng</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('quiz')}
                    className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeTab === 'quiz' 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Trắc Nghiệm</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('exam')}
                    className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeTab === 'exam' 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>Vấn Đáp</span>
                  </button>
                </div>

                {/* Sub-tab Interactive controllers based on selected Mode */}
                
                {/* A. Lecture Mode Controls */}
                {activeTab === 'lecture' && (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handlePauseResume}
                        className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 transition-all shadow-md"
                      >
                        {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                      </button>
                      <button
                        onClick={handleResetSlide}
                        className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center hover:bg-slate-700 hover:text-white transition-all"
                        title="Nghe lại slide này"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 ml-2">
                        <input
                          type="checkbox"
                          id="autoplay"
                          checked={autoplayEnabled}
                          onChange={(e) => setAutoplayEnabled(e.target.checked)}
                          className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500/20 bg-slate-950"
                        />
                        <label htmlFor="autoplay" className="cursor-pointer">Tự động chuyển slide</label>
                      </div>
                    </div>

                    {/* Microphone interruption bar */}
                    <div className="flex items-center gap-2">
                      {isInterrupted ? (
                        <button
                          onClick={resumeLecture}
                          className="px-4 py-2 text-xs font-bold text-slate-100 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-700 transition-all flex items-center gap-2"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Tiếp tục bài học</span>
                        </button>
                      ) : (
                        <button
                          onMouseDown={startRecording}
                          onMouseUp={stopRecording}
                          onTouchStart={startRecording}
                          onTouchEnd={stopRecording}
                          disabled={isProcessingVoice}
                          className={`px-5 py-3 text-xs font-bold rounded-xl transition-all flex items-center gap-2 border shadow-lg ${
                            isRecording 
                              ? 'bg-red-600 border-red-500 text-white animate-pulse' 
                              : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-40'
                          }`}
                        >
                          <Mic className="w-4 h-4" />
                          <span>{isRecording ? 'Đang ghi âm (Thả ra để gửi)' : 'Giơ tay phát biểu (Giữ để nói)'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* B. Quiz Mode Controls */}
                {activeTab === 'quiz' && (
                  <div className="space-y-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="text-xs text-indigo-400 font-bold mb-1">Câu hỏi trắc nghiệm {selectedQuizIndex + 1}:</p>
                      <p className="text-xs text-slate-200 font-semibold leading-relaxed">
                        {quizzesData[selectedQuizIndex].question}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {quizzesData[selectedQuizIndex].options.map((option, idx) => {
                        const isSelected = selectedAnswer === option;
                        let btnStyle = 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300';
                        
                        if (quizState !== 'unanswered') {
                          if (option === quizzesData[selectedQuizIndex].answer) {
                            btnStyle = 'bg-emerald-950/30 border-emerald-500/60 text-emerald-300 font-bold';
                          } else if (isSelected) {
                            btnStyle = 'bg-red-950/30 border-red-500/60 text-red-300';
                          } else {
                            btnStyle = 'bg-slate-900/40 border-slate-900 text-slate-500 opacity-60';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={quizState !== 'unanswered' || isProcessingVoice}
                            onClick={() => handleQuizAnswer(option)}
                            className={`p-3 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{option}</span>
                            {quizState !== 'unanswered' && option === quizzesData[selectedQuizIndex].answer && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                            )}
                            {quizState !== 'unanswered' && isSelected && option !== quizzesData[selectedQuizIndex].answer && (
                              <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizState !== 'unanswered' && (
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80">
                        <p className="text-[11px] text-slate-400 italic">
                          *Shizuku đang giải thích qua giọng nói...
                        </p>
                        <button
                          onClick={handleNextQuiz}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all"
                        >
                          Làm câu tiếp theo
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* C. Oral Exam Mode Controls */}
                {activeTab === 'exam' && (
                  <div className="space-y-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <p className="text-xs text-indigo-400 font-bold mb-1">Đề thi vấn đáp {examQuestionIndex + 1}:</p>
                      <p className="text-xs text-slate-200 font-semibold leading-relaxed">
                        {quizzesData[examQuestionIndex].question}
                      </p>
                    </div>

                    {examState === 'idle' && (
                      <div className="flex justify-center py-4">
                        <button
                          onClick={startOralExam}
                          disabled={isProcessingVoice}
                          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-500/10 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>Bắt đầu vấn đáp</span>
                        </button>
                      </div>
                    )}

                    {(examState === 'waiting_answer' || examState === 'reading_question') && (
                      <div className="flex flex-col items-center gap-3 py-2">
                        <button
                          onMouseDown={startRecording}
                          onMouseUp={stopRecording}
                          onTouchStart={startRecording}
                          onTouchEnd={stopRecording}
                          disabled={examState === 'reading_question' || isProcessingVoice}
                          className={`w-16 h-16 rounded-full flex items-center justify-center border-4 shadow-xl transition-all ${
                            isRecording 
                              ? 'bg-red-600 border-red-500/40 text-white animate-pulse scale-110' 
                              : 'bg-indigo-600 border-indigo-500/40 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed'
                          }`}
                          title="Nhấn và giữ để trả lời vấn đáp"
                        >
                          <Mic className="w-6 h-6" />
                        </button>
                        <p className="text-xs text-slate-400 text-center">
                          {isRecording ? 'Đang thu âm phát biểu...' : 'Nhấn và Giữ nút Micro ở trên để trả lời câu hỏi.'}
                        </p>
                      </div>
                    )}

                    {examState === 'finished' && (
                      <div className="space-y-3">
                        <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-xs">
                          <p className="font-bold text-slate-300 mb-1">Bài trả lời của em:</p>
                          <p className="text-slate-400 italic">"{studentAnswerText}"</p>
                        </div>
                        <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/40 rounded-xl text-xs">
                          <p className="font-bold text-indigo-300 mb-1 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            <span>Đánh giá từ Giảng viên Shizuku:</span>
                          </p>
                          <p className="text-slate-300 leading-relaxed">{examFeedback}</p>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            onClick={startOralExam}
                            className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-700 transition-all"
                          >
                            Thi lại câu này
                          </button>
                          <button
                            onClick={handleNextExamQuestion}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 transition-all"
                          >
                            Nhận câu hỏi tiếp theo
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - 35% width: Live2D Canvas, speech bubble */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Live2D lecturer view */}
            <div className="flex-1 min-h-[380px] lg:min-h-0 relative flex flex-col justify-between">
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-slate-900/80 backdrop-blur border border-slate-800 px-3 py-1.5 rounded-full shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute" />
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Trực tuyến</span>
              </div>
              
              <Live2DViewer
                audioAnalyser={audioAnalyser}
                motion={shizukuMotion}
              />
            </div>

            {/* Subtitle / Speech Bubble Box */}
            <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 shadow-2xl min-h-[120px] flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Giảng viên ảo Shizuku</span>
                </span>
                {isProcessingVoice && (
                  <p className="text-xs text-indigo-300 italic animate-pulse">
                    {recordingStatus || 'Đang biên dịch âm thanh...'}
                  </p>
                )}
                <p className="text-xs text-slate-200 leading-relaxed font-medium transition-all duration-300">
                  {subtitle}
                </p>
              </div>
              
              {isInterrupted && interruptionResponse && (
                <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 font-semibold">*Đang tạm dừng bài giảng</span>
                  <button
                    onClick={resumeLecture}
                    className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[10px] font-bold hover:bg-indigo-500 transition-all"
                  >
                    Tiếp tục học
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* 3. Credentials / Settings Modal Overlay */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-extrabold text-slate-100">Cấu hình Khóa API (Client-side)</h3>
              </div>
              <span className="text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 px-2.5 py-1 rounded-full border border-indigo-500/20">
                Lưu vào máy của em
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Groq API Key (Cho STT & LLM)</label>
                <input
                  type="password"
                  placeholder="gsk_..."
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">ElevenLabs API Key (Giọng nói Shizuku)</label>
                <input
                  type="password"
                  placeholder="sk_..."
                  value={elevenLabsKey}
                  onChange={(e) => setElevenLabsKey(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">ElevenLabs Voice ID</label>
                  <input
                    type="text"
                    value={elevenLabsVoiceId}
                    onChange={(e) => setElevenLabsVoiceId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Mô hình Whisper STT</label>
                  <input
                    type="text"
                    disabled
                    value="whisper-large-v3-turbo"
                    className="w-full px-4 py-2.5 bg-slate-950/40 border border-slate-800/80 rounded-xl text-xs text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <label className="block text-xs font-bold text-slate-200 mb-2">Cấu hình mô hình AI Cognition (LLM)</label>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <button
                    onClick={() => {
                      setLlmProvider('groq');
                      setLlmModel('llama-3.3-70b-versatile');
                    }}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold transition-all ${
                      llmProvider === 'groq' 
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Dùng Groq (Llama 3.3)
                  </button>
                  <button
                    onClick={() => {
                      setLlmProvider('gemini');
                      setLlmModel('gemini-1.5-flash');
                    }}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold transition-all ${
                      llmProvider === 'gemini' 
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Dùng Google Gemini
                  </button>
                </div>

                {llmProvider === 'gemini' && (
                  <div className="mb-3 animate-fadeIn">
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Gemini API Key</label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Mã hiệu Model</label>
                    <input
                      type="text"
                      value={llmModel}
                      onChange={(e) => setLlmModel(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Custom Base URL (Tùy chọn)</label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={customBaseUrl}
                      onChange={(e) => setCustomBaseUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 flex gap-2">
                <AlertCircle className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <p>Khóa API của em được lưu trực tiếp trên LocalStorage của trình duyệt này, hoàn toàn không được gửi đi đâu ngoại trừ gửi tới các máy chủ Groq, Gemini và ElevenLabs.</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 border-t border-slate-800 pt-4">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition-all"
              >
                Hủy bỏ
              </button>
              <button
                onClick={saveSettings}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-500/10 transition-all"
              >
                Lưu cấu hình
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useRef } from 'react';

interface Live2DCanvasProps {
  audioAnalyser: AnalyserNode | null;
  motion: string | null;
  className?: string;
  isPlaying?: boolean;
}

export default function Live2DCanvas({ audioAnalyser, motion, className, isPlaying }: Live2DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const modelRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const appRef = useRef<any>(null);

  const analyserRef = useRef(audioAnalyser);
  analyserRef.current = audioAnalyser;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const motionTimerRef = useRef(0);
  const motionIndexRef = useRef(0);
  const lastMotionWasTalkRef = useRef(false);
  const nextBlinkTimeRef = useRef(0);

  useEffect(() => {
    let isDestroyed = false;
    nextBlinkTimeRef.current = performance.now() * 0.001 + 2.0;

    const initLive2D = async () => {
      const PIXI = await import('pixi.js');
      const { Live2DModel } = await import('pixi-live2d-display');

      // VÁ LỖI 1: Ép kiểu ép trả về boolean rõ ràng (dùng hai dấu ! để loại bỏ undefined)
      if (Live2DModel.prototype && typeof Live2DModel.prototype.isInteractive !== 'function') {
        Live2DModel.prototype.isInteractive = function (this: any): boolean {
          return !!this.interactive;
        };
      }

      if (isDestroyed || !canvasRef.current || !containerRef.current) return;

      (window as unknown as { PIXI: typeof PIXI }).PIXI = PIXI;

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight || 400;

      const app = new PIXI.Application({
        view: canvasRef.current,
        width: containerWidth,
        height: containerHeight,
        backgroundAlpha: 0,
        antialias: true,
        autoStart: true,
      });
      appRef.current = app;

      if (app.renderer) {
        try {
          const originalPlugins = app.renderer.plugins;
          const proxiedPlugins = new Proxy(originalPlugins || {}, {
            get(target, prop, receiver) {
              if (prop === 'interaction') return undefined;
              return Reflect.get(target, prop, receiver);
            },
          });
          Object.defineProperty(app.renderer, 'plugins', {
            get: () => proxiedPlugins,
            configurable: true,
            enumerable: true,
          });
        } catch { }
      }

      try {
        const model = await Live2DModel.from('/live2d/shizuku/shizuku.model3.json');
        if (isDestroyed) return;

        modelRef.current = model;
        app.stage.addChild(model as any);

        const scaleX = containerWidth / model.width;
        const scaleY = containerHeight / model.height;
        const scale = Math.min(scaleX, scaleY) * 1.05;
        model.scale.set(scale);
        model.x = (containerWidth - model.width) / 2;
        model.y = containerHeight - model.height + 10;
        (model as unknown as { trackPointer: boolean }).trackPointer = true;

        const playMotion = (group: string, index?: number) => {
          try {
            const mgr = model.internalModel?.motionManager;
            if (mgr?.startMotion) {
              const groupDefs = mgr.definitions?.[group];
              const maxIndex = groupDefs ? groupDefs.length : 1;
              const playIdx = index !== undefined ? index % maxIndex : Math.floor(Math.random() * maxIndex);
              void mgr.startMotion(group, playIdx);
            }
          } catch { }
        };

        const mgr = model.internalModel?.motionManager;
        if (mgr) {
          (mgr as any).idleMotionGroup = isPlayingRef.current ? 'talk' : 'Idle';
        }
        playMotion(isPlayingRef.current ? 'talk' : 'Idle', 0);

        // ─── HÀM GÁN PARAMETER CHUNG CHO CẢ TICKER VÀ UPDATE ─────────────────
        const setModelParam = (paramName1: string, paramName2: string, value: number) => {
          const coreModel = model.internalModel?.coreModel as any;
          if (!coreModel) return;
          try {
            if (typeof coreModel.setParameterValueById === 'function') {
              coreModel.setParameterValueById(paramName1, value);
              coreModel.setParameterValueById(paramName2, value);
            } else if (typeof coreModel.setParamFloat === 'function') {
              coreModel.setParamFloat(paramName1, value);
              coreModel.setParamFloat(paramName2, value);
            }
          } catch (e) { }
        };

        // VÁ LỖI 2: Khai báo lại biến internalModel trước khi lắng nghe sự kiện
        const internalModel = model.internalModel as any;

        // BƯỚC 1: Xóa hoàn toàn hoặc comment sự kiện beforeModelUpdate cũ của phần Miệng đi

        // BƯỚC 2: Sử dụng sự kiện ngay trước khi model được update để ghi đè (Chốt chặn cuối cùng thực sự)
        internalModel?.on('beforeModelUpdate', () => {
          const coreModel = model.internalModel?.coreModel as any;
          if (!coreModel) return;

          // DEBUG: In ra tất cả parameters của model (chỉ in 1 lần)
          const globalObj = window as any;
          if (!globalObj['_printed_params']) {
            globalObj['_printed_params'] = true;
            console.log("[DEBUG] All Model Parameters:", coreModel.parameters?.ids || (typeof coreModel.getParamIds === 'function' ? coreModel.getParamIds() : 'Unknown'));
          }
          const time = performance.now() * 0.007;
          const activePlaying = !!isPlayingRef.current;

          if (activePlaying) {
            let mouthOpenValue = 0;
            let mouthFormValue = 0.5; // Mặc định hơi cười nhẹ khi nói
            const analyser = analyserRef.current;

            if (analyser) {
              const audioData = new Uint8Array(analyser.frequencyBinCount);
              analyser.getByteFrequencyData(audioData);
              let maxVol = 0;
              const checkLength = Math.min(audioData.length, 150);
              for (let i = 0; i < checkLength; i++) {
                if (audioData[i] > maxVol) maxVol = audioData[i];
              }
              mouthOpenValue = Math.min(1.0, (maxVol / 255) * 1.5);
              
              // Biến thiên khẩu hình miệng (PARAM_MOUTH_FORM) từ 0 (O, U) sang 1 (A, E, I) dựa trên tần số trung bình và thời gian
              let avgFreq = 0;
              for (let i = 0; i < checkLength; i++) {
                avgFreq += audioData[i];
              }
              avgFreq = avgFreq / checkLength;
              mouthFormValue = Math.min(1.0, Math.max(0.0, 0.2 + (avgFreq / 128) * 0.5 + Math.sin(time * 1.2) * 0.3));

              // DEBUG: Log mỗi 30 frame
              const globalObj = window as any;
              if (!globalObj['_debug_counter']) globalObj['_debug_counter'] = 0;
              if (globalObj['_debug_counter']++ % 30 === 0) {
                 console.log(`[DEBUG] event: beforeModelUpdate, maxVol: ${maxVol}, mouthVal: ${mouthOpenValue}, formVal: ${mouthFormValue}, analyser: OK`);
              }
            } else {
              // Khớp miệng giả lập: Chậm và tự nhiên hơn bằng cách kết hợp nhiều tần số sin
              // Tạo nhịp nghỉ ngắn giữa các từ (tắt mở ngẫu nhiên nhẹ)
              const envelope = Math.abs(Math.sin(time * 0.3)) > 0.25 ? 1.0 : 0.1;
              mouthOpenValue = (
                Math.abs(Math.sin(time * 1.5)) * 0.5 +
                Math.abs(Math.sin(time * 2.8 + 0.8)) * 0.3 +
                Math.abs(Math.sin(time * 0.7)) * 0.2
              ) * 0.95 * envelope;
              
              // Giới hạn trong khoảng [0, 1]
              mouthOpenValue = Math.min(1.0, Math.max(0.0, mouthOpenValue));

              // Đa dạng khẩu hình ngang (O, A, E, I)
              mouthFormValue = Math.sin(time * 0.8) * 0.4 + 0.5; // Dao động mượt từ 0.1 đến 0.9
              
              const globalObj = window as any;
              if (!globalObj['_debug_counter']) globalObj['_debug_counter'] = 0;
              if (globalObj['_debug_counter']++ % 30 === 0) {
                 console.log(`[DEBUG] event: beforeModelUpdate, analyser is NULL, using mock mouthVal: ${mouthOpenValue}, formVal: ${mouthFormValue}`);
              }
            }

            // Ghi đè tối cao: Đè bẹp hoàn toàn giá trị khóa của file motion
            setModelParam('ParamMouthOpenY', 'PARAM_MOUTH_OPEN_Y', mouthOpenValue);
            setModelParam('ParamMouthForm', 'PARAM_MOUTH_FORM', mouthFormValue);
          } else {
            setModelParam('ParamMouthOpenY', 'PARAM_MOUTH_OPEN_Y', 0);
            setModelParam('ParamMouthForm', 'PARAM_MOUTH_FORM', 0); // Trở về trạng thái bình thường khi không nói
          }

          // ── Eye blink ───────────────────────────────────────────────────────
          const now = performance.now() * 0.001;
          if (now >= nextBlinkTimeRef.current) {
            const elapsed = now - nextBlinkTimeRef.current;
            let eyeOpen: number;
            if (elapsed < 0.1) {
              eyeOpen = Math.max(0.0, 1.0 - elapsed / 0.1);
            } else if (elapsed < 0.2) {
              eyeOpen = Math.min(1.0, (elapsed - 0.1) / 0.1);
            } else {
              eyeOpen = 1.0;
              nextBlinkTimeRef.current = now + 2.0 + Math.random() * 3.0;
            }
            setModelParam('ParamEyeLOpen', 'PARAM_EYE_L_OPEN', eyeOpen);
            setModelParam('ParamEyeROpen', 'PARAM_EYE_R_OPEN', eyeOpen);
          } else {
            setModelParam('ParamEyeLOpen', 'PARAM_EYE_L_OPEN', 1.0);
            setModelParam('ParamEyeROpen', 'PARAM_EYE_R_OPEN', 1.0);
          }
        });

        // ─── PIXI TICKER: CHỐT CHẶN CUỐI CÙNG ĐỂ GHI ĐÈ KHẨU HÌNH MIỆNG ─────────
        let lastPlayingState = isPlayingRef.current;

        app.ticker.add(() => {
          if (isDestroyed) return;

          const dt = app.ticker.elapsedMS * 0.001;
          const activePlaying = !!isPlayingRef.current;
          // 1. Quản lý trạng thái chuyển tiếp Motion câu nói
          if (activePlaying !== lastPlayingState) {
            lastPlayingState = activePlaying;
            const motionMgr = model.internalModel?.motionManager;
            if (motionMgr) {
              (motionMgr as any).idleMotionGroup = activePlaying ? 'talk' : 'Idle';
            }
            motionTimerRef.current = 0;
            motionIndexRef.current = 0;
            playMotion(activePlaying ? 'talk' : 'Idle', 0);
            lastMotionWasTalkRef.current = activePlaying;
          }

          if (activePlaying) {
            motionTimerRef.current += dt;
            const motionMgr = model.internalModel?.motionManager as any;
            const talkCount = motionMgr?.definitions?.['talk']?.length || 1;

            if (motionTimerRef.current >= 6) {
              motionTimerRef.current = 0;
              motionIndexRef.current = (motionIndexRef.current + 1) % talkCount;
              playMotion('talk', motionIndexRef.current);
              lastMotionWasTalkRef.current = true;
            }
            if (motionMgr) (motionMgr as any).idleMotionGroup = 'talk';
          } else {
            motionTimerRef.current += dt;
            if (motionTimerRef.current >= 12) {
              motionTimerRef.current = 0;
              if (lastMotionWasTalkRef.current) {
                motionIndexRef.current = 0;
                lastMotionWasTalkRef.current = false;
              } else {
                motionIndexRef.current += 1;
              }
              playMotion('Idle', motionIndexRef.current);
            }
          }
        });

      } catch (err) {
        console.error('Error loading Live2D model:', err);
      }
    };

    void initLive2D();

    const handleResize = () => {
      const app = appRef.current;
      const model = modelRef.current;
      if (!app || !containerRef.current || !model) return;
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight || 400;
      app.renderer.resize(containerWidth, containerHeight);
      const scaleX = containerWidth / model.width;
      const scaleY = containerHeight / model.height;
      const scale = Math.min(scaleX, scaleY) * 1.05;
      model.scale.set(scale);
      model.x = (containerWidth - model.width) / 2;
      model.y = containerHeight - model.height + 10;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isDestroyed = true;
      window.removeEventListener('resize', handleResize);
      if (appRef.current) {
        try {
          const app = appRef.current;
          if (app.stage && app.stage.removeChildren) {
            app.stage.removeChildren();
          }
          app.destroy(true);
        } catch (err) {
          console.warn('Silent fallback during PIXI destroy:', err);
        }
        appRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!modelRef.current || !motion) return;
    try {
      const model = modelRef.current;
      const mgr = model.internalModel?.motionManager;
      if (mgr?.startMotion) {
        let resolvedMotion = motion;
        if (motion !== 'talk' && motion !== 'Idle') {
          resolvedMotion = isPlaying ? 'talk' : 'Idle';
        }
        const groupDefs = mgr.definitions?.[resolvedMotion];
        const maxIndex = groupDefs ? groupDefs.length : 1;
        const playIdx = Math.floor(Math.random() * maxIndex);
        void mgr.startMotion(resolvedMotion, playIdx);
      }
    } catch { }
  }, [motion, isPlaying]);

  return (
    <div
      ref={containerRef}
      className={
        className ??
        'relative flex h-full min-h-[280px] w-full items-center justify-center overflow-hidden'
      }
    >
      <canvas ref={canvasRef} className="z-10 max-h-full max-w-full cursor-pointer" />
    </div>
  );
}
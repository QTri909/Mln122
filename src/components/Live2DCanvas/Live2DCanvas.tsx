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

  useEffect(() => {
    let isDestroyed = false;

    const initLive2D = async () => {
      const PIXI = await import('pixi.js');
      const { Live2DModel } = await import('pixi-live2d-display');

      // Fix for PixiJS v7 hitTestRecursive crash where display objects are expected to have isInteractive()
      if (Live2DModel.prototype && typeof Live2DModel.prototype.isInteractive !== 'function') {
        Live2DModel.prototype.isInteractive = function (this: any) {
          return this.interactive;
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

      // Fix for PixiJS v7 compatibility: pixi-live2d-display checks plugins.interaction before events,
      // but in PixiJS v7 plugins.interaction is a deprecated dummy without .on() method.
      // We use a Proxy to safely intercept and return undefined for the 'interaction' plugin,
      // forcing pixi-live2d-display to fall back to the modern renderer.events (EventSystem).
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
        } catch {
          // fallback
        }
      }

      try {
        const model = await Live2DModel.from('/live2d/shizuku/shizuku.model3.json');
        if (isDestroyed) {
          app.destroy(true, { children: true });
          return;
        }

        modelRef.current = model;
        app.stage.addChild(model as any);

        const scaleX = containerWidth / model.width;
        const scaleY = containerHeight / model.height;
        const scale = Math.min(scaleX, scaleY) * 0.92;
        model.scale.set(scale);
        model.x = (containerWidth - model.width) / 2;
        model.y = containerHeight - model.height + (containerHeight > 250 ? 35 : 20);
        (model as unknown as { trackPointer: boolean }).trackPointer = true;

        let timer = 0;
        let mouthTimer = 0;
        app.ticker.add(() => {
          if (isDestroyed || !model.internalModel?.coreModel) return;
          const coreModel = model.internalModel.coreModel as {
            setParameterValueById: (id: string, v: number) => void;
          };

          // Increment time based on elapsed ticker time
          timer += app.ticker.elapsedMS * 0.001;

          // 1. Head and body sway (idle breathing & talking dynamics)
          const angleX = Math.sin(timer * 1.5) * 4;       // head yaw (-30 to 30)
          const angleY = Math.cos(timer * 1.0) * 3;       // head pitch (-30 to 30)
          const angleZ = Math.sin(timer * 1.2) * 3;       // head roll (-30 to 30)
          const bodyX = Math.sin(timer * 0.8) * 2;        // body yaw (-10 to 10)

          coreModel.setParameterValueById('PARAM_ANGLE_X', angleX);
          coreModel.setParameterValueById('PARAM_ANGLE_Y', angleY);
          coreModel.setParameterValueById('PARAM_ANGLE_Z', angleZ);
          coreModel.setParameterValueById('PARAM_BODY_ANGLE_X', bodyX);

          // 2. Hair sway animation
          const hairSway = Math.sin(timer * 2.0) * 8;
          coreModel.setParameterValueById('PARAM_HAIR_FRONT', hairSway);
          coreModel.setParameterValueById('PARAM_HAIR_SIDE', hairSway);
          coreModel.setParameterValueById('PARAM_HAIR_BACK', hairSway);

          // 3. Eye blinking logic (blink every ~4 seconds)
          const blinkCycle = timer % 4;
          let eyeOpen = 1.0;
          if (blinkCycle > 3.8) {
            const progress = (blinkCycle - 3.8) / 0.2; // 0.0 to 1.0
            eyeOpen = Math.abs(Math.sin(progress * Math.PI - Math.PI / 2));
          }
          coreModel.setParameterValueById('PARAM_EYE_L_OPEN', eyeOpen);
          coreModel.setParameterValueById('PARAM_EYE_R_OPEN', eyeOpen);

          // 4. Lip sync / Mouth opening
          const analyser = analyserRef.current;
          const activePlaying = isPlayingRef.current;
          if (analyser) {
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
            const mouthOpenValue = Math.min(average / 15, 1.0) * 0.9;
            coreModel.setParameterValueById('PARAM_MOUTH_OPEN_Y', mouthOpenValue);
          } else if (activePlaying) {
            // Programmatic Lip-Sync Mock
            mouthTimer += app.ticker.elapsedMS * 0.015;
            const mouthOpenValue = Math.abs(Math.sin(mouthTimer)) * 0.7;
            coreModel.setParameterValueById('PARAM_MOUTH_OPEN_Y', mouthOpenValue);
          } else {
            coreModel.setParameterValueById('PARAM_MOUTH_OPEN_Y', 0);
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
      const scale = Math.min(containerWidth / model.width, containerHeight / model.height) * 0.92;
      model.scale.set(scale);
      model.x = (containerWidth - model.width) / 2;
      model.y = containerHeight - model.height + (containerHeight > 250 ? 35 : 20);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isDestroyed = true;
      window.removeEventListener('resize', handleResize);
      if (appRef.current) {
        try {
          appRef.current.destroy(true, { children: true });
        } catch {
          // ignore
        }
        appRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!modelRef.current || !motion) return;
    try {
      const model = modelRef.current;
      if (model.internalModel?.motionManager?.startMotion) {
        void model.internalModel.motionManager.startMotion(motion, 0);
      } else if (typeof model.motion === 'function') {
        void model.motion(motion);
      }
    } catch {
      // ignore motion errors
    }
  }, [motion]);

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

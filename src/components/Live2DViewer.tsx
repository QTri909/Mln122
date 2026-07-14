'use client';

import React, { useEffect, useRef } from 'react';

interface Live2DViewerProps {
  audioAnalyser: AnalyserNode | null;
  motion: string | null;
}

export default function Live2DViewer({ audioAnalyser, motion }: Live2DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelRef = useRef<any>(null);

  useEffect(() => {
    let app: any = null;
    let isDestroyed = false;

    const initLive2D = async () => {
      // Dynamic imports to prevent SSR issues
      const PIXI = await import('pixi.js');
      const { Live2DModel } = await import('pixi-live2d-display');

      if (isDestroyed || !canvasRef.current || !containerRef.current) return;

      // Register PIXI on window so pixi-live2d-display can access it
      (window as any).PIXI = PIXI;

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight || 500;

      // Create PIXI Application
      app = new PIXI.Application({
        view: canvasRef.current,
        width: containerWidth,
        height: containerHeight,
        backgroundAlpha: 0,
        antialias: true,
        autoStart: true,
      });

      try {
        // Load the Shizuku model
        const model = await Live2DModel.from('/live2d/shizuku/shizuku.model3.json');
        if (isDestroyed) {
          app.destroy(true, { children: true });
          return;
        }

        modelRef.current = model;
        app.stage.addChild(model);

        // Position and Scale the model to fit container
        const scaleX = containerWidth / model.width;
        const scaleY = containerHeight / model.height;
        // Fit within container maintaining aspect ratio
        const scale = Math.min(scaleX, scaleY) * 0.9;
        model.scale.set(scale);

        // Center model in canvas
        model.x = (containerWidth - model.width) / 2;
        model.y = (containerHeight - model.height) / 2 + 30; // slightly shift down

        // Enable tracking mouse cursor
        (model as any).trackPointer = true;

        // Custom ticker for lip-sync & look-at mouse pointer
        app.ticker.add(() => {
          if (isDestroyed || !model.internalModel || !model.internalModel.coreModel) return;

          // 1. Audio Lip-Sync
          if (audioAnalyser) {
            const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
            audioAnalyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            // Map avg (0-128) to mouth open (0-1)
            const mouthOpenValue = Math.min(1.0, avg / 45.0);
            
            // Set mouth open parameter
            (model.internalModel.coreModel as any).setParameterValueById('PARAM_MOUTH_OPEN_Y', mouthOpenValue);
          }

          // 2. Head & Eye position trailing cursor
          // The library handles standard focus, but we can double check parameters.
          // PARAM_ANGLE_X, PARAM_ANGLE_Y, PARAM_EYE_BALL_X, PARAM_EYE_BALL_Y
        });

      } catch (err) {
        console.error('Error loading Live2D model:', err);
      }
    };

    initLive2D();

    // Resize Handler
    const handleResize = () => {
      if (app && containerRef.current && canvasRef.current && modelRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight || 500;
        app.renderer.resize(containerWidth, containerHeight);
        
        const scaleX = containerWidth / modelRef.current.width;
        const scaleY = containerHeight / modelRef.current.height;
        const scale = Math.min(scaleX, scaleY) * 0.9;
        modelRef.current.scale.set(scale);
        modelRef.current.x = (containerWidth - modelRef.current.width) / 2;
        modelRef.current.y = (containerHeight - modelRef.current.height) / 2 + 30;
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isDestroyed = true;
      window.removeEventListener('resize', handleResize);
      if (app) {
        try {
          app.destroy(true, { children: true });
        } catch (e) {
          console.warn('Error destroying PIXI app:', e);
        }
      }
    };
  }, []);

  // Handle Motion triggers from parent prop
  useEffect(() => {
    if (modelRef.current && motion) {
      try {
        console.log(`Triggering motion: ${motion}`);
        // Model exposes .motion(group) or .internalModel.motionManager.startMotion(group)
        if (modelRef.current.internalModel && modelRef.current.internalModel.motionManager) {
          modelRef.current.internalModel.motionManager.startMotion(motion);
        } else if (typeof modelRef.current.motion === 'function') {
          modelRef.current.motion(motion);
        }
      } catch (e) {
        console.warn('Failed to start motion:', e);
      }
    }
  }, [motion]);

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px] flex items-center justify-center relative bg-slate-950/20 rounded-2xl border border-slate-800/55 overflow-hidden">
      <div className="absolute inset-0 bg-radial-gradient-grid pointer-events-none" />
      <canvas ref={canvasRef} className="max-w-full max-h-full cursor-pointer z-10" />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import type { PerformanceMode } from '../types';

const BAND_COUNT = 16;

interface UseAudioSpectrumOptions {
  micReactive: boolean;
  performanceMode: PerformanceMode;
  onMicError: (message: string) => void;
  onMicDisabled: () => void;
}

/**
 * Generates normalized [0.12 .. 1.0] frequency bar heights at 60FPS (or throttled in Chill mode).
 * Runs organic multi-harmonic wave synthesis by default; switches to real-time Web Audio API
 * AnalyserNode FFT bands when micReactive is enabled.
 */
export function useAudioSpectrum({
  micReactive,
  performanceMode,
  onMicError,
  onMicDisabled,
}: UseAudioSpectrumOptions): number[] {
  const [levels, setLevels] = useState<number[]>(() =>
    Array.from({ length: BAND_COUNT }, (_, i) => 0.25 + ((i * 19) % 50) / 100)
  );

  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const smoothRef = useRef<number[]>(Array(BAND_COUNT).fill(0.28));

  // Setup or tear down live microphone AnalyserNode when micReactive toggles
  useEffect(() => {
    let cancelled = false;

    const cleanupAudio = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      analyserRef.current = null;
      freqDataRef.current = null;
    };

    if (!micReactive) {
      cleanupAudio();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      onMicError('Microphone API unavailable in this browser. Using stylized wave.');
      onMicDisabled();
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ audio: true, video: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);

        streamRef.current = stream;
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      })
      .catch(() => {
        if (!cancelled) {
          onMicError('Microphone permission denied. Switched back to stylized equalizers.');
          onMicDisabled();
        }
      });

    return () => {
      cancelled = true;
      cleanupAudio();
    };
  }, [micReactive, onMicError, onMicDisabled]);

  // Animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = 0;
    const minInterval = performanceMode === 'chill' ? 50 : 28; // ~20fps chill vs ~36fps smooth CSS-interpolated 60fps

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (now - lastTime < minInterval) return;
      lastTime = now;

      const t = now * 0.0042;
      const next = new Array<number>(BAND_COUNT);
      const analyser = analyserRef.current;
      const freqData = freqDataRef.current;

      if (micReactive && analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        const step = Math.max(1, Math.floor((freqData.length * 0.65) / BAND_COUNT));
        for (let i = 0; i < BAND_COUNT; i++) {
          let sum = 0;
          for (let j = 0; j < step; j++) {
            sum += freqData[i * step + j] ?? 0;
          }
          const avg = sum / step / 255;
          // Blend slight ambient floor so bars stay alive during quiet pauses
          const ambient = 0.14 + 0.08 * Math.abs(Math.sin(t * 0.7 + i * 0.55));
          const target = Math.min(1, Math.max(ambient, avg * 1.42));
          smoothRef.current[i] = smoothRef.current[i] * 0.45 + target * 0.55;
          next[i] = smoothRef.current[i];
        }
      } else {
        // Stylized high-energy broadcast wave synthesis
        for (let i = 0; i < BAND_COUNT; i++) {
          const phase = i * 0.48;
          const waveA = Math.sin(t * 1.35 + phase);
          const waveB = Math.cos(t * 2.1 - i * 0.34);
          const waveC = Math.sin(t * 0.65 + i * 0.92);
          const combined = (waveA * 0.45 + waveB * 0.35 + waveC * 0.2 + 1) * 0.5;
          const shaped = Math.min(1, Math.max(0.14, 0.15 + combined * 0.82));
          smoothRef.current[i] = smoothRef.current[i] * 0.52 + shaped * 0.48;
          next[i] = smoothRef.current[i];
        }
      }

      setLevels(next);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [micReactive, performanceMode]);

  return levels;
}

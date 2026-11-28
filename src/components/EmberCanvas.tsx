import { useEffect, useRef } from 'react';
import type { PerformanceMode } from '../types';

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  maxAlpha: number;
  color: '#ff003c' | '#00d2ff';
  flickerSpeed: number;
  flickerPhase: number;
  isSpark: boolean;
}

interface EmberCanvasProps {
  performanceMode: PerformanceMode;
}

export function EmberCanvas({ performanceMode }: EmberCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isChill = performanceMode === 'chill' || prefersReducedMotion;
    const targetCount = isChill ? 32 : 95;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, isChill ? 1 : 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, isChill ? 1 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const spawnParticle = (randomY: boolean): EmberParticle => {
      const isLeftBias = Math.random() < 0.5;
      const color: '#ff003c' | '#00d2ff' = isLeftBias ? '#ff003c' : '#00d2ff';
      const x = isLeftBias
        ? Math.random() * width * 0.65
        : width * 0.35 + Math.random() * width * 0.65;
      const isSpark = Math.random() > 0.76;
      return {
        x,
        y: randomY ? Math.random() * height : height + 10 + Math.random() * 50,
        vx: (Math.random() - 0.5) * (isSpark ? 0.55 : 0.3),
        vy: -(isSpark ? 0.65 + Math.random() * 0.95 : 0.28 + Math.random() * 0.52),
        radius: isSpark ? 1.1 + Math.random() * 1.4 : 1.8 + Math.random() * 2.6,
        alpha: 0,
        maxAlpha: isSpark ? 0.85 : 0.62,
        color,
        flickerSpeed: 0.025 + Math.random() * 0.045,
        flickerPhase: Math.random() * Math.PI * 2,
        isSpark,
      };
    };

    const particles: EmberParticle[] = Array.from({ length: targetCount }, () =>
      spawnParticle(true)
    );

    let rafId = 0;
    let lastFrame = 0;
    const minFrameMs = isChill ? 34 : 16;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (now - lastFrame < minFrameMs) return;
      const dt = Math.min(2.2, (now - lastFrame) / 16.67 || 1);
      lastFrame = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.flickerPhase += p.flickerSpeed * dt;
        p.x += (p.vx + Math.sin(p.flickerPhase * 0.6) * 0.22) * dt;
        p.y += p.vy * dt;

        // Fade in at bottom, fade out near top
        const progress = 1 - p.y / height;
        let envelope = 1;
        if (progress < 0.14) envelope = Math.max(0, progress / 0.14);
        else if (progress > 0.78) envelope = Math.max(0, (1 - progress) / 0.22);

        const flicker = 0.72 + 0.28 * Math.sin(p.flickerPhase);
        p.alpha = p.maxAlpha * envelope * flicker;

        if (p.y < -18 || p.x < -25 || p.x > width + 25) {
          particles[i] = spawnParticle(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (!isChill) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.isSpark ? 10 : 16;
        }

        if (p.isSpark) {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.radius * 0.7, p.radius * 2.1, p.vx * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [performanceMode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}

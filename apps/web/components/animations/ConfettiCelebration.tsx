'use client';

import React, { useEffect, useRef, useCallback } from 'react';

/** Individual confetti particle */
interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  gravity: number;
  opacity: number;
  shape: 'circle' | 'rect' | 'star';
}

/** Props for the ConfettiCelebration component */
interface ConfettiCelebrationProps {
  /** Whether confetti should be active */
  isActive: boolean;
  /** Number of confetti particles */
  particleCount?: number;
  /** Duration in ms before auto-fade */
  duration?: number;
  /** Callback when animation completes */
  onComplete?: () => void;
  /** Additional CSS class */
  className?: string;
}

const COLORS = [
  '#c9a84c', // accent gold
  '#e8d89e', // light gold
  '#faf8f3', // cream
  '#f3eacc', // warm cream
  '#d4b55c', // deep gold
  '#dcc470', // bright gold
  '#b5923a', // dark gold
];

/**
 * Canvas-based confetti explosion with golden/cream particles.
 * Auto-triggers when isActive becomes true and fades out after duration.
 * Used for dream fulfillment celebration.
 * @param props - ConfettiCelebration props including isActive, particleCount, duration
 */
export default function ConfettiCelebration({
  isActive,
  particleCount = 150,
  duration = 3000,
  onComplete,
  className = '',
}: ConfettiCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const createParticles = useCallback(
    (width: number, height: number) => {
      const particles: ConfettiParticle[] = [];
      const centerX = width / 2;
      const centerY = height * 0.4;

      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 12 + 4;
        const shapes: ConfettiParticle['shape'][] = ['circle', 'rect', 'star'];

        particles.push({
          x: centerX + (Math.random() - 0.5) * 40,
          y: centerY + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 6,
          size: Math.random() * 8 + 3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 15,
          gravity: 0.15 + Math.random() * 0.1,
          opacity: 1,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        });
      }
      particlesRef.current = particles;
    },
    [particleCount]
  );

  const drawParticle = useCallback(
    (ctx: CanvasRenderingContext2D, p: ConfettiParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;

      switch (p.shape) {
        case 'circle':
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'rect':
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          break;
        case 'star': {
          const spikes = 5;
          const outerRadius = p.size / 2;
          const innerRadius = outerRadius / 2;
          ctx.beginPath();
          for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const a = (i * Math.PI) / spikes - Math.PI / 2;
            if (i === 0) ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
            else ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
          }
          ctx.closePath();
          ctx.fill();
          break;
        }
      }

      ctx.restore();
    },
    []
  );

  const animate = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const elapsed = time - startTimeRef.current;
      const fadeRatio = Math.max(0, 1 - elapsed / duration);

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = false;
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rotation += p.rotationSpeed;
        p.opacity = fadeRatio * (p.y < height + 20 ? 1 : 0);

        if (p.opacity > 0.01) {
          alive = true;
          drawParticle(ctx, p);
        }
      }

      if (alive && elapsed < duration) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        onComplete?.();
      }
    },
    [duration, drawParticle, onComplete]
  );

  useEffect(() => {
    if (!isActive) {
      cancelAnimationFrame(animationRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);

    createParticles(rect.width, rect.height);
    startTimeRef.current = performance.now();
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isActive, createParticles, animate]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 w-full h-full z-50 pointer-events-none ${className}`}
      aria-hidden="true"
      role="presentation"
    />
  );
}

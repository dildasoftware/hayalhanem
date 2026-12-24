'use client';

import React, { useEffect, useRef, useCallback } from 'react';

/** Individual star particle data */
interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  twinklePhase: number;
  twinkleSpeed: number;
  drift: number;
}

/** Shooting star data */
interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  life: number;
  maxLife: number;
}

/** Props for the StarField component */
interface StarFieldProps {
  /** Number of stars to render */
  starCount?: number;
  /** Additional CSS class for the container */
  className?: string;
}

/**
 * Canvas-based star rain particle system with 200+ twinkling stars.
 * Stars gently fall and drift with varying sizes, speeds, and opacity.
 * Includes occasional shooting stars for visual interest.
 * Performance-optimized with requestAnimationFrame.
 * @param props - StarField props including starCount and className
 */
export default function StarField({
  starCount = 220,
  className = '',
}: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const shootingStarsRef = useRef<ShootingStar[]>([]);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const initStars = useCallback(
    (width: number, height: number) => {
      const stars: Star[] = [];
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 2.5 + 0.3,
          speed: Math.random() * 0.3 + 0.05,
          opacity: Math.random() * 0.7 + 0.3,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          drift: (Math.random() - 0.5) * 0.15,
        });
      }
      starsRef.current = stars;
    },
    [starCount]
  );

  const spawnShootingStar = useCallback((width: number, height: number) => {
    shootingStarsRef.current.push({
      x: Math.random() * width * 0.8,
      y: Math.random() * height * 0.3,
      length: Math.random() * 80 + 40,
      speed: Math.random() * 8 + 4,
      angle: (Math.random() * 30 + 15) * (Math.PI / 180),
      opacity: 1,
      life: 0,
      maxLife: Math.random() * 60 + 30,
    });
  }, []);

  const drawStar = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      star: Star,
      time: number
    ) => {
      const twinkle =
        Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.5 + 0.5;
      const alpha = star.opacity * (0.4 + twinkle * 0.6);

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(250, 248, 243, ${alpha})`;
      ctx.fill();

      // Glow for larger stars
      if (star.size > 1.5) {
        const gradient = ctx.createRadialGradient(
          star.x,
          star.y,
          0,
          star.x,
          star.y,
          star.size * 4
        );
        gradient.addColorStop(0, `rgba(201, 168, 76, ${alpha * 0.3})`);
        gradient.addColorStop(1, 'rgba(201, 168, 76, 0)');
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * 4, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    },
    []
  );

  const drawShootingStar = useCallback(
    (ctx: CanvasRenderingContext2D, star: ShootingStar) => {
      const progress = star.life / star.maxLife;
      const alpha = star.opacity * (1 - progress);

      const tailX = star.x - Math.cos(star.angle) * star.length;
      const tailY = star.y - Math.sin(star.angle) * star.length;

      const gradient = ctx.createLinearGradient(star.x, star.y, tailX, tailY);
      gradient.addColorStop(0, `rgba(250, 248, 243, ${alpha})`);
      gradient.addColorStop(0.3, `rgba(201, 168, 76, ${alpha * 0.6})`);
      gradient.addColorStop(1, 'rgba(201, 168, 76, 0)');

      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(tailX, tailY);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Head glow
      const headGradient = ctx.createRadialGradient(
        star.x,
        star.y,
        0,
        star.x,
        star.y,
        6
      );
      headGradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      headGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.beginPath();
      ctx.arc(star.x, star.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = headGradient;
      ctx.fill();
    },
    []
  );

  const animate = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Update and draw regular stars
      for (const star of starsRef.current) {
        star.y += star.speed;
        star.x += star.drift;

        // Wrap around
        if (star.y > height + 5) {
          star.y = -5;
          star.x = Math.random() * width;
        }
        if (star.x > width + 5) star.x = -5;
        if (star.x < -5) star.x = width + 5;

        drawStar(ctx, star, time);
      }

      // Randomly spawn shooting stars
      if (Math.random() < 0.003) {
        spawnShootingStar(width, height);
      }

      // Update and draw shooting stars
      shootingStarsRef.current = shootingStarsRef.current.filter((star) => {
        star.x += Math.cos(star.angle) * star.speed;
        star.y += Math.sin(star.angle) * star.speed;
        star.life++;

        if (star.life >= star.maxLife) return false;

        drawShootingStar(ctx, star);
        return true;
      });

      animationRef.current = requestAnimationFrame(animate);
    },
    [drawStar, drawShootingStar, spawnShootingStar]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(dpr, dpr);
      initStars(rect.width, rect.height);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationRef.current);
    };
  }, [animate, initStars]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      aria-hidden="true"
      role="presentation"
    />
  );
}

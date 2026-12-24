'use client';

import { useEffect, useRef } from 'react';
import type { Season } from '../../lib/seasons';

const COUNT: Record<Season, number> = { kis: 90, bahar: 26, yaz: 24, guz: 26 };
const COLORS: Record<Season, string[]> = {
  kis: ['#FFFFFF', '#DCE6FA'],
  bahar: ['#F2A3C0', '#FFE1DB'],
  yaz: ['#FFE2A0'],
  guz: ['#F6B93B', '#E0862F', '#C2452E'],
};

/** Mevsimin havası: kar, erguvan yaprağı, ateş böceği, güz yaprağı. */
export default function Weather({ season }: { season: Season }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(devicePixelRatio, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();

    // Dar ekranda orantılı olarak az parçacık
    const count = Math.round(COUNT[season] * Math.min(1, w / 1100 + 0.25));
    const colors = COLORS[season];
    const bits = Array.from({ length: count }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      depth: 0.4 + Math.random() * 0.6,
      seed: Math.random() * 100,
      color: colors[i % colors.length],
    }));

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        ctx.fillStyle = b.color;
        if (season === 'yaz') {
          // Ateş böcekleri başakların üstünde gezinir, yanıp söner
          const x = (b.x + Math.sin(t * 0.13 + b.seed) * 0.05) * w;
          const y = (0.62 + b.y * 0.33 + Math.sin(t * 0.21 + b.seed * 2) * 0.03) * h;
          const glow = Math.max(0, Math.sin(t * 1.1 + b.seed));
          ctx.globalAlpha = glow * 0.22;
          ctx.beginPath();
          ctx.arc(x, y, 9 * b.depth, 0, 7);
          ctx.fill();
          ctx.globalAlpha = glow;
          ctx.beginPath();
          ctx.arc(x, y, 2.4 * b.depth, 0, 7);
          ctx.fill();
          continue;
        }
        const snow = season === 'kis';
        b.y += (dt * (snow ? 34 : 26) * b.depth) / h;
        b.x += (dt * (Math.sin(t * 0.6 + b.seed) * 14 + (snow ? 5 : 16)) * b.depth) / w;
        if (b.y > 1.03) {
          b.y = -0.03;
          b.x = Math.random();
        }
        if (b.x > 1.03) b.x = -0.03;
        ctx.globalAlpha = snow ? 0.35 + b.depth * 0.5 : 0.9;
        ctx.beginPath();
        if (snow) ctx.arc(b.x * w, b.y * h, 0.8 + b.depth * 2.2, 0, 7);
        else {
          const flip = Math.abs(Math.cos(t * 1.3 + b.seed));
          ctx.ellipse(
            b.x * w,
            b.y * h,
            6 * b.depth,
            1 + 3 * b.depth * flip,
            t * 0.7 + b.seed,
            0,
            7,
          );
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let frame = 0;
    let last = 0;
    const loop = (ms: number) => {
      const t = ms / 1000;
      draw(t, last ? Math.min(t - last, 0.05) : 0);
      last = t;
      frame = requestAnimationFrame(loop);
    };
    // Ekranda değilken pil harcama
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    visible.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      visible.disconnect();
      sizes.disconnect();
    };
  }, [season]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.15)_40%,#000_65%)] md:[mask-image:linear-gradient(to_right,rgb(0_0_0/0.15)_35%,#000_55%)]"
    />
  );
}

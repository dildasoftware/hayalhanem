'use client';

import React, { useEffect, useState } from 'react';

/** Props for the ParallaxBackground component */
interface ParallaxBackgroundProps {
  /** Additional CSS class */
  className?: string;
}

/**
 * Multi-layer parallax scrolling background with deep space layers.
 * Layer 1: Deep space gradient
 * Layer 2: Distant stars (slow scroll)
 * Layer 3: Nebula clouds (medium scroll)
 * Layer 4: Close stars (fast scroll)
 * Uses CSS transforms based on scroll position for performance.
 * @param props - ParallaxBackground props
 */
export default function ParallaxBackground({
  className = '',
}: ParallaxBackgroundProps) {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Layer 1: Deep space base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #070c18 0%, #0d1b3e 30%, #142b55 60%, #1a3a6e 85%, #0d1b3e 100%)',
          transform: `translateY(${scrollY * 0.02}px)`,
        }}
      />

      {/* Layer 2: Distant stars — slow parallax */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translateY(${scrollY * 0.08}px)`,
        }}
      >
        {Array.from({ length: 60 }).map((_, i) => (
          <div
            key={`distant-${i}`}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 1.5 + 0.5,
              height: Math.random() * 1.5 + 0.5,
              left: `${(i * 1.667) % 100}%`,
              top: `${(i * 2.3 + 5) % 100}%`,
              opacity: Math.random() * 0.4 + 0.1,
              animation: `star-twinkle ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Layer 3: Nebula clouds — medium parallax */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translateY(${scrollY * 0.15}px)`,
        }}
      >
        {/* Purple nebula */}
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 400,
            height: 300,
            left: '10%',
            top: '20%',
            background:
              'radial-gradient(ellipse, rgba(100, 60, 160, 0.08) 0%, transparent 70%)',
          }}
        />
        {/* Blue nebula */}
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 500,
            height: 350,
            right: '5%',
            top: '40%',
            background:
              'radial-gradient(ellipse, rgba(26, 58, 110, 0.12) 0%, transparent 70%)',
          }}
        />
        {/* Gold nebula glow */}
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 300,
            height: 250,
            left: '50%',
            top: '60%',
            transform: 'translateX(-50%)',
            background:
              'radial-gradient(ellipse, rgba(201, 168, 76, 0.05) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Layer 4: Close stars — fast parallax */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translateY(${scrollY * 0.25}px)`,
        }}
      >
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={`close-${i}`}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 2.5 + 1.5,
              height: Math.random() * 2.5 + 1.5,
              left: `${(i * 3.33 + 1) % 100}%`,
              top: `${(i * 4.1 + 10) % 100}%`,
              opacity: Math.random() * 0.6 + 0.3,
              background: i % 5 === 0 ? '#c9a84c' : '#faf8f3',
              boxShadow:
                i % 5 === 0
                  ? '0 0 6px rgba(201, 168, 76, 0.4)'
                  : '0 0 4px rgba(250, 248, 243, 0.3)',
              animation: `star-twinkle ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Bottom fade to ensure content readability */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{
          background: 'linear-gradient(transparent, #0d1b3e)',
        }}
      />
    </div>
  );
}

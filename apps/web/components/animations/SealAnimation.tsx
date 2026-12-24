'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/** Seal animation step */
type SealStep = 'idle' | 'folding' | 'stamping' | 'particles' | 'done';

/** Props for the SealAnimation component */
interface SealAnimationProps {
  /** Whether the animation should play */
  isPlaying: boolean;
  /** Callback when animation completes */
  onComplete?: () => void;
  /** Additional CSS class */
  className?: string;
}

/** Individual golden particle */
interface Particle {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  size: number;
  life: number;
}

/**
 * Paper sealing/stamping animation for when a user saves a dream.
 * Multi-step sequence: Envelope fold → wax seal stamp → golden particles burst.
 * Uses Framer Motion for coordinated animation steps.
 * @param props - SealAnimation props including isPlaying and onComplete
 */
export default function SealAnimation({
  isPlaying,
  onComplete,
  className = '',
}: SealAnimationProps) {
  const [step, setStep] = useState<SealStep>('idle');
  const [particles, setParticles] = useState<Particle[]>([]);

  const startAnimation = useCallback(() => {
    setStep('folding');
    setTimeout(() => setStep('stamping'), 800);
    setTimeout(() => {
      setStep('particles');
      // Generate burst particles
      const newParticles: Particle[] = Array.from({ length: 24 }, (_, i) => ({
        id: i,
        x: 0,
        y: 0,
        angle: (i / 24) * Math.PI * 2,
        speed: Math.random() * 80 + 40,
        size: Math.random() * 6 + 2,
        life: Math.random() * 0.5 + 0.5,
      }));
      setParticles(newParticles);
    }, 1500);
    setTimeout(() => {
      setStep('done');
      onComplete?.();
    }, 2500);
  }, [onComplete]);

  React.useEffect(() => {
    if (isPlaying && step === 'idle') {
      startAnimation();
    }
    if (!isPlaying) {
      setStep('idle');
      setParticles([]);
    }
  }, [isPlaying, step, startAnimation]);

  if (!isPlaying && step === 'idle') return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${className}`}
      aria-live="polite"
      aria-label="Hayal mühürleniyor"
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <div className="relative">
        {/* Envelope / Paper */}
        <AnimatePresence>
          {(step === 'folding' || step === 'stamping' || step === 'particles' || step === 'done') && (
            <motion.div className="relative">
              {/* Paper body */}
              <motion.div
                className="w-64 h-48 bg-gradient-to-br from-surface-200 to-surface-300 rounded-lg shadow-2xl relative overflow-hidden"
                initial={{ scale: 1, rotateX: 0 }}
                animate={
                  step === 'folding'
                    ? { scale: 0.95 }
                    : { scale: 1 }
                }
                transition={{ duration: 0.5 }}
              >
                {/* Paper lines */}
                <div className="absolute inset-4 space-y-2 opacity-20">
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="h-0.5 bg-primary rounded"
                      initial={{ width: '0%' }}
                      animate={{ width: `${Math.random() * 40 + 50}%` }}
                      transition={{ delay: i * 0.05, duration: 0.3 }}
                    />
                  ))}
                </div>

                {/* Golden border decoration */}
                <div className="absolute inset-0 border-2 border-accent/20 rounded-lg pointer-events-none" />
              </motion.div>

              {/* Envelope flap */}
              <motion.div
                className="absolute -top-1 left-0 w-64 h-24 origin-bottom"
                initial={{ rotateX: 0 }}
                animate={
                  step === 'folding'
                    ? { rotateX: 180 }
                    : { rotateX: 180 }
                }
                transition={{
                  duration: 0.8,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
                style={{ perspective: 600, transformStyle: 'preserve-3d' }}
              >
                <div
                  className="w-full h-full bg-gradient-to-b from-accent/20 to-accent/5 rounded-t-lg"
                  style={{ backfaceVisibility: 'hidden' }}
                />
              </motion.div>

              {/* Wax seal stamp */}
              <AnimatePresence>
                {(step === 'stamping' || step === 'particles' || step === 'done') && (
                  <motion.div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                    initial={{ scale: 3, rotate: -30, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 200,
                      damping: 15,
                      duration: 0.6,
                    }}
                  >
                    <div className="relative">
                      {/* Wax seal */}
                      <svg
                        width="80"
                        height="80"
                        viewBox="0 0 80 80"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <defs>
                          <radialGradient id="waxGradient" cx="0.4" cy="0.35" r="0.6">
                            <stop offset="0%" stopColor="#d4554a" />
                            <stop offset="50%" stopColor="#b5342c" />
                            <stop offset="100%" stopColor="#8b1a15" />
                          </radialGradient>
                          <filter id="waxShadow">
                            <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#000" floodOpacity="0.4" />
                          </filter>
                        </defs>
                        {/* Wax blob shape */}
                        <path
                          d="M40 4 L48 12 L58 8 L56 20 L68 22 L62 32 L72 40 L62 48 L68 58 L56 60 L58 72 L48 68 L40 76 L32 68 L22 72 L24 60 L12 58 L18 48 L8 40 L18 32 L12 22 L24 20 L22 8 L32 12 Z"
                          fill="url(#waxGradient)"
                          filter="url(#waxShadow)"
                        />
                        {/* Crescent stamp emboss */}
                        <path
                          d="M40 20 C52 20 60 30 60 40 C60 52 52 62 40 65 C33 67 26 62 22 55 C30 60 38 58 44 52 C52 44 55 34 50 26 C47 22 43 20 38 19 C39 19 39.5 20 40 20Z"
                          fill="none"
                          stroke="#faf8f3"
                          strokeWidth="1.5"
                          opacity="0.6"
                        />
                        {/* HH text */}
                        <text
                          x="40"
                          y="44"
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="serif"
                          fill="#faf8f3"
                          opacity="0.5"
                        >
                          HH
                        </text>
                      </svg>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Golden particles burst */}
              <AnimatePresence>
                {step === 'particles' &&
                  particles.map((particle) => (
                    <motion.div
                      key={particle.id}
                      className="absolute left-1/2 top-1/2 rounded-full"
                      style={{
                        width: particle.size,
                        height: particle.size,
                        background:
                          particle.id % 3 === 0
                            ? '#c9a84c'
                            : particle.id % 3 === 1
                              ? '#faf8f3'
                              : '#e8d89e',
                      }}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                      animate={{
                        x: Math.cos(particle.angle) * particle.speed,
                        y: Math.sin(particle.angle) * particle.speed,
                        opacity: 0,
                        scale: 0,
                      }}
                      transition={{
                        duration: particle.life,
                        ease: 'easeOut',
                      }}
                    />
                  ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success text */}
        <AnimatePresence>
          {step === 'done' && (
            <motion.p
              className="absolute -bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap text-accent font-playfair text-xl font-semibold"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              ✨ Hayalin Mühürlendi ✨
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

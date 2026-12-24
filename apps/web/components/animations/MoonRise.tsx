'use client';

import React from 'react';
import { motion } from 'framer-motion';

/** Props for the MoonRise component */
interface MoonRiseProps {
  /** Size of the moon in pixels */
  size?: number;
  /** Additional CSS class for positioning */
  className?: string;
}

/**
 * SVG crescent moon with a slow rise animation from below the viewport.
 * Features a golden glow aura (#c9a84c) and subtle pulse effect.
 * Uses Framer Motion spring animation for natural movement.
 * @param props - MoonRise props including size and className
 */
export default function MoonRise({ size = 180, className = '' }: MoonRiseProps) {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 30,
        damping: 15,
        duration: 3,
        delay: 0.5,
      }}
    >
      {/* Outer glow layers */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          width: size * 1.8,
          height: size * 1.8,
          left: -(size * 0.4),
          top: -(size * 0.4),
          background:
            'radial-gradient(circle, rgba(201, 168, 76, 0.15) 0%, rgba(201, 168, 76, 0.05) 40%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.6, 1, 0.6],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          width: size * 1.4,
          height: size * 1.4,
          left: -(size * 0.2),
          top: -(size * 0.2),
          background:
            'radial-gradient(circle, rgba(201, 168, 76, 0.2) 0%, rgba(201, 168, 76, 0.08) 50%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.8, 1, 0.8],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 0.5,
        }}
      />

      {/* Crescent Moon SVG */}
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{
          filter: [
            'drop-shadow(0 0 20px rgba(201, 168, 76, 0.4))',
            'drop-shadow(0 0 35px rgba(201, 168, 76, 0.6))',
            'drop-shadow(0 0 20px rgba(201, 168, 76, 0.4))',
          ],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        role="img"
        aria-label="Hilal ay"
      >
        <defs>
          <linearGradient
            id="moonGradient"
            x1="40"
            y1="20"
            x2="160"
            y2="180"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#e8d89e" />
            <stop offset="30%" stopColor="#c9a84c" />
            <stop offset="70%" stopColor="#b5923a" />
            <stop offset="100%" stopColor="#96762f" />
          </linearGradient>
          <radialGradient
            id="moonShine"
            cx="0.35"
            cy="0.35"
            r="0.65"
          >
            <stop offset="0%" stopColor="#f3eacc" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#c9a84c" stopOpacity="0" />
          </radialGradient>
          <filter id="moonGlow">
            <feGaussianBlur stdDeviation="3" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Crescent shape: full circle minus an overlapping circle */}
        <path
          d="M100 10 C145 10 180 45 180 90 C180 140 145 180 100 190 C75 195 50 180 35 160 C55 175 80 170 100 155 C130 130 140 95 130 65 C120 40 105 25 80 20 C85 13 92 10 100 10Z"
          fill="url(#moonGradient)"
          filter="url(#moonGlow)"
        />
        <path
          d="M100 10 C145 10 180 45 180 90 C180 140 145 180 100 190 C75 195 50 180 35 160 C55 175 80 170 100 155 C130 130 140 95 130 65 C120 40 105 25 80 20 C85 13 92 10 100 10Z"
          fill="url(#moonShine)"
        />

        {/* Small decorative stars around the crescent */}
        <motion.circle
          cx="50" cy="40" r="1.5"
          fill="#faf8f3"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 3, repeat: Infinity, delay: 0 }}
        />
        <motion.circle
          cx="30" cy="80" r="1"
          fill="#faf8f3"
          animate={{ opacity: [0.4, 1, 0.4], scale: [0.8, 1.3, 0.8] }}
          transition={{ duration: 4, repeat: Infinity, delay: 1 }}
        />
        <motion.circle
          cx="55" cy="160" r="1.2"
          fill="#faf8f3"
          animate={{ opacity: [0.3, 0.9, 0.3], scale: [0.9, 1.2, 0.9] }}
          transition={{ duration: 3.5, repeat: Infinity, delay: 0.5 }}
        />
        <motion.circle
          cx="160" cy="50" r="1"
          fill="#faf8f3"
          animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.4, 1] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 1.5 }}
        />
      </motion.svg>
    </motion.div>
  );
}

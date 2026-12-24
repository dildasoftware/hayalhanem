'use client';

import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

/** Card visual variant */
type CardVariant = 'default' | 'elevated' | 'outlined';

/** Props for the Card component */
interface CardProps extends HTMLMotionProps<'div'> {
  /** Card visual style */
  variant?: CardVariant;
  /** Hover glow effect */
  hoverGlow?: boolean;
  /** Additional padding override */
  noPadding?: boolean;
  /** Card content */
  children: React.ReactNode;
}

const variantClasses: Record<CardVariant, string> = {
  default:
    'bg-white/5 backdrop-blur-md border border-white/10 shadow-lg',
  elevated:
    'bg-white/8 backdrop-blur-xl border border-white/15 shadow-xl shadow-black/20',
  outlined:
    'bg-transparent border-2 border-accent/20 hover:border-accent/40',
};

/**
 * Glass-morphism card with optional hover glow effect.
 * Supports three visual variants: default, elevated, and outlined.
 * @param props - Card props including variant, hoverGlow, and noPadding
 */
export default function Card({
  variant = 'default',
  hoverGlow = true,
  noPadding = false,
  children,
  className = '',
  ...rest
}: CardProps) {
  return (
    <motion.div
      whileHover={
        hoverGlow
          ? {
              boxShadow: '0 0 30px rgba(201, 168, 76, 0.15), 0 0 60px rgba(26, 58, 110, 0.1)',
              borderColor: 'rgba(201, 168, 76, 0.25)',
            }
          : undefined
      }
      transition={{ duration: 0.3 }}
      className={`
        rounded-2xl transition-colors duration-300
        ${variantClasses[variant]}
        ${noPadding ? '' : 'p-6'}
        ${className}
      `.trim()}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

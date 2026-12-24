'use client';

import React, { useCallback, useRef, useState } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

/** Button visual variant */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'gold';

/** Button size */
type ButtonSize = 'sm' | 'md' | 'lg';

/** Props for the Button component */
interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Button visual style variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Loading state — shows spinner and disables interaction */
  loading?: boolean;
  /** Renders the button as a full-width block element */
  fullWidth?: boolean;
  /** Button content */
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-700 hover:bg-primary-600 text-surface border border-primary-500/30',
  secondary:
    'bg-white/10 hover:bg-white/15 text-surface border border-white/20',
  ghost:
    'bg-transparent hover:bg-white/5 text-surface/80 hover:text-surface border border-transparent',
  gold: 'bg-gradient-to-r from-accent to-accent-600 hover:from-accent-400 hover:to-accent-500 text-primary font-semibold border border-accent-400/30',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm rounded-lg',
  md: 'px-6 py-3 text-base rounded-xl',
  lg: 'px-8 py-4 text-lg rounded-xl',
};

/**
 * Animated button with ripple effect, multiple visual variants, sizes,
 * and a loading state. Uses Framer Motion for hover/tap animations.
 * @param props - Button props including variant, size, loading, and fullWidth
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  children,
  className = '',
  disabled,
  onClick,
  ...rest
}: ButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [ripples, setRipples] = useState<
    Array<{ x: number; y: number; id: number }>
  >([]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (loading || disabled) return;

      const button = buttonRef.current;
      if (button) {
        const rect = button.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const id = Date.now();
        setRipples((prev) => [...prev, { x, y, id }]);
        setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 600);
      }

      onClick?.(e as never);
    },
    [loading, disabled, onClick]
  );

  return (
    <motion.button
      ref={buttonRef}
      whileHover={!disabled && !loading ? { scale: 1.03 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.97 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={`
        relative overflow-hidden inline-flex items-center justify-center gap-2
        font-crimson font-medium transition-colors duration-200
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `.trim()}
      disabled={disabled || loading}
      onClick={handleClick}
      aria-busy={loading}
      {...rest}
    >
      {/* Ripple effects */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/20 animate-ping pointer-events-none"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
          }}
        />
      ))}

      {/* Loading spinner */}
      {loading && (
        <svg
          className="animate-spin h-5 w-5 shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}

      <span className={loading ? 'opacity-70' : ''}>{children}</span>
    </motion.button>
  );
}

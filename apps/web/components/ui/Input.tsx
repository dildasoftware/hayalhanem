'use client';

import React, { useId, useState } from 'react';

/** Props for the Input component */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Label text displayed as floating label */
  label: string;
  /** Error message to display below the input */
  error?: string;
  /** Hint text displayed below the input */
  hint?: string;
  /** Whether to show decorative Islamic accent line */
  accent?: boolean;
}

/**
 * Styled text input with floating label animation, validation states,
 * and optional Islamic decorative accent underline.
 * @param props - Input props including label, error, hint, and accent
 */
export default function Input({
  label,
  error,
  hint,
  accent = true,
  className = '',
  id,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [focused, setFocused] = useState(false);
  const hasValue = rest.value !== undefined && rest.value !== '';

  return (
    <div className={`relative ${className}`}>
      {/* Input field */}
      <input
        id={inputId}
        className={`
          peer w-full bg-white/5 border rounded-xl
          px-4 pt-6 pb-2 text-surface font-crimson text-base
          placeholder-transparent
          transition-all duration-300
          focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50
          ${
            error
              ? 'border-red-400/60 focus:ring-red-400/50 focus:border-red-400/50'
              : 'border-white/15 hover:border-white/25'
          }
        `.trim()}
        placeholder={label}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        aria-invalid={!!error}
        aria-describedby={
          error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
        }
        {...rest}
      />

      {/* Floating label */}
      <label
        htmlFor={inputId}
        className={`
          absolute left-4 transition-all duration-300 pointer-events-none
          font-crimson
          ${
            focused || hasValue
              ? 'top-2 text-xs text-accent'
              : 'top-4 text-base text-surface/50'
          }
        `.trim()}
      >
        {label}
      </label>

      {/* Islamic accent underline */}
      {accent && (
        <div
          className={`
            absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5
            bg-gradient-to-r from-transparent via-accent to-transparent
            transition-all duration-500
            ${focused ? 'w-full opacity-100' : 'w-0 opacity-0'}
          `.trim()}
        />
      )}

      {/* Error message */}
      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-1.5 text-sm text-red-400 font-crimson"
          role="alert"
        >
          {error}
        </p>
      )}

      {/* Hint text */}
      {hint && !error && (
        <p
          id={`${inputId}-hint`}
          className="mt-1.5 text-sm text-surface/40 font-crimson"
        >
          {hint}
        </p>
      )}
    </div>
  );
}

/** Props for the Textarea component */
interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Label text displayed as floating label */
  label: string;
  /** Error message to display below the textarea */
  error?: string;
  /** Hint text displayed below the textarea */
  hint?: string;
}

/**
 * Styled textarea with floating label animation and validation.
 * @param props - Textarea props including label, error, and hint
 */
export function Textarea({
  label,
  error,
  hint,
  className = '',
  id,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [focused, setFocused] = useState(false);
  const hasValue = rest.value !== undefined && rest.value !== '';

  return (
    <div className={`relative ${className}`}>
      <textarea
        id={inputId}
        className={`
          peer w-full bg-white/5 border rounded-xl
          px-4 pt-6 pb-3 text-surface font-crimson text-base
          placeholder-transparent min-h-[120px] resize-y
          transition-all duration-300 scrollbar-thin
          focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50
          ${
            error
              ? 'border-red-400/60 focus:ring-red-400/50 focus:border-red-400/50'
              : 'border-white/15 hover:border-white/25'
          }
        `.trim()}
        placeholder={label}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        aria-invalid={!!error}
        aria-describedby={
          error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
        }
        {...rest}
      />

      <label
        htmlFor={inputId}
        className={`
          absolute left-4 transition-all duration-300 pointer-events-none
          font-crimson
          ${
            focused || hasValue
              ? 'top-2 text-xs text-accent'
              : 'top-4 text-base text-surface/50'
          }
        `.trim()}
      >
        {label}
      </label>

      <div
        className={`
          absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5
          bg-gradient-to-r from-transparent via-accent to-transparent
          transition-all duration-500
          ${focused ? 'w-full opacity-100' : 'w-0 opacity-0'}
        `.trim()}
      />

      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-1.5 text-sm text-red-400 font-crimson"
          role="alert"
        >
          {error}
        </p>
      )}

      {hint && !error && (
        <p
          id={`${inputId}-hint`}
          className="mt-1.5 text-sm text-surface/40 font-crimson"
        >
          {hint}
        </p>
      )}
    </div>
  );
}

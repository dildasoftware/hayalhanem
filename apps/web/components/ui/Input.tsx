import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';

const field =
  'w-full rounded-md border-2 border-murekkep/25 bg-kagit px-4 py-3 text-xl text-murekkep transition-colors placeholder:text-murekkep/50 hover:border-murekkep/45 focus:border-murekkep focus:outline-none focus-visible:outline-none';

interface Extra {
  label: string;
  hint?: string;
}

export default function Input({
  label,
  hint,
  id,
  className = '',
  ...rest
}: Extra & InputHTMLAttributes<HTMLInputElement>) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block font-bold">
        {label}
      </label>
      <input
        id={inputId}
        className={field}
        aria-describedby={hint ? `${inputId}-hint` : undefined}
        {...rest}
      />
      {hint && (
        <p id={`${inputId}-hint`} className="mt-1.5 text-murekkep/80">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Mektup kâğıdı gibi çizgili yazı alanı. */
export function Textarea({
  label,
  hint,
  id,
  className = '',
  rows = 4,
  ...rest
}: Extra & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block font-bold">
        {label}
      </label>
      <textarea
        id={inputId}
        rows={rows}
        className={`${field} satirli resize-y !py-0`}
        aria-describedby={hint ? `${inputId}-hint` : undefined}
        {...rest}
      />
      {hint && (
        <p id={`${inputId}-hint`} className="mt-1.5 text-murekkep/80">
          {hint}
        </p>
      )}
    </div>
  );
}

import type { ButtonHTMLAttributes, ReactNode } from 'react';

const variants = {
  /** Sayfanın tek ana eylemi */
  primary: 'bg-lal text-white enabled:hover:bg-lal-koyu',
  secondary: 'bg-murekkep text-white enabled:hover:bg-lapis',
  ghost: 'text-murekkep enabled:hover:bg-murekkep/10',
};
const sizes = { sm: 'px-4 py-2 text-lg', md: 'px-6 py-3 text-xl' };

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  type = 'button',
  className = '',
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex items-center justify-center gap-3 rounded-md font-bold transition-colors disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </button>
  );
}

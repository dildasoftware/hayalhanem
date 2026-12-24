import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0d1b3e',
          50: '#e8ecf4',
          100: '#c5cfe3',
          200: '#9eaed0',
          300: '#778dbd',
          400: '#5a74af',
          500: '#3d5ba1',
          600: '#2d4a89',
          700: '#1e3a6e',
          800: '#142b55',
          900: '#0d1b3e',
          950: '#070e20',
        },
        accent: {
          DEFAULT: '#c9a84c',
          50: '#faf6eb',
          100: '#f3eacc',
          200: '#e8d89e',
          300: '#dcc470',
          400: '#d4b55c',
          500: '#c9a84c',
          600: '#b5923a',
          700: '#96762f',
          800: '#7a5f28',
          900: '#654e24',
          950: '#382a11',
        },
        surface: {
          DEFAULT: '#faf8f3',
          50: '#fefefe',
          100: '#fdfcf9',
          200: '#faf8f3',
          300: '#f2ede1',
          400: '#e5dcc8',
          500: '#d4c8a8',
        },
        glow: {
          DEFAULT: '#1a3a6e',
          light: '#2a5a9e',
          dark: '#0f2548',
        },
        night: {
          50: '#1a2744',
          100: '#15203a',
          200: '#111a31',
          300: '#0d1528',
          400: '#0a1020',
          500: '#070c18',
          600: '#050810',
          700: '#030508',
          800: '#020304',
          900: '#010102',
        },
      },
      fontFamily: {
        playfair: ['Playfair Display', 'serif'],
        crimson: ['Crimson Pro', 'serif'],
        amiri: ['Amiri', 'serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '100': '25rem',
        '120': '30rem',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'star-twinkle': 'star-twinkle 4s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.8s ease-out forwards',
        'seal-stamp': 'seal-stamp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
        'bounce-gentle': 'bounce-gentle 2s ease-in-out infinite',
      },
      keyframes: {
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': {
            boxShadow: '0 0 20px rgba(201, 168, 76, 0.3)',
            filter: 'brightness(1)',
          },
          '50%': {
            boxShadow: '0 0 40px rgba(201, 168, 76, 0.6)',
            filter: 'brightness(1.1)',
          },
        },
        'star-twinkle': {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'seal-stamp': {
          '0%': { transform: 'scale(3) rotate(-30deg)', opacity: '0' },
          '60%': { transform: 'scale(0.9) rotate(3deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'bounce-gentle': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'shimmer-gradient': 'linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.1) 50%, transparent 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};

export default config;

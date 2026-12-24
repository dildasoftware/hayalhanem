import type { Config } from 'tailwindcss';

/**
 * HayalHanem renkleri: Osmanlı minyatürünün düz, örtücü boyaları.
 * Gece sahnelerinde zemin `gece`, gündüz sayfalarında zemin `ay`.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /** Metin ve çizgi */
        murekkep: '#14215C',
        /** Gece göğünün en koyu yeri */
        gece: '#0D1546',
        /** Lapis: göğün ufka yakın tonu, uzak tepeler */
        lapis: '#2B49B0',
        /** Sayfa zemini: ay ışığı */
        ay: '#E6EDF8',
        /** Yazı yazılan yüzey */
        kagit: '#FBFCFF',
        /** Mühür mumu; yalnızca ana eylem ve mühür */
        lal: { DEFAULT: '#C21F3A', koyu: '#9C142C' },
        /** Çini: bağlantı ve tamamlanan */
        cini: { DEFAULT: '#0B6E70', acik: '#7FD6CF' },
        /** Pencere ışığı ve yıldızlar */
        safran: { DEFAULT: '#F6B93B', acik: '#FFE2A0' },
        /** Seher */
        gul: '#F2B1A6',
      },
      fontFamily: {
        display: ['Rakkas', 'Georgia', 'serif'],
        sans: ['"Alegreya Sans"', 'system-ui', 'sans-serif'],
        arapca: ['Amiri', 'serif'],
      },
      fontSize: {
        dev: ['clamp(2.75rem, 7.2vw, 6.25rem)', { lineHeight: '0.98' }],
        baslik: ['clamp(2.25rem, 4.6vw, 3.75rem)', { lineHeight: '1.05' }],
        ara: ['clamp(1.6rem, 2.6vw, 2.1rem)', { lineHeight: '1.15' }],
      },
      keyframes: {
        kirpis: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.35' } },
        pencere: { '0%,100%': { opacity: '1' }, '45%': { opacity: '.86' }, '55%': { opacity: '.95' } },
      },
      animation: {
        kirpis: 'kirpis 5s ease-in-out infinite',
        pencere: 'pencere 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;

import { InspirationItem } from '../animations/InspirationSlider';
import CalligraphyAccent from './CalligraphyAccent';

interface AyetCardProps {
  inspiration: InspirationItem;
  className?: string;
}

/**
 * Beautiful display card for Ayet/Hadith quotes with glassmorphism
 */
export default function AyetCard({ inspiration, className = '' }: AyetCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-primary/40 backdrop-blur-md border border-white/10 p-8 shadow-2xl ${className}`}
    >
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-accent/30 rounded-tl-xl opacity-50 m-4" />
      <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-accent/30 rounded-tr-xl opacity-50 m-4" />
      <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-accent/30 rounded-bl-xl opacity-50 m-4" />
      <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-accent/30 rounded-br-xl opacity-50 m-4" />

      {/* Background decoration */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
        <CalligraphyAccent
          variant="bismillah"
          className="text-6xl md:text-7xl whitespace-nowrap text-accent"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center gap-6">
        {/* Arabic Text */}
        {inspiration.arabic_text && (
          <div className="w-full">
            <p
              dir="rtl"
              lang="ar"
              className="text-3xl md:text-4xl font-amiri text-accent leading-loose drop-shadow-md"
            >
              {inspiration.arabic_text}
            </p>
            <div className="flex justify-center mt-6">
              <CalligraphyAccent variant="divider" className="w-32 text-accent/50" />
            </div>
          </div>
        )}

        {/* Turkish Text */}
        <p className="text-lg md:text-xl font-crimson text-surface leading-relaxed max-w-2xl mx-auto">
          "{inspiration.text}"
        </p>

        {/* Source */}
        <div className="mt-4 pt-4 border-t border-white/10 w-full max-w-xs mx-auto">
          <span className="inline-block px-4 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium tracking-wider uppercase">
            {inspiration.source}
          </span>
        </div>
      </div>
    </div>
  );
}

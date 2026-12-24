'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface InspirationItem {
  id: string;
  text: string;
  arabic_text?: string;
  source: string;
}

interface InspirationSliderProps {
  items: InspirationItem[];
  interval?: number;
}

/**
 * Auto-playing slider for ayet/hadis quotes with fade-in/out transitions
 */
export default function InspirationSlider({ items, interval = 5000 }: InspirationSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, interval);

    return () => clearInterval(timer);
  }, [items.length, interval]);

  if (!items || items.length === 0) return null;

  return (
    <div className="relative w-full max-w-3xl mx-auto min-h-[200px] flex items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="w-full text-center px-4"
        >
          <div className="flex flex-col items-center gap-4">
            {/* Arabic Text (if exists) */}
            {items[currentIndex].arabic_text && (
              <p 
                dir="rtl" 
                className="text-2xl md:text-3xl font-amiri text-accent leading-loose"
              >
                {items[currentIndex].arabic_text}
              </p>
            )}
            
            {/* Turkish Text */}
            <p className="text-lg md:text-xl font-crimson text-surface/90 italic leading-relaxed">
              "{items[currentIndex].text}"
            </p>
            
            {/* Source */}
            <span className="text-sm font-medium text-accent/80 tracking-wide uppercase mt-2">
              — {items[currentIndex].source} —
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
      
      {/* Indicators */}
      {items.length > 1 && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex ? 'bg-accent w-6' : 'bg-white/20 hover:bg-white/40'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

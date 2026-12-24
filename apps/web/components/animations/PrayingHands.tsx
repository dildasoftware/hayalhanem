'use client';

import { motion } from 'framer-motion';

/**
 * Animated SVG praying hands for success/celebration states
 */
export default function PrayingHands({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Outer glow */}
      <motion.div
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5]
        }}
        transition={{ 
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut" 
        }}
        className="absolute inset-0 bg-accent/20 rounded-full blur-2xl"
      />
      
      {/* Hands floating animation */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ 
          duration: 4, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        className="relative z-10"
      >
        <svg 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="1" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          className="w-full h-full text-accent drop-shadow-[0_0_8px_rgba(201,168,76,0.6)]"
        >
          <path d="M12 21.5c-2.5 0-5.5-2.5-5.5-6.5S9 5 12 5s5.5 6 5.5 10-3 6.5-5.5 6.5z"/>
          <path d="M12 5v16.5"/>
          <path d="M8 11.5c1.5-1 4-1 4-1"/>
          <path d="M16 11.5c-1.5-1-4-1-4-1"/>
          <path d="M6 15c1.5 0 6 2 6 2"/>
          <path d="M18 15c-1.5 0-6 2-6 2"/>
          {/* Sparkles */}
          <motion.path 
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0 }}
            d="M12 1v2M12 1M11 2h2" strokeWidth="1.5" className="text-white"
          />
          <motion.path 
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.7 }}
            d="M5 4l1 1M5 5l1-1" strokeWidth="1.5" className="text-white"
          />
          <motion.path 
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1.4 }}
            d="M19 4l-1 1M19 5l-1-1" strokeWidth="1.5" className="text-white"
          />
        </svg>
      </motion.div>
    </div>
  );
}

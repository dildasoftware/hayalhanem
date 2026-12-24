'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { NAV_LINKS } from '../../lib/constants';
import MobileNav from './MobileNav';

/**
 * Sticky header with glassmorphism and scroll effects
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const { user, loading, signOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-primary/80 backdrop-blur-md border-b border-white/10 py-3 shadow-lg'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl font-playfair font-bold text-surface tracking-wide group-hover:text-accent transition-colors">
            HayalHanem
          </span>
          <svg
            className="w-5 h-5 text-accent animate-pulse-glow"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12.1,22c-5.1,0-9.2-4.1-9.2-9.2c0-4.1,2.7-7.7,6.6-8.9c0.2-0.1,0.5,0,0.6,0.3c0.1,0.2,0,0.5-0.2,0.6 c-3.3,1.3-5.5,4.6-5.5,8.1c0,4.6,3.7,8.3,8.3,8.3c3.5,0,6.7-2.1,8.1-5.4c0.1-0.2,0.4-0.3,0.6-0.2c0.2,0.1,0.3,0.4,0.2,0.6 C20.3,19.6,16.5,22,12.1,22z" />
            <path d="M16.5,10.1c-0.3,0-0.5-0.2-0.5-0.5V7.4h-2.2c-0.3,0-0.5-0.2-0.5-0.5s0.2-0.5,0.5-0.5h2.2V4.2c0-0.3,0.2-0.5,0.5-0.5 s0.5,0.2,0.5,0.5v2.2h2.2c0.3,0,0.5,0.2,0.5,0.5s-0.2,0.5-0.5,0.5h-2.2v2.2C17,9.8,16.8,10.1,16.5,10.1z" />
          </svg>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Ana menü" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-surface/80 hover:text-accent font-medium transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Oturum durumu belli olana kadar yer tutar, düğmeler zıplamaz */}
        <div
          className={`hidden md:flex items-center gap-5 ${loading ? 'invisible' : ''}`}
        >
          {user ? (
            <>
              <Link
                href="/ayarlar"
                className="text-surface/80 hover:text-accent font-medium"
              >
                Ayarlar
              </Link>
              <button
                onClick={signOut}
                className="text-surface/80 hover:text-accent font-medium"
              >
                Çıkış
              </button>
            </>
          ) : (
            <>
              <Link href="/giris" className="text-surface hover:text-accent font-medium">
                Giriş
              </Link>
              <Link
                href="/kayit"
                className="px-5 py-2 bg-accent text-primary font-semibold rounded-full hover:bg-accent-400 transition-colors"
              >
                Kayıt ol
              </Link>
            </>
          )}
        </div>

        {/* Mobile Nav */}
        <MobileNav isLoggedIn={!!user} onSignOut={signOut} />
      </div>
    </motion.header>
  );
}

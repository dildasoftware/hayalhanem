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
            className="w-5 h-5 text-accent"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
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

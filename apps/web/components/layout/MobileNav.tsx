'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { NAV_LINKS } from '../../lib/constants';

/**
 * Mobile navigation drawer with Framer Motion slide-in
 */
export default function MobileNav({
  isLoggedIn,
  onSignOut,
}: {
  isLoggedIn: boolean;
  onSignOut: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);

  const menuVariants = {
    closed: {
      x: '100%',
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 40,
      },
    },
    open: {
      x: 0,
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 40,
      },
    },
  };

  const overlayVariants = {
    closed: { opacity: 0 },
    open: { opacity: 1 },
  };

  const linkVariants = {
    closed: { opacity: 0, y: 20 },
    open: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.1 + i * 0.1,
      },
    }),
  };

  const navLinks = [
    { href: '/', label: 'Ana sayfa' },
    ...NAV_LINKS,
    ...(isLoggedIn ? [{ href: '/ayarlar', label: 'Ayarlar' }] : []),
  ];

  return (
    <div className="md:hidden">
      {/* Hamburger Button */}
      <button
        onClick={toggleMenu}
        className="relative z-50 p-2 text-surface focus:outline-none"
        aria-label={isOpen ? 'Menüyü kapat' : 'Menüyü aç'}
        aria-expanded={isOpen}
      >
        <div className="flex flex-col items-center justify-center w-6 h-6 gap-1.5">
          <motion.span
            animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 8 : 0 }}
            className="w-full h-0.5 bg-current transition-transform"
          />
          <motion.span
            animate={{ opacity: isOpen ? 0 : 1 }}
            className="w-full h-0.5 bg-current transition-opacity"
          />
          <motion.span
            animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? -8 : 0 }}
            className="w-full h-0.5 bg-current transition-transform"
          />
        </div>
      </button>

      {/* Backdrop & Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              variants={overlayVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={toggleMenu}
            />

            {/* Drawer */}
            <motion.div
              variants={menuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="fixed inset-y-0 right-0 z-40 w-64 bg-primary border-l border-white/10 shadow-xl flex flex-col pt-24 px-6"
            >
              <nav className="flex flex-col gap-6">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    custom={i}
                    variants={linkVariants}
                    initial="closed"
                    animate="open"
                    exit="closed"
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className="text-xl font-playfair text-surface hover:text-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <motion.div
                custom={navLinks.length}
                variants={linkVariants}
                initial="closed"
                animate="open"
                exit="closed"
                className="mt-12 flex flex-col gap-4"
              >
                {isLoggedIn ? (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onSignOut();
                    }}
                    className="w-full py-2 text-left text-surface/80 hover:text-surface"
                  >
                    Çıkış
                  </button>
                ) : (
                  <>
                    <Link
                      href="/giris"
                      onClick={() => setIsOpen(false)}
                      className="w-full text-center py-2 text-surface/80 hover:text-surface transition-colors"
                    >
                      Giriş Yap
                    </Link>
                    <Link
                      href="/kayit"
                      onClick={() => setIsOpen(false)}
                      className="w-full text-center py-2 bg-accent text-primary rounded-full font-medium hover:bg-accent/90 transition-colors"
                    >
                      Kayıt Ol
                    </Link>
                  </>
                )}
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

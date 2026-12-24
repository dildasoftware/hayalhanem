'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { DREAM_CATEGORY_LABELS, DreamCategory, PLAN_LIMITS } from '@hayalhanem/shared';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SealAnimation from '../animations/SealAnimation';
import { createDream, getCurrentUser } from '../../lib/api';
import { errorMessage } from '../../hooks/useLoad';

/**
 * Çok adımlı hayal oluşturma formu.
 */
export default function DreamForm() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<DreamCategory>('diger');
  const [intervals, setIntervals] = useState<number[]>([1]);
  const [allowed, setAllowed] = useState<number[]>(PLAN_LIMITS.free.reminderIntervals);

  useEffect(() => {
    getCurrentUser()
      .then(({ data }) => {
        if (data) setAllowed(PLAN_LIMITS[data.plan].reminderIntervals);
      })
      // Plan okunamazsa ücretsiz aralıklar gösterilir; kaydederken API yine denetler
      .catch(() => undefined);
  }, []);

  const intervalOptions = [
    { value: 1, label: '1 Ay Sonra' },
    { value: 3, label: '3 Ay Sonra' },
    { value: 6, label: '6 Ay Sonra' },
    { value: 12, label: '1 Yıl Sonra' },
  ];

  const toggleInterval = (value: number) => {
    setIntervals((prev) =>
      prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value],
    );
  };

  const handleSeal = async () => {
    if (!title || !content || intervals.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      await createDream({
        title,
        content,
        category,
        remind_intervals: intervals,
        is_private: true,
      });

      setSealed(true);
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh();
      }, 3500);
    } catch (err: unknown) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  if (sealed) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary">
        <SealAnimation isPlaying={true} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full">
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-crimson text-base"
        >
          ⚠️ {error}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-playfair text-accent mb-8">
              Neyin Hayalini Kuruyorsun?
            </h2>

            <Input
              label="Hayalinin Başlığı"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              placeholder="Örn: Kendi işimi kurmak, Kabe'ye gitmek..."
              className="text-lg"
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-surface/70">Kategori</label>
              <div className="flex flex-wrap gap-2">
                {(Object.entries(DREAM_CATEGORY_LABELS) as [DreamCategory, string][]).map(
                  ([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={category === key}
                      onClick={() => setCategory(key)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        category === key
                          ? 'bg-accent text-primary'
                          : 'bg-white/5 text-surface/70 hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
            </div>

            <Button
              variant="gold"
              onClick={() => setStep(2)}
              disabled={!title.trim()}
              className="w-full mt-8"
            >
              Devam Et
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-playfair text-accent mb-8">
              Gelecekteki Sana Ne Söylemek İstersin?
            </h2>

            <div className="space-y-2">
              <textarea
                aria-label="Gelecekteki sana mesajın"
                maxLength={5000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Bu hayali neden istiyorsun? Gerçekleştiğinde nasıl hissedeceksin? Gelecekteki sana umut dolu sözler yaz..."
                className="w-full h-64 p-4 rounded-xl bg-white/5 border border-white/10 text-surface placeholder:text-surface/30 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50 resize-none font-crimson text-lg"
              />
              <p className="text-right text-xs text-surface/40">
                {content.length} / 5000 · en az 10 karakter
              </p>
            </div>

            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => setStep(1)} className="w-1/3">
                Geri
              </Button>
              <Button
                variant="gold"
                onClick={() => setStep(3)}
                disabled={!content || content.trim().length < 10}
                className="w-2/3"
              >
                Son Adım
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-playfair text-accent mb-8">
              Zaman Kapsülünü Ayarla
            </h2>
            <p className="text-surface/70 font-crimson text-lg mb-6">
              Sistemin sana bu hayalini ne zaman hatırlatmasını istersin?
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {intervalOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={intervals.includes(opt.value)}
                  disabled={!allowed.includes(opt.value)}
                  onClick={() => toggleInterval(opt.value)}
                  className={`p-4 rounded-xl border flex items-center justify-between transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                    intervals.includes(opt.value)
                      ? 'bg-accent/10 border-accent text-accent'
                      : 'bg-white/5 border-white/10 text-surface/70 hover:bg-white/10'
                  }`}
                >
                  <span className="font-medium">{opt.label}</span>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      intervals.includes(opt.value)
                        ? 'border-accent bg-accent'
                        : 'border-surface/30'
                    }`}
                  >
                    {intervals.includes(opt.value) && (
                      <svg
                        viewBox="0 0 14 14"
                        fill="none"
                        className="w-3 h-3 text-primary"
                      >
                        <path
                          d="M3 7.5L5.5 10L11 4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
            {allowed.length < intervalOptions.length && (
              <p className="text-surface/70 -mt-4">
                Ücretsiz planda 1 ay sonrası için hatırlatma kurabilirsin.{' '}
                <Link
                  href="/abonelik"
                  className="text-accent underline underline-offset-4"
                >
                  Diğer aralıklar için planlar
                </Link>
              </p>
            )}

            <div className="flex gap-4">
              <Button
                variant="ghost"
                onClick={() => setStep(2)}
                className="w-1/3"
                disabled={loading}
              >
                Geri
              </Button>
              <Button
                variant="gold"
                onClick={handleSeal}
                disabled={intervals.length === 0 || loading}
                loading={loading}
                className="w-2/3"
              >
                Mühürle
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

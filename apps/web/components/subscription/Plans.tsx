'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PLAN_LIMITS, PLAN_PRICING, type BillingCycle } from '@hayalhanem/shared';
import { useAuth } from '../../hooks/useAuth';
import { errorMessage } from '../../hooks/useLoad';
import { createCheckout } from '../../lib/api';
import { isDemoMode } from '../../lib/supabase';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';

type PaidPlan = 'flower' | 'oak';

const PAYMENTS_ENABLED =
  process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === 'true' && !isDemoMode;

const FEATURES: Record<PaidPlan, { text: string; ready: boolean }[]> = {
  flower: [
    { text: 'Sınırsız hayal ve niyet', ready: true },
    { text: '1, 3, 6 ve 12 ay sonrası için hatırlatma', ready: true },
    { text: 'Haftalık Cuma özeti', ready: false },
    { text: 'Paylaşım kartı', ready: false },
  ],
  oak: [
    { text: 'Çiçek planındaki her şey', ready: true },
    { text: 'Yapay zekâ ile hayal analizi', ready: false },
    { text: '3 kişilik aile paylaşımı', ready: false },
  ],
};

const RESULTS: Record<string, { tone: 'success' | 'error' | 'info'; text: string }> = {
  basarili: { tone: 'success', text: 'Ödemen alındı, planın açıldı. Hayırlı olsun!' },
  basarisiz: { tone: 'error', text: 'Ödeme tamamlanmadı, kartından çekim yapılmadı.' },
  bekliyor: {
    tone: 'info',
    text: 'Ödemen kontrol ediliyor. Birkaç dakika içinde planına yansır.',
  },
  hata: {
    tone: 'error',
    text: 'Ödeme sonucu okunamadı. Tekrar denemeden önce planını kontrol et.',
  },
};

const price = (value: number) =>
  value.toLocaleString('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  });

/** iyzico formu <script> ile gelir; innerHTML script çalıştırmadığı için yeniden eklenir. */
function CheckoutForm({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = ref.current!;
    container.innerHTML = html;
    container.querySelectorAll('script').forEach((old) => {
      const script = document.createElement('script');
      if (old.src) script.src = old.src;
      script.text = old.text;
      old.replaceWith(script);
    });
  }, [html]);
  return (
    <>
      <div id="iyzipay-checkout-form" className="responsive" />
      <div ref={ref} />
    </>
  );
}

export default function Plans({ paymentResult }: { paymentResult?: string }) {
  const { user } = useAuth();
  const [cycle, setCycle] = useState<BillingCycle>('yearly');
  const [loading, setLoading] = useState<PaidPlan | null>(null);
  const [checkoutHtml, setCheckoutHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const result = paymentResult ? RESULTS[paymentResult] : undefined;

  const subscribe = async (plan: PaidPlan) => {
    setLoading(plan);
    setError(null);
    try {
      const { data } = await createCheckout(plan, cycle);
      setCheckoutHtml(data!.checkoutFormContent);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 space-y-10">
      <header className="max-w-2xl">
        <h1 className="mb-3 text-4xl font-bold">Planlar</h1>
        <p className="text-xl text-surface/75">
          Ücretsiz başla. {!PAYMENTS_ENABLED && 'Ücretli planlar henüz satışta değil.'}
        </p>
      </header>

      {result && <Notice tone={result.tone}>{result.text}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}

      <div
        role="group"
        aria-label="Ödeme dönemi"
        className="inline-flex rounded-full bg-white/5 p-1"
      >
        {(['monthly', 'yearly'] as const).map((c) => (
          <button
            key={c}
            aria-pressed={cycle === c}
            onClick={() => setCycle(c)}
            className={`rounded-full px-5 py-2 ${cycle === c ? 'bg-accent font-semibold text-primary' : 'text-surface/80'}`}
          >
            {c === 'monthly' ? 'Aylık' : 'Yıllık'}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-8">
          <h2 className="text-2xl font-semibold">Tohum</h2>
          <p className="my-4 text-4xl font-playfair font-bold">Ücretsiz</p>
          <ul className="mb-8 space-y-3 text-lg text-surface/85">
            <li>{PLAN_LIMITS.free.maxDreams} mühürlü hayal</li>
            <li>{PLAN_LIMITS.free.maxIntentions} tekrarlayan niyet</li>
            <li>1 ay sonrası için hatırlatma</li>
            <li>Sınırsız günlük yazısı</li>
            <li>Günün ilhamı ve hicri takvim</li>
          </ul>
          <Link
            href={user ? '/hayal-yaz' : '/kayit'}
            className="mt-auto rounded-xl bg-accent px-6 py-3 text-center font-semibold text-primary hover:bg-accent-400"
          >
            {user ? 'Hayal yaz' : 'Ücretsiz başla'}
          </Link>
        </section>

        {(['flower', 'oak'] as const).map((plan) => {
          const { nameTr, monthly, yearly } = PLAN_PRICING[plan];
          return (
            <section
              key={plan}
              className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-8"
            >
              <h2 className="text-2xl font-semibold">{nameTr}</h2>
              <p className="my-4 text-4xl font-playfair font-bold text-accent">
                {price(cycle === 'yearly' ? yearly : monthly)}
                <span className="font-crimson text-lg font-normal text-surface/70">
                  {cycle === 'yearly' ? ' / yıl' : ' / ay'}
                </span>
              </p>
              <ul className="mb-8 space-y-3 text-lg text-surface/85">
                {FEATURES[plan].map((f) => (
                  <li key={f.text} className={f.ready ? '' : 'text-surface/60'}>
                    {f.text}
                    {!f.ready && ' (yakında)'}
                  </li>
                ))}
              </ul>
              {!PAYMENTS_ENABLED ? (
                <p className="mt-auto py-3 text-surface/60">Yakında</p>
              ) : user ? (
                <Button
                  variant="secondary"
                  className="mt-auto"
                  loading={loading === plan}
                  disabled={loading !== null}
                  onClick={() => subscribe(plan)}
                >
                  {nameTr} planını seç
                </Button>
              ) : (
                <Link
                  href="/giris?devam=/abonelik"
                  className="mt-auto py-3 text-accent underline"
                >
                  Seçmek için giriş yap
                </Link>
              )}
            </section>
          );
        })}
      </div>
      {PAYMENTS_ENABLED && (
        <p className="text-surface/70">
          Ödeme tek çekimdir, kendiliğinden yenilenmez. Dönem bitmeden e-postayla haber
          veririz.
        </p>
      )}

      <Modal
        isOpen={!!checkoutHtml}
        onClose={() => setCheckoutHtml(null)}
        title="Güvenli ödeme"
      >
        {checkoutHtml && <CheckoutForm html={checkoutHtml} />}
      </Modal>
    </div>
  );
}

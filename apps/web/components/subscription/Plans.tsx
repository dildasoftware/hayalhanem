'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  MAX_HOUSEHOLD,
  PLAN_LIMITS,
  PLAN_PRICING,
  type BillingCycle,
} from '@hayalhanem/shared';
import { useAuth } from '../../hooks/useAuth';
import { errorMessage } from '../../hooks/useLoad';
import { createCheckout } from '../../lib/api';
import { SALES_OPEN } from '../../lib/sales';
import Button from '../ui/Button';
import PlanPlant from './PlanPlant';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';

type PaidPlan = 'flower' | 'oak';

const FEATURES: Record<PaidPlan, { text: string; ready: boolean }[]> = {
  flower: [
    { text: 'Sınırsız hayal ve niyet', ready: true },
    { text: '1 haftadan 1 yıla kadar bütün süreler', ready: true },
    { text: 'Haftalık Cuma özeti', ready: false },
    { text: 'Paylaşım kartı', ready: false },
  ],
  oak: [
    { text: 'Çiçek planındaki her şey', ready: true },
    { text: 'Yapay zekâ ile hayal analizi', ready: false },
    { text: 'Planını ailenden 3 kişiyle paylaşma', ready: false },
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

  if (!SALES_OPEN)
    return (
      <div className="sayfa pb-24 pt-32">
        <h1 className="mb-3 text-baslik">Şu an her şey ücretsiz</h1>
        <p className="mb-10 max-w-2xl text-xl text-murekkep/80">
          Ücretli planlar satışta değil, bu yüzden kimseye sınır koymuyoruz. İleride satış
          başlarsa bugüne kadar mühürlediklerin olduğu gibi durur.
        </p>
        <section className="max-w-2xl bg-kagit p-8 md:p-10">
          <PlanPlant plan="free" />
          <ul className="mb-8 mt-6 space-y-3 text-lg text-murekkep/85">
            <li>Sınırsız hayal, niyet ve günlük yazısı</li>
            <li>1 hafta, 1, 3, 6 ay ya da 1 yıl sonra dönen mektuplar</li>
            <li>Sevdiklerine mühürlü mektup</li>
            <li>{MAX_HOUSEHOLD} kişiye kadar hane halkı</li>
            <li>Ramazan defteri, günün ilhamı ve hicri takvim</li>
          </ul>
          <Link
            href={user ? '/hayal-yaz' : '/kayit'}
            className="inline-block rounded-md bg-lal px-6 py-3 text-xl font-bold text-white hover:bg-lal-koyu"
          >
            {user ? 'Hayal yaz' : 'Ücretsiz başla'}
          </Link>
        </section>
      </div>
    );

  return (
    <div className="sayfa space-y-12 pb-24 pt-32">
      <header className="max-w-2xl">
        <h1 className="mb-3 text-baslik">Planlar</h1>
        <p className="text-xl text-murekkep/80">Ücretsiz başla, istersen sonra geç.</p>
      </header>

      {result && <Notice tone={result.tone}>{result.text}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}

      <div role="group" aria-label="Ödeme dönemi" className="flex gap-6 text-xl">
        {(['monthly', 'yearly'] as const).map((c) => (
          <button
            key={c}
            aria-pressed={cycle === c}
            onClick={() => setCycle(c)}
            className="border-b-4 border-transparent pb-1 aria-pressed:border-lal aria-pressed:font-bold"
          >
            {c === 'monthly' ? 'Aylık' : 'Yıllık'}
          </button>
        ))}
      </div>

      <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr_1fr] lg:gap-14">
        <section className="flex flex-col bg-kagit p-8 md:p-10">
          <PlanPlant plan="free" />
          <h2 className="text-ara">Tohum</h2>
          <p className="my-4 font-display text-baslik">Ücretsiz</p>
          <ul className="mb-8 space-y-3 text-lg text-murekkep/85">
            <li>{PLAN_LIMITS.free.maxDreams} mühürlü hayal</li>
            <li>{PLAN_LIMITS.free.maxIntentions} tekrarlayan niyet</li>
            <li>1 hafta ve 1 ay sonrası için hatırlatma</li>
            <li>Sınırsız günlük yazısı</li>
            <li>{MAX_HOUSEHOLD} kişiye kadar hane halkı</li>
            <li>Günün ilhamı ve hicri takvim</li>
          </ul>
          <Link
            href={user ? '/hayal-yaz' : '/kayit'}
            className="mt-auto rounded-md bg-lal px-6 py-3 text-center text-xl font-bold text-white hover:bg-lal-koyu"
          >
            {user ? 'Hayal yaz' : 'Ücretsiz başla'}
          </Link>
        </section>

        {(['flower', 'oak'] as const).map((plan) => {
          const { nameTr, monthly, yearly } = PLAN_PRICING[plan];
          return (
            <section key={plan} className="flex flex-col py-8 md:py-10">
              <PlanPlant plan={plan} />
              <h2 className="text-ara">{nameTr}</h2>
              <p className="my-4 font-display text-baslik">
                {price(cycle === 'yearly' ? yearly : monthly)}
                <span className="font-sans text-xl text-murekkep/80">
                  {cycle === 'yearly' ? ' / yıl' : ' / ay'}
                </span>
              </p>
              <ul className="mb-8 space-y-3 text-lg text-murekkep/85">
                {FEATURES[plan].map((f) => (
                  <li key={f.text} className={f.ready ? '' : 'text-murekkep/80'}>
                    {f.text}
                    {!f.ready && ' (yakında)'}
                  </li>
                ))}
              </ul>
              {user ? (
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
                  className="mt-auto py-3 text-cini underline"
                >
                  Seçmek için giriş yap
                </Link>
              )}
            </section>
          );
        })}
      </div>
      <p className="text-murekkep/80">
        Ödeme tek çekimdir, kendiliğinden yenilenmez. Dönem bitmeden e-postayla haber
        veririz.
      </p>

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

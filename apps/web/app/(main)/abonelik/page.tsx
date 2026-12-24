'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PLAN_PRICING, PLAN_LIMITS, BillingCycle, PlanType } from '@hayalhanem/shared';
import Button from '../../../components/ui/Button';
import { useAuth } from '../../../hooks/useAuth';
import { supabase, isDemoMode } from '../../../lib/supabase';
import Modal from '../../../components/ui/Modal';

export default function AbonelikPage() {
  const { user } = useAuth();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('yearly');
  const [loadingPlan, setLoadingPlan] = useState<PlanType | null>(null);
  const [checkoutHtml, setCheckoutHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (plan: PlanType) => {
    if (!user) {
      setError('Abonelik işlemi için giriş yapmalısınız.');
      return;
    }

    setLoadingPlan(plan);
    setError(null);

    try {
      if (isDemoMode) {
        // Mock a successful API call and show a fake Iyzico form
        setTimeout(() => {
          setCheckoutHtml(`
            <div style="padding: 2rem; background: white; border-radius: 12px; text-align: center; color: #333;">
              <h2 style="font-size: 24px; font-family: sans-serif; margin-bottom: 1rem; color: #1e3a8a;">[DEMO] Iyzico Güvenli Ödeme Sayfası</h2>
              <p style="margin-bottom: 2rem;">Bu sayfa test amaçlıdır. Gerçek ödeme alınmayacaktır.</p>
              <button onclick="document.getElementById('demo-success').style.display='block'" style="background: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-size: 16px;">Ödemeyi Tamamla (Demo)</button>
              <div id="demo-success" style="display: none; margin-top: 1rem; color: #10b981; font-weight: bold;">
                Ödeme Başarılı! Webhook tetikleniyor... (Test)
              </div>
            </div>
          `);
          setLoadingPlan(null);
        }, 1500);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          plan,
          billing_cycle: billingCycle,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Abonelik işlemi başlatılamadı.');
      }

      // Show Iyzico checkout form
      setCheckoutHtml(data.data.checkoutFormContent);
      
      // Iyzico requires appending its script to the document to render correctly
      setTimeout(() => {
        const iyzicoDiv = document.getElementById('iyzi-payment-container');
        if (iyzicoDiv) {
          const scripts = iyzicoDiv.getElementsByTagName('script');
          for (let i = 0; i < scripts.length; i++) {
            const script = document.createElement('script');
            script.type = 'text/javascript';
            if (scripts[i].src) script.src = scripts[i].src;
            script.innerHTML = scripts[i].innerHTML;
            document.head.appendChild(script);
          }
        }
      }, 100);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ödeme formu oluşturulurken bir hata oluştu.');
    } finally {
      if (!isDemoMode) setLoadingPlan(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-playfair font-bold text-accent mb-6">Abonelik Planları</h1>
        <p className="text-surface/70 font-crimson text-xl max-w-2xl mx-auto">
          HayalHanem ile geleceğe bıraktığınız izleri zenginleştirin. 
          Daha fazla özellik ve imkanla kendi yolculuğunuza yatırım yapın.
        </p>

        {/* Toggle Billing Cycle */}
        <div className="flex items-center justify-center gap-4 mt-10">
          <span className={`font-medium transition-colors ${billingCycle === 'monthly' ? 'text-accent' : 'text-surface/50'}`}>Aylık</span>
          <button 
            onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly')}
            className="w-16 h-8 bg-white/10 rounded-full relative transition-colors focus:outline-none focus:ring-2 focus:ring-accent/50"
          >
            <motion.div 
              className="w-6 h-6 bg-accent rounded-full absolute top-1"
              initial={false}
              animate={{ left: billingCycle === 'yearly' ? 'calc(100% - 1.75rem)' : '0.25rem' }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </button>
          <span className={`font-medium flex items-center gap-2 transition-colors ${billingCycle === 'yearly' ? 'text-accent' : 'text-surface/50'}`}>
            Yıllık <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">%20 İndirim</span>
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-center max-w-2xl mx-auto">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Flower Plan */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 relative hover:border-accent/30 transition-all">
          <h3 className="text-2xl font-playfair font-bold text-surface mb-2">{PLAN_PRICING.flower.nameTr} Planı</h3>
          <div className="mb-6">
            <span className="text-4xl font-playfair font-bold text-accent">
              ₺{billingCycle === 'yearly' ? (PLAN_PRICING.flower.yearly / 12).toFixed(2) : PLAN_PRICING.flower.monthly}
            </span>
            <span className="text-surface/50 font-crimson text-lg"> / ay</span>
            {billingCycle === 'yearly' && (
              <div className="text-sm text-surface/50 mt-1">Yıllık tek çekim: ₺{PLAN_PRICING.flower.yearly}</div>
            )}
          </div>
          
          <ul className="space-y-4 mb-8 font-crimson text-lg text-surface/80">
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Sınırsız hayal mühürleme
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Haftalık "İlham" e-postaları
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Paylaşılabilir Dijital Tebrik Kartları
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Reklamsız deneyim
            </li>
            <li className="flex items-center gap-3 text-surface/40">
              <span className="text-surface/30">✗</span> Yapay zeka ile hayal analizi
            </li>
            <li className="flex items-center gap-3 text-surface/40">
              <span className="text-surface/30">✗</span> Aile paylaşımı
            </li>
          </ul>

          <Button 
            variant="ghost" 
            className="w-full border-accent text-accent hover:bg-accent hover:text-primary"
            onClick={() => handleSubscribe('flower')}
            isLoading={loadingPlan === 'flower'}
            disabled={loadingPlan !== null}
          >
            {PLAN_PRICING.flower.nameTr} Planını Seç
          </Button>
        </div>

        {/* Oak Plan */}
        <div className="bg-gradient-to-b from-accent/10 to-transparent border-2 border-accent/50 rounded-3xl p-8 relative transform md:-translate-y-4 shadow-2xl shadow-accent/5 hover:border-accent transition-all">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-accent text-primary px-4 py-1 rounded-full text-sm font-bold uppercase tracking-widest">
            En Popüler
          </div>
          <h3 className="text-2xl font-playfair font-bold text-surface mb-2">{PLAN_PRICING.oak.nameTr} Planı</h3>
          <div className="mb-6">
            <span className="text-4xl font-playfair font-bold text-accent">
              ₺{billingCycle === 'yearly' ? (PLAN_PRICING.oak.yearly / 12).toFixed(2) : PLAN_PRICING.oak.monthly}
            </span>
            <span className="text-surface/50 font-crimson text-lg"> / ay</span>
            {billingCycle === 'yearly' && (
              <div className="text-sm text-surface/50 mt-1">Yıllık tek çekim: ₺{PLAN_PRICING.oak.yearly}</div>
            )}
          </div>
          
          <ul className="space-y-4 mb-8 font-crimson text-lg text-surface/80">
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Çiçek planındaki her şey
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Yapay Zeka ile detaylı Hayal Analizi
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> 3 kişiye kadar Aile Paylaşımı
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Öncelikli Destek
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Sürpriz yıldönümü tebrikleri
            </li>
          </ul>

          <Button 
            variant="gold" 
            className="w-full shadow-glow"
            onClick={() => handleSubscribe('oak')}
            isLoading={loadingPlan === 'oak'}
            disabled={loadingPlan !== null}
          >
            {PLAN_PRICING.oak.nameTr} Planını Seç
          </Button>
        </div>
      </div>

      {/* Iyzico Modal */}
      <Modal 
        isOpen={!!checkoutHtml} 
        onClose={() => setCheckoutHtml(null)} 
        title="Güvenli Ödeme"
      >
        <div className="bg-white/5 rounded-xl overflow-hidden min-h-[400px] w-full" id="iyzi-payment-container">
          {/* Iyzico injects its form into a div with id iyzipay-checkout-form */}
          {checkoutHtml && <div dangerouslySetInnerHTML={{ __html: checkoutHtml }} />}
        </div>
      </Modal>
    </div>
  );
}

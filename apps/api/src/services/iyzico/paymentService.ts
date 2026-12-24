/**
 * @module services/iyzico/paymentService
 * Ödeme sonucunu iyzico'dan doğrulayıp aboneliğe çevirir.
 *
 * Aynı ödeme hem tarayıcı dönüşünden (callback) hem sunucu bildiriminden (webhook)
 * gelebilir; iki yol da bu fonksiyonu çağırır ve sonuç tek abonelik olur.
 */

import { PLAN_PRICING } from '@hayalhanem/shared';
import { supabaseAdmin } from '../../middleware/auth';
import { logger } from '../../utils/logger';
import { handleWebhook } from './iyzicoService';

const UNIQUE_VIOLATION = '23505';

async function findByToken(token: string) {
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .select('user_id, plan, end_date')
    .eq('iyzico_payment_token', token)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * @returns ödeme başarılıysa true, iyzico başarısız diyorsa false
 * @throws geçici hata (ağ, veritabanı); çağıran yeniden denenmesini sağlamalı
 */
export async function processPayment(token: string): Promise<boolean> {
  let subscription = await findByToken(token);

  if (!subscription) {
    const result = await handleWebhook({ token });
    if (!result.success) return false;

    const pricing = PLAN_PRICING[result.plan];
    const expected = result.billingCycle === 'yearly' ? pricing.yearly : pricing.monthly;
    if (!result.userId || result.amount !== expected) {
      logger.error('Payment does not match plan', { ...result, expected });
      return false;
    }

    const start = new Date();
    const end = new Date(start);
    if (result.billingCycle === 'yearly') end.setFullYear(end.getFullYear() + 1);
    else end.setMonth(end.getMonth() + 1);

    const { data, error } = await supabaseAdmin
      .from('subscriptions')
      .insert({
        user_id: result.userId,
        plan: result.plan,
        status: 'active',
        iyzico_subscription_reference_code: result.subscriptionReferenceCode ?? null,
        iyzico_customer_reference_code: result.customerReferenceCode ?? null,
        iyzico_payment_token: token,
        amount: result.amount,
        currency: result.currency ?? 'TRY',
        billing_cycle: result.billingCycle,
        start_date: start.toISOString(),
        end_date: end.toISOString(),
      })
      .select('user_id, plan, end_date')
      .single();

    // Diğer yol bizden önce kaydettiyse onun kaydını kullan
    if (error?.code === UNIQUE_VIOLATION) subscription = await findByToken(token);
    else if (error) throw error;
    else subscription = data;
  }

  // Her çağrıda yazılır: ilk denemede yarım kaldıysa ikinci çağrı tamamlar
  const { error } = await supabaseAdmin
    .from('users')
    .update({ plan: subscription!.plan, plan_expires_at: subscription!.end_date })
    .eq('id', subscription!.user_id);
  if (error) throw error;
  return true;
}

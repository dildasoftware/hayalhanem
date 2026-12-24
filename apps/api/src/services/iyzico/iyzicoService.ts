/**
 * @module services/iyzico/iyzicoService
 * Iyzico ödeme gateway entegrasyonu.
 *
 * SRP: Her fonksiyon tek bir Iyzico işlemi yapar.
 * OCP: Yeni ödeme tipi eklenmek istenirse mevcut fonksiyonlar değişmez.
 *
 * Düzeltmeler:
 * - basketId: UUID içinde '_' karakteri olmadığı için split güvenli.
 *   Ancak plan ve billingCycle'ı UUID'den ayırmak için daha güvenilir
 *   conversationId → metadata akışı kullanılıyor.
 * - Token güvenlik: log'larda token'ın sadece ilk 8 karakteri gösteriliyor.
 */

import Iyzipay from 'iyzipay';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import type { BillingCycle } from '@hayalhanem/shared';
import { PLAN_PRICING } from '@hayalhanem/shared';

// ─── Iyzico İstemcisi ─────────────────────────────────────────────────────────

const iyzipay = new Iyzipay({
  apiKey: env.IYZICO_API_KEY,
  secretKey: env.IYZICO_SECRET_KEY,
  uri: env.IYZICO_BASE_URL,
});

// ─── Tipler ───────────────────────────────────────────────────────────────────

interface CheckoutUser {
  id: string;
  email: string;
  name: string;
}

export interface CheckoutFormResult {
  checkoutFormContent: string;
  token: string;
  tokenExpireTime: string;
}

export interface WebhookResult {
  success: boolean;
  errorMessage?: string;
  userId: string;
  plan: 'flower' | 'oak';
  billingCycle: BillingCycle;
  amount: number;
  currency?: string;
  subscriptionReferenceCode?: string;
  customerReferenceCode?: string;
}

// ─── Yardımcı Fonksiyonlar ───────────────────────────────────────────────────

/**
 * Iyzico'nun callback tabanlı API'sini Promise'e sarar.
 */
function iyzicoPromise<T>(
  fn: (params: unknown, callback: (err: unknown, result: T) => void) => void,
  params: unknown,
): Promise<T> {
  return new Promise((resolve, reject) => {
    fn.call(iyzipay, params, (err: unknown, result: T) => {
      if (err) {
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
}

/**
 * Iyzico basketId'den plan ve billingCycle'ı güvenli şekilde çıkarır.
 *
 * Format: "{plan}|{billingCycle}|{userId}"
 * UUID'lerde pipe '|' karakteri olmadığı için güvenli ayırıcı.
 *
 * ✅ DÜZELTİLDİ: Eski '_' ayırıcısı UUID'lerle çakışıyordu.
 */
function parseBasketId(basketId: string): {
  plan: 'flower' | 'oak';
  billingCycle: BillingCycle;
  userId: string;
} {
  const parts = (basketId ?? '').split('|');
  const plan = parts[0] === 'oak' ? 'oak' : 'flower';
  const billingCycle: BillingCycle = parts[1] === 'yearly' ? 'yearly' : 'monthly';
  const userId = parts[2] ?? '';
  return { plan, billingCycle, userId };
}

// ─── Genel API ────────────────────────────────────────────────────────────────

/**
 * Belirtilen plan ve ödeme döngüsü için Iyzico checkout formu oluşturur.
 */
export async function createCheckoutForm(
  user: CheckoutUser,
  plan: 'flower' | 'oak',
  billingCycle: BillingCycle,
): Promise<CheckoutFormResult> {
  try {
    const pricing = PLAN_PRICING[plan];
    const price = billingCycle === 'yearly' ? pricing.yearly : pricing.monthly;
    const priceStr = price.toFixed(2);
    const conversationId = uuidv4();

    const nameParts = user.name.trim().split(/\s+/);
    const firstName = nameParts[0] || 'Kullanıcı';
    const lastName = nameParts.slice(1).join(' ') || 'Kullanıcı';

    // ✅ DÜZELTİLDİ: basketId'de '|' ayırıcısı kullanılıyor
    const basketId = `${plan}|${billingCycle}|${user.id}`;

    const request = {
      locale: Iyzipay.LOCALE.TR,
      conversationId,
      price: priceStr,
      paidPrice: priceStr,
      currency: Iyzipay.CURRENCY.TRY,
      basketId,
      paymentGroup: Iyzipay.PAYMENT_GROUP.SUBSCRIPTION,
      callbackUrl: `${env.API_URL}/api/webhooks/iyzico`,
      enabledInstallments: [1],
      buyer: {
        id: user.id,
        name: firstName,
        surname: lastName,
        gsmNumber: '+905000000000', // TODO: Gerçek GSM Iyzico'nun zorunlu kılarsa al
        email: user.email,
        identityNumber: '00000000000', // TODO: Production'da gerçek TCKN gerekebilir
        lastLoginDate: `${new Date().toISOString().split('T')[0]} 00:00:00`,
        registrationDate: `${new Date().toISOString().split('T')[0]} 00:00:00`,
        registrationAddress: 'İstanbul, Türkiye',
        ip: '127.0.0.1',
        city: 'Istanbul',
        country: 'Turkey',
        zipCode: '34000',
      },
      shippingAddress: {
        contactName: user.name,
        city: 'Istanbul',
        country: 'Turkey',
        address: 'İstanbul, Türkiye',
        zipCode: '34000',
      },
      billingAddress: {
        contactName: user.name,
        city: 'Istanbul',
        country: 'Turkey',
        address: 'İstanbul, Türkiye',
        zipCode: '34000',
      },
      basketItems: [
        {
          id: `${plan}|${billingCycle}`,
          name: `HayalHanem ${pricing.nameTr} Plan — ${billingCycle === 'yearly' ? 'Yıllık' : 'Aylık'}`,
          category1: 'Abonelik',
          category2: 'Dijital Hizmet',
          itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
          price: priceStr,
        },
      ],
    };

    const result = await iyzicoPromise<Record<string, unknown>>(
      iyzipay.checkoutFormInitialize.create.bind(iyzipay.checkoutFormInitialize),
      request,
    );

    if (result.status !== 'success') {
      const errMsg = (result.errorMessage as string) ?? 'Iyzico checkout form creation failed';
      logger.error('Iyzico checkout form error', result);
      throw new Error(errMsg);
    }

    logger.info('Iyzico checkout form created', {
      userId: user.id,
      plan,
      billingCycle,
      conversationId,
    });

    return {
      checkoutFormContent: result.checkoutFormContent as string,
      token: result.token as string,
      tokenExpireTime: String(result.tokenExpireTime ?? ''),
    };
  } catch (err) {
    logger.error('Iyzico createCheckoutForm error', err);
    throw err;
  }
}

/**
 * Iyzico ödeme callback/webhook'unu işler.
 * Token ile ödeme sonucunu Iyzico'dan doğrular.
 */
export async function handleWebhook(payload: {
  token: string;
}): Promise<WebhookResult> {
  try {
    const result = await iyzicoPromise<Record<string, unknown>>(
      iyzipay.checkoutForm.retrieve.bind(iyzipay.checkoutForm),
      { token: payload.token },
    );

    if (result.status !== 'success') {
      const errMsg = (result.errorMessage as string) ?? 'Payment verification failed';
      logger.warn('Iyzico webhook verification failed', {
        token: payload.token.slice(0, 8) + '...',
        error: errMsg,
      });
      return {
        success: false,
        errorMessage: errMsg,
        userId: '',
        plan: 'flower',
        billingCycle: 'monthly',
        amount: 0,
      };
    }

    // ✅ DÜZELTİLDİ: parseBasketId ile güvenli parse
    const basketId = result.basketId as string;
    const { plan, billingCycle, userId } = parseBasketId(basketId);

    const paidPrice = parseFloat(String(result.paidPrice ?? '0'));

    logger.info('Iyzico webhook verified', {
      userId,
      plan,
      billingCycle,
      paidPrice,
    });

    return {
      success: true,
      userId,
      plan,
      billingCycle,
      amount: paidPrice,
      currency: (result.currency as string) ?? 'TRY',
      subscriptionReferenceCode: (result.paymentId as string) ?? undefined,
      customerReferenceCode: userId,
    };
  } catch (err) {
    logger.error('Iyzico handleWebhook error', err);
    return {
      success: false,
      errorMessage: 'Webhook processing failed',
      userId: '',
      plan: 'flower',
      billingCycle: 'monthly',
      amount: 0,
    };
  }
}

/**
 * Iyzico aboneliğini iptal eder.
 */
export async function cancelSubscription(
  subscriptionReferenceCode: string,
): Promise<void> {
  try {
    const result = await iyzicoPromise<Record<string, unknown>>(
      iyzipay.cancel.create.bind(iyzipay.cancel),
      {
        locale: Iyzipay.LOCALE.TR,
        conversationId: uuidv4(),
        paymentId: subscriptionReferenceCode,
      },
    );

    if (result.status !== 'success') {
      const errMsg = (result.errorMessage as string) ?? 'Iyzico cancellation failed';
      logger.error('Iyzico cancel error', result);
      throw new Error(errMsg);
    }

    logger.info('Iyzico subscription cancelled', { subscriptionReferenceCode });
  } catch (err) {
    logger.error('Iyzico cancelSubscription error', err);
    throw err;
  }
}

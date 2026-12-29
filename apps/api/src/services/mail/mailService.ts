/**
 * @module services/mail/mailService
 * Resend üzerinden e-posta gönderimi.
 *
 * Sözleşme: her send* fonksiyonu gönderim başarısızsa HATA FIRLATIR.
 * Çağıran taraf "gönderildi" işaretini ancak fonksiyon hatasız dönerse koymalıdır.
 *
 * Hayalin adı konu satırında bilerek görünür (merak uyandırsın). Mektubun içeriği konuya,
 * önizleme metnine ve kayıtlara yazılmaz.
 */

import { Resend } from 'resend';
import fs from 'fs';
import path from 'path';
import { PLAN_PRICING, type PrepWeek } from '@hayalhanem/shared';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { formatDateTr, formatDurationTr } from '../../utils/date';

const resend = new Resend(env.RESEND_API_KEY);

/** Anahtar girilmeden e-posta gitmez; uygulama yine çalışır */
export const mailReady = !env.RESEND_API_KEY.includes('placeholder');

/** Kaynakta ve dist'te bu dosyanın yanında; Next.js içinde derlenince API'nin klasöründe */
const TEMPLATES_DIR = [
  path.resolve(__dirname, 'templates'),
  path.resolve(process.cwd(), '../api/src/services/mail/templates'),
].find((dir) => fs.existsSync(path.join(dir, 'layout.html')))!;

// ─── Şablonlar ────────────────────────────────────────────────────

export type TemplateName =
  | 'mail_welcome'
  | 'mail_reminder_1w'
  | 'mail_reminder_1m'
  | 'mail_reminder_3m'
  | 'mail_reminder_6m'
  | 'mail_reminder_1y'
  | 'mail_fulfilled'
  | 'mail_weekly'
  | 'mail_renewal'
  | 'mail_intentions'
  | 'mail_letter'
  | 'mail_ramadan'
  | 'mail_prep'
  | 'mail_plan'
  | 'mail_lantern'
  | 'mail_confirm'
  | 'mail_reset'
  | 'mail_gift_due'
  | 'mail_gift_opened';

const url = (pathname: string): string => new URL(pathname, env.APP_URL).toString();

const REMINDER_TEMPLATES: Record<number, TemplateName> = {
  0: 'mail_reminder_1w',
  1: 'mail_reminder_1m',
  3: 'mail_reminder_3m',
  6: 'mail_reminder_6m',
  12: 'mail_reminder_1y',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const readTemplate = (file: string): string =>
  fs.readFileSync(path.join(TEMPLATES_DIR, `${file}.html`), 'utf-8');

/**
 * Ortak düzene (layout.html) mailin içeriğini yerleştirir ve {{degisken}} alanlarını
 * HTML-escape ederek doldurur. İçerik dosyasının ilk satırı önizleme metnidir:
 * <!-- Önizleme: ... -->
 *
 * Karşılığı olmayan alan kalırsa hata fırlatır; kullanıcıya "{{name}}" yazan mail gitmez.
 */
export function renderTemplate(name: TemplateName, vars: Record<string, string>): string {
  const content = readTemplate(name);
  const preview = /^<!-- Önizleme: (.*) -->\n/.exec(content);
  if (!preview) throw new Error(`E-posta şablonu ${name}: önizleme satırı eksik`);

  const html = readTemplate('layout')
    .replace('<!--ONIZLEME-->', () => preview[1])
    .replace('<!--ICERIK-->', () => content.slice(preview[0].length));

  const values: Record<string, string> = {
    siteUrl: url('/'),
    settingsUrl: url('/ayarlar'),
    ...vars,
  };
  return html.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const value = values[key];
    if (value === undefined) {
      throw new Error(`E-posta şablonu ${name}: "${key}" değişkeni eksik`);
    }
    return escapeHtml(value);
  });
}

// ─── Gönderim ─────────────────────────────────────────────────────

/**
 * Tek gönderim noktası. Resend SDK'sı hata fırlatmaz, { error } döner; burada hataya çevrilir.
 * @param idempotencyKey - aynı anahtarla 24 saat içindeki ikinci gönderimi Resend yok sayar
 */
async function deliver(
  to: string,
  subject: string,
  html: string,
  idempotencyKey?: string,
): Promise<void> {
  if (!mailReady) {
    logger.warn('RESEND_API_KEY yok, e-posta gönderilmedi');
    return;
  }
  const { data, error } = await resend.emails.send(
    {
      from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to: [to],
      subject,
      html,
    },
    idempotencyKey ? { idempotencyKey } : undefined,
  );

  if (error) {
    throw new Error(`E-posta gönderilemedi (${error.name}): ${error.message}`);
  }
  // Konuda hayalin adı olabilir, kayda yazılmaz
  logger.info('Email sent', { resendId: data?.id });
}

/** Hayalin adı konu satırında: tek satır, uzunsa kelime sonunda kısaltılmış. */
export function quoted(title: string): string {
  const line = title.replace(/\s+/g, ' ').trim();
  const short = line.length <= 48 ? line : `${line.slice(0, 47).replace(/\s+\S*$/, '')}…`;
  return `“${short}”`;
}

const date = (value: string | Date): string => formatDateTr(value, env.CRON_TIMEZONE);

interface EmailUser {
  email: string;
  name: string;
}

interface EmailDream {
  id: string;
  title: string;
  /** Mühürlenme tarihi (dreams.created_at) */
  sealedAt: string;
}

/** Hayal mühürlendiğinde gönderilen karşılama e-postası. */
export async function sendWelcomeEmail(
  user: EmailUser,
  dream: EmailDream,
  firstReminderAt: string,
): Promise<void> {
  const html = renderTemplate('mail_welcome', {
    name: user.name,
    email: user.email,
    dreamTitle: dream.title,
    sealDate: date(dream.sealedAt),
    reminderDate: date(firstReminderAt),
    dashboardUrl: url('/dashboard'),
  });
  await deliver(user.email, `${quoted(dream.title)} hayalin mühürlendi ✨`, html);
}

/** Hatırlatmanın süresi; 0 = bir hafta. */
export const periodLabel = (months: number): string =>
  months === 0 ? 'bir hafta' : months === 12 ? '1 yıl' : `${months} ay`;

/** Bir hafta ile 1, 3, 6 veya 12. ay hatırlatması. */
export async function sendReminderEmail(
  user: EmailUser,
  dream: EmailDream,
  monthNumber: number,
  idempotencyKey?: string,
): Promise<void> {
  const template = REMINDER_TEMPLATES[monthNumber];
  if (!template) {
    throw new Error(`${monthNumber}. ay için hatırlatma şablonu yok`);
  }

  const html = renderTemplate(template, {
    name: user.name,
    email: user.email,
    dreamTitle: dream.title,
    sealDate: date(dream.sealedAt),
    anniversaryDate: date(new Date()),
    dreamUrl: url(`/hayal/${dream.id}`),
  });
  await deliver(
    user.email,
    `${quoted(dream.title)} hayalinin üzerinden ${periodLabel(monthNumber)} geçti 🌙`,
    html,
    idempotencyKey,
  );
}

/** Hayal gerçekleştiğinde gönderilen kutlama e-postası. */
export async function sendFulfilledEmail(
  user: EmailUser,
  dream: EmailDream,
  fulfilledAt: string,
): Promise<void> {
  const html = renderTemplate('mail_fulfilled', {
    name: user.name,
    email: user.email,
    dreamTitle: dream.title,
    sealDate: date(dream.sealedAt),
    fulfilledDate: date(fulfilledAt),
    duration: formatDurationTr(dream.sealedAt, fulfilledAt),
    newDreamUrl: url('/hayal-yaz'),
  });
  await deliver(
    user.email,
    `Maşallah, ${quoted(dream.title)} hayalin gerçekleşti! 🌟`,
    html,
  );
}

/** O gün sırası gelen niyetlerin hatırlatması; kullanıcı başına tek e-posta. */
export async function sendIntentionEmail(
  user: EmailUser,
  intentionTitles: string[],
  day: { hijri: string; holyDay: string | null },
  idempotencyKey: string,
): Promise<void> {
  const html = renderTemplate('mail_intentions', {
    name: user.name,
    email: user.email,
    hijriDate: day.holyDay ? `${day.hijri} · ${day.holyDay}` : day.hijri,
    intentions: intentionTitles.map((t) => `• ${t}`).join('\n'),
    journalUrl: url('/gunluk'),
  });
  await deliver(user.email, 'Bugünkü niyetin seni bekliyor 🌙', html, idempotencyKey);
}

/** Hane halkının birlikte yazdığı mektubun günü geldi. */
export async function sendLetterOpenedEmail(
  user: EmailUser,
  letter: { id: string; title: string; household: string },
  idempotencyKey: string,
): Promise<void> {
  const html = renderTemplate('mail_letter', {
    name: user.name,
    email: user.email,
    household: letter.household,
    letterTitle: letter.title,
    letterUrl: url(`/hane/mektup/${letter.id}`),
  });
  await deliver(user.email, 'Birlikte yazdığınız mektup açıldı 💌', html, idempotencyKey);
}

/** Kayıttan sonra adresin gerçekten onun olduğunu doğrular. */
export async function sendConfirmEmail(user: EmailUser, path: string): Promise<void> {
  const html = renderTemplate('mail_confirm', {
    name: user.name,
    email: user.email,
    confirmUrl: url(path),
  });
  await deliver(user.email, 'HayalHanem: e-postanı doğrula', html);
}

export async function sendResetEmail(user: EmailUser, path: string): Promise<void> {
  const html = renderTemplate('mail_reset', {
    name: user.name,
    email: user.email,
    resetUrl: url(path),
  });
  await deliver(user.email, 'HayalHanem: yeni şifre belirle', html);
}

/** Yarın için işaretlediği plan; bir önceki akşam. */
export async function sendPlanEmail(
  user: EmailUser,
  plan: string,
  idempotencyKey: string,
): Promise<void> {
  const html = renderTemplate('mail_plan', {
    name: user.name,
    email: user.email,
    plan,
    bookUrl: url('/ramazan'),
  });
  await deliver(user.email, `Yarın için planın: ${plan}`, html, idempotencyKey);
}

/** Ramazan'a hazırlığın haftalık adımları; yalnızca isteyenlere. */
export async function sendPrepEmail(
  user: EmailUser,
  week: PrepWeek,
  idempotencyKey: string,
): Promise<void> {
  const html = renderTemplate('mail_prep', {
    name: user.name,
    email: user.email,
    left: String(week.left),
    heartTitle: week.heart.title,
    heartText: week.heart.text,
    bodyTitle: week.body.title,
    bodyText: week.body.text,
    verse: week.verse.text,
    verseSource: week.verse.source,
    bookUrl: url('/ramazan'),
  });
  await deliver(
    user.email,
    `Ramazan’a ${week.left} hafta kaldı: ${week.title}`,
    html,
    idempotencyKey,
  );
}

/** Ramazan akşamı hatırlatması; yalnızca isteyenlere. */
export async function sendLanternEmail(
  user: EmailUser,
  evening: { number: number; question: string },
  idempotencyKey: string,
): Promise<void> {
  const html = renderTemplate('mail_lantern', {
    name: user.name,
    email: user.email,
    number: String(evening.number),
    question: evening.question,
    bookUrl: url('/ramazan'),
  });
  await deliver(
    user.email,
    `${evening.number}. akşam: ${evening.question}`,
    html,
    idempotencyKey,
  );
}

/** Ramazan'da kendine yazdığı mektup bayram sabahı açıldı. */
export async function sendRamadanLetterEmail(
  user: EmailUser,
  idempotencyKey: string,
): Promise<void> {
  const html = renderTemplate('mail_ramadan', {
    name: user.name,
    email: user.email,
    bookUrl: url('/ramazan'),
  });
  await deliver(user.email, 'Bayram mektubun açıldı 🌙', html, idempotencyKey);
}

/** Sevdiğine yazdığı mektubun günü geldi; alıcının adresi bizde yok, haberi gönderen verir. */
export async function sendGiftDueEmail(
  user: EmailUser,
  letter: { toName: string; code: string },
  idempotencyKey: string,
): Promise<void> {
  const link = url(`/m/${letter.code}`);
  const text = `Sana yazdığım mektup bugün açılıyor: ${link}`;
  const html = renderTemplate('mail_gift_due', {
    name: user.name,
    email: user.email,
    toName: letter.toName,
    letterUrl: link,
    shareUrl: `https://wa.me/?text=${encodeURIComponent(text)}`,
  });
  await deliver(
    user.email,
    `“${letter.toName}” için yazdığın mektup bugün açılıyor`,
    html,
    idempotencyKey,
  );
}

/** Alıcı mührü kırdı. */
export async function sendGiftOpenedEmail(
  user: EmailUser,
  toName: string,
  idempotencyKey: string,
): Promise<void> {
  const html = renderTemplate('mail_gift_opened', {
    name: user.name,
    email: user.email,
    toName,
    lettersUrl: url('/mektup'),
  });
  await deliver(
    user.email,
    `“${toName}” için yazdığın mektup açıldı 💌`,
    html,
    idempotencyKey,
  );
}

/** Haftalık Cuma özeti (cron'u henüz yok). */
export async function sendWeeklyEmail(
  user: EmailUser,
  inspiration: { text: string; source: string },
  counts: { total: number; fulfilled: number; ongoing: number; waiting: number },
): Promise<void> {
  const html = renderTemplate('mail_weekly', {
    name: user.name,
    email: user.email,
    currentDate: date(new Date()),
    inspirationText: inspiration.text,
    inspirationSource: inspiration.source,
    totalDreams: String(counts.total),
    fulfilledCount: String(counts.fulfilled),
    ongoingCount: String(counts.ongoing),
    waitingCount: String(counts.waiting),
    newDreamUrl: url('/hayal-yaz'),
  });
  await deliver(user.email, 'Cuma ilham özetin hazır 📖', html);
}

/** Abonelik bitişi yaklaşırken gönderilen hatırlatma. */
export async function sendRenewalEmail(
  user: EmailUser,
  subscription: { plan: 'flower' | 'oak'; end_date: string },
  idempotencyKey?: string,
): Promise<void> {
  const html = renderTemplate('mail_renewal', {
    name: user.name,
    email: user.email,
    planName: PLAN_PRICING[subscription.plan].nameTr,
    expiryDate: date(subscription.end_date),
    renewUrl: url('/abonelik'),
    plansUrl: url('/abonelik'),
  });
  await deliver(user.email, 'Aboneliğin yakında sona eriyor ⏰', html, idempotencyKey);
}

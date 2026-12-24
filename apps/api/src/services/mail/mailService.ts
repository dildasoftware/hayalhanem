/**
 * @module services/mail/mailService
 * Email service powered by Resend.
 * Provides template loading, variable interpolation, and dedicated
 * send functions for every email the platform dispatches.
 */

import { Resend } from 'resend';
import fs from 'fs';
import path from 'path';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';

// ─── Resend Client ────────────────────────────────────────────────

const resend = new Resend(env.RESEND_API_KEY);

/** Directory containing HTML email templates */
const TEMPLATES_DIR = path.resolve(__dirname, 'templates');

// ─── Template Helpers ─────────────────────────────────────────────

/**
 * Loads an HTML email template from the templates directory.
 * Returns a fallback inline template if the file does not exist.
 * @param name - template file name (without extension)
 * @returns raw HTML string
 */
export function loadTemplate(name: string): string {
  try {
    const filePath = path.join(TEMPLATES_DIR, `${name}.html`);
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf-8');
    }
    logger.debug(`Template file not found: ${filePath}, using fallback`);
    return getFallbackTemplate(name);
  } catch (err) {
    logger.error(`Failed to load template: ${name}`, err);
    return getFallbackTemplate(name);
  }
}

/**
 * Replaces `{{variable}}` placeholders in an HTML string with the
 * provided key-value pairs. All values are HTML-escaped.
 * @param html - HTML template string
 * @param vars - key-value map of variables to interpolate
 * @returns rendered HTML string
 */
export function renderTemplate(
  html: string,
  vars: Record<string, string>,
): string {
  let rendered = html;
  for (const [key, value] of Object.entries(vars)) {
    const safeValue = escapeHtml(value);
    const pattern = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    rendered = rendered.replace(pattern, safeValue);
  }
  return rendered;
}

/**
 * Escapes HTML special characters to prevent injection.
 * @param text - raw text
 * @returns HTML-safe string
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ─── Email Senders ────────────────────────────────────────────────

/** Minimal user info needed for emails */
interface EmailUser {
  email: string;
  name: string;
}

/** Minimal dream info needed for emails */
interface EmailDream {
  title: string;
  category: string;
}

/**
 * Sends a welcome email to a newly registered user.
 * @param user  - recipient user info
 * @param dream - the user's first dream (optional context)
 */
export async function sendWelcomeEmail(
  user: EmailUser,
  dream?: EmailDream,
): Promise<void> {
  try {
    const html = loadTemplate('welcome');
    const rendered = renderTemplate(html, {
      name: user.name,
      dreamTitle: dream?.title ?? '',
      appUrl: env.APP_URL,
    });

    await resend.emails.send({
      from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to: [user.email],
      subject: 'HayalHanem\'e Hoş Geldiniz! 🌟',
      html: rendered,
    });

    logger.info('Welcome email sent', { email: user.email });
  } catch (err) {
    logger.error('Failed to send welcome email', err);
  }
}

/**
 * Sends a reminder email for a specific dream at a given month number.
 * @param user        - recipient user info
 * @param dream       - the dream being reminded
 * @param monthNumber - which month reminder this is (1, 3, 6, 12, etc.)
 */
export async function sendReminderEmail(
  user: EmailUser,
  dream: EmailDream,
  monthNumber: number,
): Promise<void> {
  try {
    const html = loadTemplate('reminder');
    const rendered = renderTemplate(html, {
      name: user.name,
      dreamTitle: dream.title,
      dreamCategory: dream.category,
      monthNumber: String(monthNumber),
      appUrl: env.APP_URL,
    });

    await resend.emails.send({
      from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to: [user.email],
      subject: `Hayaliniz "${dream.title}" — ${monthNumber}. ay hatırlatması 🔔`,
      html: rendered,
    });

    logger.info('Reminder email sent', {
      email: user.email,
      dreamTitle: dream.title,
      monthNumber,
    });
  } catch (err) {
    logger.error('Failed to send reminder email', err);
  }
}

/**
 * Sends a celebration email when a dream is marked as fulfilled.
 * @param user  - recipient user info
 * @param dream - the fulfilled dream
 */
export async function sendFulfilledEmail(
  user: EmailUser,
  dream: EmailDream,
): Promise<void> {
  try {
    const html = loadTemplate('fulfilled');
    const rendered = renderTemplate(html, {
      name: user.name,
      dreamTitle: dream.title,
      dreamCategory: dream.category,
      appUrl: env.APP_URL,
    });

    await resend.emails.send({
      from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to: [user.email],
      subject: `Tebrikler! "${dream.title}" hayaliniz gerçekleşti! 🎉`,
      html: rendered,
    });

    logger.info('Fulfilled email sent', {
      email: user.email,
      dreamTitle: dream.title,
    });
  } catch (err) {
    logger.error('Failed to send fulfilled email', err);
  }
}

/**
 * Sends a weekly summary email with inspirations and dream progress.
 * @param user          - recipient user info
 * @param inspirations  - array of inspiration texts for the week
 * @param dreamSummary  - summary text about dream progress
 */
export async function sendWeeklyEmail(
  user: EmailUser,
  inspirations: string[],
  dreamSummary: string,
): Promise<void> {
  try {
    const html = loadTemplate('weekly');
    const inspirationListHtml = inspirations
      .map((t) => `<li style="margin-bottom:8px;">${escapeHtml(t)}</li>`)
      .join('');

    const rendered = renderTemplate(html, {
      name: user.name,
      inspirationList: inspirationListHtml,
      dreamSummary,
      appUrl: env.APP_URL,
    });

    await resend.emails.send({
      from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to: [user.email],
      subject: 'Haftalık İlham ve Hayal Özetiniz 📬',
      html: rendered,
    });

    logger.info('Weekly email sent', { email: user.email });
  } catch (err) {
    logger.error('Failed to send weekly email', err);
  }
}

/**
 * Sends a subscription renewal reminder email.
 * @param user         - recipient user info
 * @param subscription - subscription details
 */
export async function sendRenewalEmail(
  user: EmailUser,
  subscription: { plan: string; end_date: string },
): Promise<void> {
  try {
    const html = loadTemplate('renewal');
    const endDate = new Date(subscription.end_date).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const rendered = renderTemplate(html, {
      name: user.name,
      plan: subscription.plan,
      endDate,
      appUrl: env.APP_URL,
    });

    await resend.emails.send({
      from: `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to: [user.email],
      subject: 'Aboneliğiniz yakında sona eriyor 📋',
      html: rendered,
    });

    logger.info('Renewal email sent', {
      email: user.email,
      plan: subscription.plan,
      endDate,
    });
  } catch (err) {
    logger.error('Failed to send renewal email', err);
  }
}

// ─── Fallback Templates ──────────────────────────────────────────

/**
 * Returns a minimal inline HTML template as a fallback when the
 * file-based template cannot be found.
 * @param name - template name
 * @returns HTML string
 */
function getFallbackTemplate(name: string): string {
  const wrapper = (title: string, body: string): string => `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8"><title>${title}</title></head>
<body style="font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background:#f7f3ee;padding:40px 20px;">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
    <div style="background:linear-gradient(135deg,#1a5c3a,#2d8659);padding:32px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:24px;">🌙 HayalHanem</h1>
    </div>
    <div style="padding:32px;">
      ${body}
    </div>
    <div style="padding:20px 32px;background:#f7f3ee;text-align:center;color:#888;font-size:12px;">
      <p>HayalHanem — Hayallerinizi Emanet Edin</p>
      <p><a href="{{appUrl}}" style="color:#1a5c3a;">Uygulamaya Git</a></p>
    </div>
  </div>
</body>
</html>`;

  switch (name) {
    case 'welcome':
      return wrapper(
        'Hoş Geldiniz',
        `<h2 style="color:#1a5c3a;">Merhaba {{name}},</h2>
         <p>HayalHanem ailesine hoş geldiniz! 🌟</p>
         <p>Artık hayallerinizi güvenle kaydedebilir ve düzenli hatırlatmalar alabilirsiniz.</p>
         <p>Bismillah, haydi başlayalım!</p>
         <a href="{{appUrl}}/dashboard" style="display:inline-block;background:#1a5c3a;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px;">Hayallerimi Yönet</a>`,
      );

    case 'reminder':
      return wrapper(
        'Hayal Hatırlatması',
        `<h2 style="color:#1a5c3a;">Merhaba {{name}},</h2>
         <p>Hayaliniz <strong>"{{dreamTitle}}"</strong> üzerinden <strong>{{monthNumber}} ay</strong> geçti.</p>
         <p>Bu hayalinize ne kadar yaklaştınız? Durumunuzu güncellemek için aşağıdaki butona tıklayın.</p>
         <a href="{{appUrl}}/dashboard" style="display:inline-block;background:#1a5c3a;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px;">Durumu Güncelle</a>
         <p style="margin-top:24px;color:#666;font-size:14px;">Kategori: {{dreamCategory}}</p>`,
      );

    case 'fulfilled':
      return wrapper(
        'Hayaliniz Gerçekleşti!',
        `<h2 style="color:#1a5c3a;">Tebrikler {{name}}! 🎉</h2>
         <p>Hayaliniz <strong>"{{dreamTitle}}"</strong> gerçekleşti!</p>
         <p>Allah hayırlı eylesin. Bu muhteşem bir başarı!</p>
         <p style="background:#f0f7f4;padding:16px;border-radius:8px;border-left:4px solid #1a5c3a;margin:20px 0;">
           "Şüphesiz Allah, güzel davrananların ecrini zayi etmez." (Hûd 11:115)
         </p>
         <a href="{{appUrl}}/dashboard" style="display:inline-block;background:#1a5c3a;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;">Yeni Bir Hayal Ekle</a>`,
      );

    case 'weekly':
      return wrapper(
        'Haftalık Özet',
        `<h2 style="color:#1a5c3a;">Merhaba {{name}},</h2>
         <p>İşte bu haftanın ilham sözleri:</p>
         <ul style="padding-left:20px;line-height:1.8;">{{inspirationList}}</ul>
         <hr style="border:none;border-top:1px solid #e5e5e5;margin:24px 0;">
         <h3 style="color:#1a5c3a;">Hayal Özetiniz</h3>
         <p>{{dreamSummary}}</p>
         <a href="{{appUrl}}/dashboard" style="display:inline-block;background:#1a5c3a;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px;">Detayları Gör</a>`,
      );

    case 'renewal':
      return wrapper(
        'Abonelik Yenileme',
        `<h2 style="color:#1a5c3a;">Merhaba {{name}},</h2>
         <p><strong>{{plan}}</strong> aboneliğiniz <strong>{{endDate}}</strong> tarihinde sona erecektir.</p>
         <p>Kesintisiz hizmet almaya devam etmek için aboneliğinizi yenileyin.</p>
         <a href="{{appUrl}}/settings/subscription" style="display:inline-block;background:#1a5c3a;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px;">Aboneliği Yenile</a>`,
      );

    default:
      return wrapper(
        'HayalHanem',
        `<h2 style="color:#1a5c3a;">Merhaba {{name}},</h2><p>HayalHanem'den bir bildirim.</p>`,
      );
  }
}

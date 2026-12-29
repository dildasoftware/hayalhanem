/**
 * @module validators
 * Zod validation schemas for every API input.
 * All schemas mirror the shared TypeScript types and enforce
 * business rules (max lengths, allowed enums, etc.).
 */

import { z } from 'zod';
import { PLAN_KINDS } from '@hayalhanem/shared';

// ─── Dream Categories & Statuses ──────────────────────────────────

const dreamCategoryEnum = z.enum([
  'kariyer',
  'aile',
  'saglik',
  'maddi',
  'manevi',
  'egitim',
  'diger',
]);

const dreamStatusEnum = z.enum(['active', 'fulfilled', 'abandoned']);

const reminderResponseEnum = z.enum(['yes', 'partial', 'no', 'no_response']);

// ─── Inspiration Enums ────────────────────────────────────────────

const inspirationSourceTypeEnum = z.enum(['quran', 'hadith', 'scholar', 'dua']);

const inspirationCategoryEnum = z.enum([
  'sabir',
  'tevekkul',
  'dua',
  'niyet',
  'hayirli_serli',
  'sukur',
  'umut',
  'sebat',
]);

// ─── Plan / Billing Enums ─────────────────────────────────────────

const planTypeEnum = z.enum(['free', 'flower', 'oak']);
const paidPlanTypeEnum = z.enum(['flower', 'oak']);
const billingCycleEnum = z.enum(['monthly', 'yearly']);

// ═══════════════════════════════════════════════════════════════════
// PUBLIC SCHEMAS
// ═══════════════════════════════════════════════════════════════════

/**
 * Schema for creating a new dream.
 * Süreler ay olarak, 0 = bir hafta.
 * `remind_intervals` defaults to [1] (1-month reminder) if omitted.
 */
export const CreateDreamSchema = z.object({
  title: z
    .string()
    .min(1, 'Başlık boş olamaz')
    .max(200, 'Başlık en fazla 200 karakter olabilir')
    .trim(),
  content: z
    .string()
    .min(1, 'İçerik boş olamaz')
    .max(5000, 'İçerik en fazla 5000 karakter olabilir')
    .trim(),
  category: dreamCategoryEnum,
  remind_intervals: z
    .array(z.number().int().min(0).max(120))
    .min(1)
    .max(12)
    .optional()
    .default([1]),
  is_private: z.boolean().optional().default(true),
  tags: z.array(z.string().min(1).max(50).trim()).max(10).optional().default([]),
});

/** Inferred TS type for CreateDreamSchema */
export type CreateDreamBody = z.infer<typeof CreateDreamSchema>;

/**
 * Schema for marking a dream as fulfilled (or responding to a reminder).
 */
export const FulfillDreamSchema = z.object({
  response: reminderResponseEnum,
  note: z.string().max(2000, 'Not en fazla 2000 karakter olabilir').trim().optional(),
});

const stepTitle = z
  .string()
  .trim()
  .min(1, 'Adım boş olamaz')
  .max(200, 'Adım en fazla 200 karakter olabilir');

export const CreateStepSchema = z.object({ title: stepTitle });

export const UpdateStepSchema = z
  .object({ title: stepTitle.optional(), done: z.boolean().optional() })
  .refine((b) => b.title !== undefined || b.done !== undefined, {
    message: 'Değiştirilecek bir alan gönder',
  });

/** Inferred TS type for FulfillDreamSchema */
export type FulfillDreamBody = z.infer<typeof FulfillDreamSchema>;

/**
 * Schema for user registration.
 */
/* Doğrulamadan sonra dönülecek site içi adres; '//site.com' dış adrestir */
const nextPathSchema = z
  .string()
  .max(300)
  .regex(/^\/(?![/\\])/)
  .optional();

export const RegisterSchema = z.object({
  email: z
    .string()
    .email('Geçerli bir e-posta adresi giriniz')
    .max(255)
    .trim()
    .toLowerCase(),
  password: z
    .string()
    .min(8, 'Şifre en az 8 karakter olmalıdır')
    .max(128, 'Şifre en fazla 128 karakter olabilir'),
  name: z
    .string()
    .min(2, 'İsim en az 2 karakter olmalıdır')
    .max(100, 'İsim en fazla 100 karakter olabilir')
    .trim(),
  next: nextPathSchema,
});

/** Doğrulama ya da şifre yenileme bağlantısı isteği */
export const AccountLinkSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Geçerli bir e-posta adresi giriniz')
    .max(255),
  purpose: z.enum(['confirm', 'reset']),
  next: nextPathSchema,
});

/** Inferred TS type for RegisterSchema */
export type RegisterBody = z.infer<typeof RegisterSchema>;

/**
 * Schema for user login.
 */
export const LoginSchema = z.object({
  email: z
    .string()
    .email('Geçerli bir e-posta adresi giriniz')
    .max(255)
    .trim()
    .toLowerCase(),
  password: z.string().min(1, 'Şifre boş olamaz').max(128),
});

/** Inferred TS type for LoginSchema */
export type LoginBody = z.infer<typeof LoginSchema>;

/**
 * Schema for updating the current user's profile.
 * All fields are optional — at least one must be provided (enforced in route).
 */
export const UpdateProfileSchema = z.object({
  name: z
    .string()
    .min(2, 'İsim en az 2 karakter olmalıdır')
    .max(100, 'İsim en fazla 100 karakter olabilir')
    .trim()
    .optional(),
  avatar_url: z.string().url('Geçerli bir URL giriniz').max(500).nullable().optional(),
  timezone: z.string().min(1).max(60).optional(),
  email_reminders: z.boolean().optional(),
  ramadan_reminder: z.boolean().optional(),
});

/** Inferred TS type for UpdateProfileSchema */
export type UpdateProfileBody = z.infer<typeof UpdateProfileSchema>;

/**
 * Schema for creating a new inspiration (admin only).
 */
export const CreateInspirationSchema = z.object({
  text: z
    .string()
    .min(1, 'Metin boş olamaz')
    .max(1000, 'Metin en fazla 1000 karakter olabilir')
    .trim(),
  arabic_text: z.string().max(2000).trim().nullable().optional().default(null),
  source: z.string().min(1, 'Kaynak boş olamaz').max(200).trim(),
  source_type: inspirationSourceTypeEnum,
  category: inspirationCategoryEnum,
  /** Metin ve künye kaynak eserle karşılaştırıldıysa true; yoksa söz gösterilmez */
  verified: z.boolean().default(false),
});

/** Inferred TS type for CreateInspirationSchema */
export type CreateInspirationBody = z.infer<typeof CreateInspirationSchema>;

/**
 * Schema for subscribing to a paid plan.
 */
export const SubscribeSchema = z.object({
  plan: paidPlanTypeEnum,
  billing_cycle: billingCycleEnum,
});

/** Inferred TS type for SubscribeSchema */
export type SubscribeBody = z.infer<typeof SubscribeSchema>;

/**
 * Reusable pagination query schema.
 * Parses string query params to integers with sensible defaults.
 */
export const PaginationSchema = z.object({
  page: z
    .string()
    .optional()
    .default('1')
    .transform((v) => Math.max(1, parseInt(v, 10) || 1)),
  limit: z
    .string()
    .optional()
    .default('20')
    .transform((v) => Math.min(100, Math.max(1, parseInt(v, 10) || 20))),
});

/** Inferred TS type for PaginationSchema */
export type PaginationQuery = z.infer<typeof PaginationSchema>;

/**
 * Query parameters for listing dreams.
 */
export const DreamListQuerySchema = PaginationSchema.extend({
  status: dreamStatusEnum.optional(),
  category: dreamCategoryEnum.optional(),
  search: z.string().max(200).trim().optional(),
});

/** Inferred TS type for DreamListQuerySchema */
export type DreamListQuery = z.infer<typeof DreamListQuerySchema>;

// ─── Niyet & Günlük ───────────────────────────────────────────────

const intentionTitle = z
  .string()
  .trim()
  .min(1, 'Niyet boş olamaz')
  .max(200, 'Niyet en fazla 200 karakter olabilir');
const intentionNote = z
  .string()
  .trim()
  .max(1000, 'Not en fazla 1000 karakter olabilir')
  .nullable();
const journalContent = z
  .string()
  .trim()
  .min(1, 'Günlük yazısı boş olamaz')
  .max(10000, 'Günlük yazısı en fazla 10000 karakter olabilir');

export const CreateIntentionSchema = z
  .object({
    title: intentionTitle,
    note: intentionNote.optional().default(null),
    schedule: z.enum(['daily', 'weekly', 'monthly', 'holy_days']),
    weekday: z.number().int().min(0).max(6).nullable().optional().default(null),
    month_day: z.number().int().min(1).max(28).nullable().optional().default(null),
    email_prompt: z.boolean().optional().default(true),
  })
  .refine((v) => v.schedule !== 'weekly' || v.weekday !== null, 'Haftanın gününü seç')
  .refine((v) => v.schedule !== 'monthly' || v.month_day !== null, 'Ayın gününü seç')
  // Zamanlamayla ilgisiz alanlar veritabanı kısıtına takılmasın
  .transform((v) => ({
    ...v,
    weekday: v.schedule === 'weekly' ? v.weekday : null,
    month_day: v.schedule === 'monthly' ? v.month_day : null,
  }));

export const UpdateIntentionSchema = z
  .object({
    title: intentionTitle.optional(),
    note: intentionNote.optional(),
    is_active: z.boolean().optional(),
    email_prompt: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, 'Güncellenecek en az bir alan gereklidir');

export const CreateJournalEntrySchema = z.object({
  content: journalContent,
  intention_id: z.string().uuid().nullable().optional().default(null),
  entry_date: z.string().date('Geçerli bir tarih giriniz').optional(),
});

export const UpdateJournalEntrySchema = z.object({ content: journalContent });

// ─── Ramazan ──────────────────────────────────────────────────────

export const RamadanDateSchema = z.string().date('Geçerli bir tarih seç');

export const DayPlanSchema = z.object({
  kind: z.enum(PLAN_KINDS),
  dates: z.array(RamadanDateSchema).min(1).max(60),
  on: z.boolean(),
});

export const LanternSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Bir cümle yaz')
    .max(1000, 'En fazla 1000 karakter yazabilirsin'),
});

export const RamadanLetterSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Mektubun boş olamaz')
    .max(10000, 'Mektubun en fazla 10.000 karakter olabilir'),
});

// ─── Sevdiğine mektup ─────────────────────────────────────────────

/** Zarfta tek satır durur; satır sonları boşluğa döner */
const envelopeName = (label: string) =>
  z
    .string()
    .transform((s) => s.replace(/\s+/g, ' ').trim())
    .pipe(
      z
        .string()
        .min(1, `${label} boş olamaz`)
        .max(60, `${label} en fazla 60 karakter olabilir`),
    );

export const CreateGiftSchema = z.object({
  to_name: envelopeName('Hitap'),
  from_name: envelopeName('İmza'),
  content: z
    .string()
    .trim()
    .min(1, 'Mektubun boş olamaz')
    .max(10000, 'Mektubun en fazla 10.000 karakter olabilir'),
  opens_on: z.string().date('Geçerli bir tarih seç'),
});

// ─── Hane halkı ───────────────────────────────────────────────────

export const HouseholdNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Hanenin adı en az 2 karakter olmalı')
    .max(80, 'Hanenin adı en fazla 80 karakter olabilir'),
});

export const JoinHouseholdSchema = z.object({
  code: z.string().trim().min(1, 'Davet kodu eksik').max(64),
});

export const ShareDreamSchema = z.object({ shared: z.boolean() });

export const CreateLetterSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Mektuba bir ad ver')
    .max(120, 'Mektubun adı en fazla 120 karakter olabilir'),
  opens_on: z.string().date('Geçerli bir tarih seç'),
});

export const LetterPageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Sayfan boş olamaz')
    .max(5000, 'Sayfan en fazla 5000 karakter olabilir'),
});

export const DeleteAccountSchema = z.object({
  password: z.string().min(1, 'Şifreni gir').max(128),
});

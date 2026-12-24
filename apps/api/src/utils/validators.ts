/**
 * @module validators
 * Zod validation schemas for every API input.
 * All schemas mirror the shared TypeScript types and enforce
 * business rules (max lengths, allowed enums, etc.).
 */

import { z } from 'zod';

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
    .array(z.number().int().positive().max(120))
    .min(1)
    .max(12)
    .optional()
    .default([1]),
  is_private: z.boolean().optional().default(true),
  tags: z
    .array(z.string().min(1).max(50).trim())
    .max(10)
    .optional()
    .default([]),
});

/** Inferred TS type for CreateDreamSchema */
export type CreateDreamBody = z.infer<typeof CreateDreamSchema>;

/**
 * Schema for marking a dream as fulfilled (or responding to a reminder).
 */
export const FulfillDreamSchema = z.object({
  response: reminderResponseEnum,
  note: z
    .string()
    .max(2000, 'Not en fazla 2000 karakter olabilir')
    .trim()
    .optional(),
});

/** Inferred TS type for FulfillDreamSchema */
export type FulfillDreamBody = z.infer<typeof FulfillDreamSchema>;

/**
 * Schema for user registration.
 */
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
  password: z
    .string()
    .min(1, 'Şifre boş olamaz')
    .max(128),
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
  avatar_url: z
    .string()
    .url('Geçerli bir URL giriniz')
    .max(500)
    .nullable()
    .optional(),
  timezone: z
    .string()
    .min(1)
    .max(60)
    .optional(),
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
  arabic_text: z
    .string()
    .max(2000)
    .trim()
    .nullable()
    .optional()
    .default(null),
  source: z
    .string()
    .min(1, 'Kaynak boş olamaz')
    .max(200)
    .trim(),
  source_type: inspirationSourceTypeEnum,
  category: inspirationCategoryEnum,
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

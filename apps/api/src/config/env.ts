import { z } from 'zod';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

/**
 * Monorepo kökündeki .env dosyasını bulur.
 * API kendi klasöründen, dist'ten ya da Next.js içinden çalışabildiği için çalışma
 * klasöründen yukarı doğru aranır.
 * CI ortamında env değişkenleri doğrudan inject edilir, dosya bulunamasa da sorun yok.
 */
function findEnvFile(startDir: string): string | undefined {
  let dir = startDir;
  for (;;) {
    // Kök dizin, package-lock.json ile tanınır (apps/api/.env kopyası seçilmesin)
    if (fs.existsSync(path.join(dir, 'package-lock.json'))) {
      return path.join(dir, '.env');
    }
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

dotenv.config({ path: findEnvFile(process.cwd()) });
// Vercel'de adres ve proxy bilinir, ayrıca yazılması gerekmez
if (process.env.VERCEL) {
  process.env.TRUST_PROXY ||= '1';
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    process.env.APP_URL ||= `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
}
// Adres bir kez yazılsın yeter
process.env.SUPABASE_URL ||= process.env.NEXT_PUBLIC_SUPABASE_URL;
// Vercel'deki Supabase bağlantısı anahtarları kendi adlarıyla yazar. Next.js derlerken
// process.env.NEXT_PUBLIC_... yazımını değerle değiştirdiği için atama takma adla yapılır.
const vars = process.env;
for (const [ours, theirs] of [
  ['NEXT_PUBLIC_SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'],
  ['SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEY'],
])
  if (!vars[ours] && vars[theirs]) vars[ours] = vars[theirs];
// .env içinde boş bırakılan isteğe bağlı değer, hiç yazılmamış sayılır
if (!process.env.CRON_SECRET) delete process.env.CRON_SECRET;

/**
 * Başlangıçta tüm zorunlu ortam değişkenlerini doğrulayan Zod şeması.
 *
 * Güvenlik Notları:
 * - Tüm secret'lar için minimum uzunluk zorunlu
 * - Production'da placeholder değerlere izin VERİLMEZ
 */
const envSchema = z.object({
  /** Node ortamı */
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  /** Express sunucu portu */
  API_PORT: z
    .string()
    .default('4000')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().int().positive()),

  /** Public API URL */
  API_URL: z.string().url().default('http://localhost:4000'),

  /** Frontend URL (CORS + email linkleri için) */
  APP_URL: z.string().url().default('http://localhost:3000'),

  /** Supabase proje URL'i */
  SUPABASE_URL: z.string().url(),

  /** NEXT_PUBLIC_ varyantına da destek ver */
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),

  /** Supabase anon key */
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(10),

  /** Supabase service role key (tam DB erişimi) */
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10),

  /** Resend email API key. Yer tutucuyken e-posta gönderilmez, kayda yazılır. */
  RESEND_API_KEY: z.string().min(1).default('placeholder'),

  /** Resend gönderici email */
  RESEND_FROM_EMAIL: z.string().email().default('hayalhanem@example.com'),

  /** Resend gönderici adı */
  RESEND_FROM_NAME: z.string().default('HayalHanem'),

  /** Iyzico API key */
  IYZICO_API_KEY: z.string().min(1).default('placeholder'),

  /** Iyzico secret key */
  IYZICO_SECRET_KEY: z.string().min(1).default('placeholder'),

  /** Iyzico base URL (sandbox veya production) */
  IYZICO_BASE_URL: z
    .string()
    .url()
    .default('https://sandbox-api.iyzipay.com'),

  /** Ücretli plan satışı. Akış iyzico sandbox'ta denenmeden 'true' yapılmamalı. */
  PAYMENTS_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),

  /** Telefon bildirimi anahtarları: `npm run bildirim-anahtari`. Boşsa bildirim kapalı. */
  VAPID_PUBLIC_KEY: z.string().default(''),
  VAPID_PRIVATE_KEY: z.string().default(''),

  /** Zamanlanmış işleri dışarıdan tetiklemek için anahtar (Vercel Cron). Boşsa uç kapalı. */
  CRON_SECRET: z.string().min(16).optional(),

  /**
   * API'nin önündeki güvenilir proxy sayısı (Railway/Render/Nginx için genelde 1).
   * 0 iken X-Forwarded-For yok sayılır; proxy arkasında 0 bırakılırsa
   * tüm ziyaretçiler tek IP görünür ve rate limit'i paylaşır.
   */
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  /** Cron job timezone */
  CRON_TIMEZONE: z.string().default('Europe/Istanbul'),

  /** Admin email listesi (virgülle ayrılmış) */
  ADMIN_EMAILS: z.string().default(''),
});

/** Zod şemasından çıkarılan TypeScript tipi */
export type Env = z.infer<typeof envSchema>;

/**
 * Tüm ortam değişkenlerini ayrıştırır ve doğrular.
 * Başlangıçta eksik veya geçersiz değişken varsa açıklayıcı hata fırlatır.
 *
 * Güvenlik:
 * - Production ortamında placeholder değerler reddedilir
 */
export function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const formatted = result.error.issues
      .map((i) => `  ✗ ${i.path.join('.')}: ${i.message}`)
      .join('\n');

    throw new Error(
      `\n❌ Environment validation failed:\n${formatted}\n\nPlease check your .env file.\n`,
    );
  }

  const env = result.data;

  // NEXT_PUBLIC_SUPABASE_URL'yi SUPABASE_URL olarak kullan
  if (env.NEXT_PUBLIC_SUPABASE_URL) {
    (env as Record<string, unknown>).SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
  }

  // Production güvenlik kontrolü: placeholder değerler kabul edilmez
  if (env.NODE_ENV === 'production') {
    const dangerousPlaceholders = [
      { key: 'SUPABASE_URL', value: env.SUPABASE_URL, contains: 'placeholder' },
      { key: 'SUPABASE_SERVICE_ROLE_KEY', value: env.SUPABASE_SERVICE_ROLE_KEY, contains: 'placeholder' },
      // Satış kapalıyken iyzico anahtarı gerekmez
      ...(env.PAYMENTS_ENABLED
        ? [
            { key: 'IYZICO_API_KEY', value: env.IYZICO_API_KEY, contains: 'placeholder' },
            { key: 'IYZICO_SECRET_KEY', value: env.IYZICO_SECRET_KEY, contains: 'placeholder' },
          ]
        : []),
    ];

    const violations = dangerousPlaceholders.filter((p) =>
      p.value.includes(p.contains),
    );

    if (violations.length > 0) {
      const keys = violations.map((v) => `  ✗ ${v.key}`).join('\n');
      throw new Error(
        `\n🚨 PRODUCTION SECURITY VIOLATION: Placeholder değerler production'da kullanılamaz:\n${keys}\n`,
      );
    }
  }

  return env;
}

/** Singleton — uygulama başlangıcında bir kez başlatılır */
export const env: Env = loadEnv();

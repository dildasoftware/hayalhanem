// Testler gerçek .env'e bağlı değildir; dotenv var olan değerlerin üzerine yazmaz.
Object.assign(process.env, {
  NODE_ENV: 'test',
  APP_URL: 'http://localhost:3000',
  SUPABASE_URL: 'http://127.0.0.1:59999',
  NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:59999',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-test-key',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-test-key',
  RESEND_API_KEY: 're_test',
  RESEND_FROM_EMAIL: 'test@example.com',
  IYZICO_API_KEY: 'test',
  IYZICO_SECRET_KEY: 'test',
  JWT_SECRET: 'x'.repeat(40),
  CRON_TIMEZONE: 'Europe/Istanbul',
});

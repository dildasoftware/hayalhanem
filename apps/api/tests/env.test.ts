import { loadEnv } from '../src/config/env';

const original = { ...process.env };
afterEach(() => {
  process.env = { ...original };
});

test('satış kapalıyken yayında iyzico ve Resend anahtarı aranmaz', () => {
  Object.assign(process.env, {
    NODE_ENV: 'production',
    IYZICO_API_KEY: 'placeholder',
    IYZICO_SECRET_KEY: 'placeholder',
    RESEND_API_KEY: 'placeholder',
  });
  expect(loadEnv().PAYMENTS_ENABLED).toBe(false);
  process.env.PAYMENTS_ENABLED = 'true';
  expect(loadEnv).toThrow(/IYZICO_API_KEY/);
});

test('yayında yer tutucu Supabase anahtarı kabul edilmez', () => {
  Object.assign(process.env, {
    NODE_ENV: 'production',
    SUPABASE_SERVICE_ROLE_KEY: 'placeholder-secret-key',
  });
  expect(loadEnv).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
});

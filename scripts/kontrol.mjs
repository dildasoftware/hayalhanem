/**
 * Supabase kurulumunu denetler: `npm run kontrol`
 * Yalnızca okur, hiçbir şeyi değiştirmez ve anahtarların değerini asla yazdırmaz.
 */

import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const root = new URL('../', import.meta.url);
const file = process.argv[2] ?? new URL('.env', root);
let problems = 0;

const good = (text) => console.log(`  ✓ ${text}`);
const bad = (text, fix) => {
  problems++;
  console.log(`  ✗ ${text}\n      → ${fix}`);
};
const finish = () => {
  console.log(
    problems
      ? `\n${problems} sorun var. Düzeltip yeniden çalıştır: npm run kontrol\n`
      : env.NEXT_PUBLIC_API_URL
        ? '\nKurulum hazır. İki ayrı terminalde: npm run dev:api ve npm run dev:web\n(.env dosyasındaki NEXT_PUBLIC_API_URL satırını silersen npm run dev:web tek başına yeter.)\n'
        : '\nKurulum hazır. Başlatmak için: npm run dev:web\n',
  );
  process.exit(problems ? 1 : 0);
};

/** Eski tip anahtarın (JWT) rolü; yeni tip anahtarda null */
function legacyRole(key) {
  try {
    return (
      JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role ?? null
    );
  } catch {
    return null;
  }
}

console.log('\n1. Ayar dosyası');
if (!existsSync(file)) {
  bad('.env dosyası yok', 'Proje klasöründe .env.example dosyasını .env adıyla kopyala.');
  finish();
}
const env = parseEnv(readFileSync(file, 'utf8'));
const url = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, '');
const publishable = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const secret = env.SUPABASE_SERVICE_ROLE_KEY;
for (const [name, value] of Object.entries({
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: publishable,
  SUPABASE_SERVICE_ROLE_KEY: secret,
})) {
  if (!value || /placeholder|YOUR_|^your-/.test(value))
    bad(`${name} doldurulmamış`, 'Supabase → Settings → API Keys sayfasından al.');
  else good(`${name} var`);
}
if (problems) finish();

if (publishable.startsWith('sb_secret_') || legacyRole(publishable) === 'service_role') {
  bad(
    'GİZLİ anahtar NEXT_PUBLIC_SUPABASE_ANON_KEY alanında, tarayıcıya sızar',
    'Bu alana publishable key yaz, gizli anahtarı Supabase panelinden yenile.',
  );
  finish();
}
if (secret.startsWith('sb_publishable_') || legacyRole(secret) === 'anon') {
  bad(
    'SUPABASE_SERVICE_ROLE_KEY alanında publishable key var',
    'Buraya secret key (sb_secret_...) yaz.',
  );
  finish();
}
good('Anahtarlar doğru alanlarda');

const ask = (path, key, headers = {}) =>
  fetch(url + path, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, ...headers },
    signal: AbortSignal.timeout(20_000),
  });

console.log('\n2. Bağlantı');
try {
  const res = await ask('/rest/v1/users?select=id&limit=1', secret);
  if (res.status === 401) {
    bad('Supabase gizli anahtarı kabul etmedi', 'Secret key değerini yeniden kopyala.');
    finish();
  }
  good('Supabase projesine ulaşıldı');
} catch {
  bad(
    'Supabase adresine ulaşılamadı',
    'Adresi (https://....supabase.co), interneti ve projenin duraklatılmadığını kontrol et.',
  );
  finish();
}

console.log('\n3. Veritabanı');
const schema = readFileSync(new URL('packages/database/schema.sql', root), 'utf8');
const tables = [...schema.matchAll(/^CREATE TABLE (\w+)/gm)].map((m) => m[1]);
const missing = [];
const closed = [];
for (const table of tables) {
  const res = await ask(`/rest/v1/${table}?select=*&limit=1`, secret);
  if (res.status === 404) missing.push(table);
  else if (!res.ok) closed.push(table);
}
if (missing.length === tables.length)
  bad(
    'Tablolar kurulmamış',
    'SQL Editor: packages/database/schema.sql içeriğini çalıştır.',
  );
else if (missing.length)
  bad(
    `Eksik tablolar: ${missing.join(', ')}`,
    'Yalnızca day_plans, ramadan_steps, push_subscriptions, gift_letters ya da ramadan_letters eksikse packages/database/migrations içinden onları ekleyen dosyaları sırayla çalıştır; başka eksik varsa schema.sql yarım kalmış.',
  );
if (closed.length)
  bad(
    `API şu tablolara erişemiyor: ${closed.join(', ')}`,
    'schema.sql dosyasının güncel hâlini çalıştır (9. bölüm yetkileri verir).',
  );
if (!missing.length && !closed.length) {
  const column = await ask('/rest/v1/users?select=ramadan_reminder&limit=1', secret);
  if (column.ok) good(`${tables.length} tablonun hepsi hazır`);
  else
    bad(
      'users tablosu eski sürüm',
      'SQL Editor: packages/database/migrations/002-ramazan-hatirlatma.sql içeriğini çalıştır.',
    );
  const res = await ask('/rest/v1/inspirations?select=id&limit=1', secret, {
    Prefer: 'count=exact',
  });
  const count = Number(res.headers.get('content-range')?.split('/')[1]);
  if (count > 0) good(`İlham sözleri yüklü (${count})`);
  else
    bad(
      'İlham sözleri yok',
      'SQL Editor: packages/database/seed.sql içeriğini çalıştır.',
    );
}

console.log('\n4. Güvenlik');
const open = [];
for (const table of tables) {
  const res = await ask(`/rest/v1/${table}?select=*&limit=1`, publishable);
  if (res.ok && (await res.json()).length) open.push(table);
}
if (open.length)
  bad(
    `Girişsiz ziyaretçi okuyabiliyor: ${open.join(', ')}`,
    'Yayına çıkma, schema.sql dosyasını kontrol et.',
  );
else good('Girişsiz ziyaretçi hiçbir tabloyu okuyamıyor');

if (!env.RESEND_API_KEY || env.RESEND_API_KEY.includes('placeholder'))
  console.log(
    '\nNot: Resend anahtarı yok, e-posta gönderilmeyecek. Uygulama yine çalışır.',
  );
finish();

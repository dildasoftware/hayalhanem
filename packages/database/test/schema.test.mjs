import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

const sql = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const USER = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
let db;

/** Supabase'in varsayılan rollerini ve geniş tablo yetkilerini taklit eder. */
const SUPABASE_BOOTSTRAP = `
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth;
  CREATE TABLE auth.users (id uuid PRIMARY KEY);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
    $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
  CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT '{}'::jsonb $$;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
`;

async function as(uid, query) {
  await db.exec(`SET test.uid = '${uid}'; SET ROLE authenticated;`);
  try {
    return await db.query(query);
  } finally {
    await db.exec('RESET ROLE');
  }
}

before(async () => {
  db = await PGlite.create({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_BOOTSTRAP);
  await db.exec(sql('schema.sql'));
  await db.exec(sql('seed.sql'));
  await db.exec(`INSERT INTO auth.users VALUES ('${USER}'), ('${OTHER}');
    INSERT INTO users (id, email, name) VALUES
    ('${USER}', 'a@example.com', 'A'), ('${OTHER}', 'b@example.com', 'B');
    INSERT INTO dreams (user_id, title, content) VALUES
    ('${USER}', 'Benim', 'x'), ('${OTHER}', 'Onun', 'y');`);
});

test('şema ve seed temiz veritabanına kurulur', async () => {
  const { rows } = await db.query('SELECT count(*)::int AS n FROM inspirations');
  assert.equal(rows[0].n, 105);
});

test('kaynağı doğrulanmamış söz kullanıcıya görünmez', async () => {
  const { rows: hidden } = await db.query(
    'SELECT count(*)::int AS n FROM inspirations WHERE NOT verified',
  );
  assert.ok(hidden[0].n > 0);
  const { rows } = await as(USER, 'SELECT verified, source_type FROM inspirations');
  assert.ok(rows.length > 0 && rows.every((r) => r.verified));
  assert.ok(rows.every((r) => r.source_type !== 'scholar'));
});

test('kullanıcı kendi planını veya sayacını değiştiremez', async () => {
  await assert.rejects(as(USER, `UPDATE users SET plan = 'oak'`), /permission denied/);
  await assert.rejects(
    as(USER, `UPDATE users SET dream_count = -99`),
    /permission denied/,
  );
});

test('kullanıcı adını değiştirebilir, yalnızca kendininkini', async () => {
  await as(USER, `UPDATE users SET name = 'Yeni'`);
  const { rows } = await db.query('SELECT name FROM users ORDER BY email');
  assert.deepEqual(
    rows.map((r) => r.name),
    ['Yeni', 'B'],
  );
});

test('plan limitini atlatan doğrudan hayal ekleme kapalı', async () => {
  await assert.rejects(
    as(USER, `INSERT INTO dreams (user_id, title, content) VALUES ('${USER}', 't', 'c')`),
    /permission denied/,
  );
});

test('kullanıcı yalnızca kendi hayalini görür', async () => {
  const { rows } = await as(USER, 'SELECT title FROM dreams');
  assert.deepEqual(rows, [{ title: 'Benim' }]);
});

test('adımlar yalnızca sahibine görünür, tarayıcıdan yazılamaz', async () => {
  await db.exec(`INSERT INTO dream_steps (dream_id, user_id, title)
    SELECT id, user_id, 'Adım: ' || title FROM dreams`);
  const { rows } = await as(USER, 'SELECT title FROM dream_steps');
  assert.deepEqual(rows, [{ title: 'Adım: Benim' }]);
  await assert.rejects(
    as(USER, `UPDATE dream_steps SET done_at = now()`),
    /permission denied/,
  );
});

test('niyet zamanlaması tutarsız olamaz', async () => {
  const insert = (cols, vals) =>
    db.query(
      `INSERT INTO intentions (user_id, title, ${cols}) VALUES ('${USER}', 't', ${vals})`,
    );
  await insert('schedule', `'daily'`);
  await insert('schedule, weekday', `'weekly', 5`);
  await assert.rejects(insert('schedule', `'weekly'`), /intentions_schedule_fields/);
  await assert.rejects(
    insert('schedule, month_day', `'daily', 3`),
    /intentions_schedule_fields/,
  );
});

test('hesap silinince kişisel verinin tamamı silinir', async () => {
  await db.exec(`INSERT INTO journal_entries (user_id, entry_date, content)
    VALUES ('${USER}', '2027-01-01', 'gizli')`);
  await db.exec(`DELETE FROM auth.users WHERE id = '${USER}'`);
  for (const table of [
    'users',
    'dreams',
    'reminders',
    'intentions',
    'journal_entries',
    'dream_steps',
  ]) {
    const col = table === 'users' ? 'id' : 'user_id';
    const { rows } = await db.query(`SELECT 1 FROM ${table} WHERE ${col} = '${USER}'`);
    assert.equal(rows.length, 0, table);
  }
});

import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

const sql = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const USER = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
let db;

/** Supabase'in rollerini taklit eder. Yeni projelerde olduğu gibi tablo yetkisi verilmez. */
const SUPABASE_BOOTSTRAP = `
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth;
  CREATE TABLE auth.users (id uuid PRIMARY KEY);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
    $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
  CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT '{}'::jsonb $$;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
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

test('API bütün tablolara erişir, girişsiz ziyaretçi hiçbirine', async () => {
  const { rows } = await db.query(`SELECT tablename AS t,
      has_table_privilege('service_role', 'public.' || tablename, 'SELECT, INSERT') AND
      has_table_privilege('service_role', 'public.' || tablename, 'UPDATE') AND
      has_table_privilege('service_role', 'public.' || tablename, 'DELETE') AS api,
      has_table_privilege('anon', 'public.' || tablename, 'SELECT') AS anon
    FROM pg_tables WHERE schemaname = 'public'`);
  assert.ok(rows.length >= 14);
  assert.deepEqual(
    rows.filter((r) => !r.api || r.anon),
    [],
  );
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

test('0 aylık süre bir hafta sayılır, diğerleri ay', async () => {
  const { rows } = await db.query(
    `SELECT fn_calculate_remind_at('2027-01-01T00:00:00Z', '[0, 1]') AS t`,
  );
  assert.deepEqual(
    rows[0].t.map((d) => d.toISOString().slice(0, 10)),
    ['2027-01-08', '2027-02-01'],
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

test('hane: kurma, katılma, sınır ve süresi dolmuş davet', async () => {
  const { rows } = await db.query(`SELECT create_household('${USER}', 'Hane') AS id`);
  const hane = rows[0].id;
  const join = (code, max = 8) =>
    db.query(`SELECT join_household('${OTHER}', '${code}', ${max})`);
  await assert.rejects(
    db.query(`SELECT create_household('${USER}', 'İkinci')`),
    /already_member/,
  );
  assert.equal((await db.query('SELECT 1 FROM households')).rows.length, 1);

  await db.exec(
    `UPDATE households SET invite_code = 'k', invite_expires_at = now() - interval '1 s'`,
  );
  await assert.rejects(join('k'), /invite_invalid/);
  await db.exec(`UPDATE households SET invite_expires_at = now() + interval '1 day'`);
  await assert.rejects(join('yanlis'), /invite_invalid/);
  await assert.rejects(join('k', 1), /household_full/);
  await join('k');
  await assert.rejects(join('k'), /already_member/);

  await db.exec(`UPDATE dreams SET household_id = '${hane}';
    INSERT INTO amens (dream_id, user_id) SELECT id, '${OTHER}' FROM dreams WHERE user_id = '${USER}';
    INSERT INTO household_letters (id, household_id, created_by, title, opens_on)
      VALUES ('33333333-3333-3333-3333-333333333333', '${hane}', '${USER}', 'Bayram', '2027-03-09');
    INSERT INTO letter_pages (letter_id, user_id, content) VALUES
      ('33333333-3333-3333-3333-333333333333', '${USER}', 'a'),
      ('33333333-3333-3333-3333-333333333333', '${OTHER}', 'b');`);
});

test('hane tabloları tarayıcıdan okunamaz; paylaşılan hayalin içeriği sızmaz', async () => {
  for (const table of [
    'households',
    'household_members',
    'amens',
    'household_letters',
    'letter_pages',
    'ramadan_letters',
    'ramadan_steps',
    'day_plans',
    'gift_letters',
  ])
    await assert.rejects(as(USER, `SELECT * FROM ${table}`), /permission denied/, table);
  const { rows } = await as(OTHER, 'SELECT title FROM dreams');
  assert.deepEqual(rows, [{ title: 'Onun' }]);
  await assert.rejects(
    as(OTHER, `SELECT join_household('${OTHER}', 'k', 8)`),
    /permission denied/,
  );
});

test('akşam başına tek kandil, serbest günlük yazısı sınırsız', async () => {
  const write = (lantern) =>
    db.query(`INSERT INTO journal_entries (user_id, entry_date, content, lantern)
      VALUES ('${USER}', '2027-02-08', 'x', ${lantern})`);
  await write('NULL');
  await write('NULL');
  await write('true');
  await assert.rejects(write('true'), /duplicate key/);
  await assert.rejects(write('false'), /check constraint/);
});

test('hesap silinince kişisel verinin tamamı silinir', async () => {
  await db.exec(`INSERT INTO journal_entries (user_id, entry_date, content)
    VALUES ('${USER}', '2027-01-01', 'gizli')`);
  await db.exec(`INSERT INTO ramadan_letters (user_id, hijri_year, opens_on, content)
    VALUES ('${USER}', 1448, '2027-03-09', 'gizli')`);
  await db.exec(`INSERT INTO ramadan_steps (user_id, hijri_year, step)
    VALUES ('${USER}', 1448, 'niyet')`);
  await db.exec(`INSERT INTO day_plans (user_id, plan_date, kind)
    VALUES ('${USER}', '2027-01-04', 'nafile')`);
  await db.exec(`INSERT INTO gift_letters (user_id, code, to_name, from_name, content, opens_on)
    VALUES ('${USER}', 'k', 'Annem', 'Ben', 'gizli', '2027-03-09')`);
  await db.exec(`DELETE FROM auth.users WHERE id = '${USER}'`);
  for (const table of [
    'users',
    'dreams',
    'reminders',
    'intentions',
    'journal_entries',
    'dream_steps',
    'household_members',
    'letter_pages',
    'ramadan_letters',
    'ramadan_steps',
    'day_plans',
    'gift_letters',
  ]) {
    const col = table === 'users' ? 'id' : 'user_id';
    const { rows } = await db.query(`SELECT 1 FROM ${table} WHERE ${col} = '${USER}'`);
    assert.equal(rows.length, 0, table);
  }
});

test('sahibi gidince hane kalanlara geçer, son kişi ayrılınca silinir', async () => {
  const { rows } = await db.query('SELECT owner_id FROM households');
  assert.deepEqual(rows, [{ owner_id: OTHER }]);

  await db.exec(`DELETE FROM household_members WHERE user_id = '${OTHER}'`);
  assert.equal((await db.query('SELECT 1 FROM households')).rows.length, 0);
  const { rows: dreams } = await db.query('SELECT household_id FROM dreams');
  assert.deepEqual(dreams, [{ household_id: null }]);
});

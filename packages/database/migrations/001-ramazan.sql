-- Ramazan defteri. YALNIZCA schema.sql bu dosyadan önceki hâliyle kurulmuş projede bir kez
-- çalıştırılır; schema.sql'in güncel hâli bunu zaten içerir.
BEGIN;

ALTER TABLE journal_entries
  ADD COLUMN lantern boolean CHECK (lantern),
  ADD UNIQUE (user_id, entry_date, lantern);

CREATE TABLE ramadan_letters (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hijri_year  int         NOT NULL,
  opens_on    date        NOT NULL,
  content     text        NOT NULL,
  written_at  timestamptz NOT NULL DEFAULT now(),
  notified_at timestamptz,
  UNIQUE (user_id, hijri_year)
);

COMMENT ON TABLE ramadan_letters IS 'A letter to oneself, sealed until the morning of Eid';
CREATE INDEX idx_ramadan_letters_due         ON ramadan_letters (opens_on) WHERE notified_at IS NULL;

ALTER TABLE ramadan_letters ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ramadan_letters FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ramadan_letters TO service_role;

COMMIT;

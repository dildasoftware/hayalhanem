-- Ramazan'a hazırlık adımları. YALNIZCA schema.sql bu dosyadan önceki hâliyle kurulmuş
-- projede, 004'ten sonra bir kez çalıştırılır; güncel schema.sql bunu zaten içerir.
BEGIN;

CREATE TABLE ramadan_steps (
  user_id     uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hijri_year  int         NOT NULL,
  step        text        NOT NULL,
  done_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, hijri_year, step)
);

COMMENT ON TABLE ramadan_steps IS 'Finished steps of the six-week preparation for Ramadan';

ALTER TABLE ramadan_steps ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ramadan_steps FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ramadan_steps TO service_role;

COMMIT;

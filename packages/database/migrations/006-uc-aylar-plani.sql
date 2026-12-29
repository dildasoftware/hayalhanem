-- Üç aylar planı. YALNIZCA schema.sql bu dosyadan önceki hâliyle kurulmuş projede,
-- 005'ten sonra bir kez çalıştırılır; güncel schema.sql bunu zaten içerir.
BEGIN;

CREATE TABLE day_plans (
  user_id     uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_date   date        NOT NULL,
  kind        text        NOT NULL CHECK (kind IN ('nafile', 'kaza', 'kuran', 'iyilik', 'ziyaret')),
  PRIMARY KEY (user_id, plan_date, kind)
);

COMMENT ON TABLE day_plans IS 'What a person set aside for a day in Rajab or Shaban';
CREATE INDEX idx_day_plans_date ON day_plans (plan_date);

ALTER TABLE day_plans ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON day_plans FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON day_plans TO service_role;

COMMIT;

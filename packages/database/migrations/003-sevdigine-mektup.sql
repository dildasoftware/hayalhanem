-- Sevdiğine mühürlü mektup. YALNIZCA schema.sql bu dosyadan önceki hâliyle kurulmuş
-- projede, 002'den sonra bir kez çalıştırılır; güncel schema.sql bunu zaten içerir.
BEGIN;

CREATE TABLE gift_letters (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code        text        NOT NULL UNIQUE,
  to_name     text        NOT NULL,
  from_name   text        NOT NULL,
  content     text        NOT NULL,
  opens_on    date        NOT NULL,
  opened_at   timestamptz,
  notified_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE gift_letters IS 'A sealed letter to someone without an account, shared by secret link';
CREATE INDEX idx_gift_letters_user           ON gift_letters (user_id, created_at DESC);
CREATE INDEX idx_gift_letters_due            ON gift_letters (opens_on) WHERE notified_at IS NULL;

ALTER TABLE gift_letters ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gift_letters FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON gift_letters TO service_role;

COMMIT;

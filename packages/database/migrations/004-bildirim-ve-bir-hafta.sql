-- Telefon bildirimi ve bir haftalık süre. YALNIZCA schema.sql bu dosyadan önceki hâliyle
-- kurulmuş projede, 003'ten sonra bir kez çalıştırılır; güncel schema.sql bunu zaten içerir.
BEGIN;

CREATE TABLE push_subscriptions (
  endpoint   text        PRIMARY KEY,
  user_id    uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  p256dh     text        NOT NULL,
  auth       text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE push_subscriptions IS 'Devices that asked for phone notifications; read only by the API';
CREATE INDEX idx_push_subscriptions_user     ON push_subscriptions (user_id);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON push_subscriptions FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON push_subscriptions TO service_role;

COMMENT ON COLUMN dreams.remind_intervals IS 'JSON array of month offsets for reminders, e.g. [1,3,6,12]; 0 = one week';

CREATE OR REPLACE FUNCTION fn_calculate_remind_at(
  p_created_at timestamptz,
  p_remind_intervals jsonb
)
RETURNS timestamptz[] AS $$
DECLARE
  result timestamptz[];
  month_offset int;
BEGIN
  IF p_remind_intervals IS NULL OR jsonb_array_length(p_remind_intervals) = 0 THEN
    RETURN NULL;
  END IF;

  FOR month_offset IN SELECT (value::int) FROM jsonb_array_elements_text(p_remind_intervals) AS value
  LOOP
    result := array_append(result, p_created_at +
      CASE WHEN month_offset = 0 THEN interval '7 days'
           ELSE (month_offset || ' months')::interval END);
  END LOOP;

  RETURN result;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMIT;

-- ============================================================================
-- HayalHanem — PostgreSQL Schema
-- Islamic-themed dream journaling SaaS platform
-- Compatible with Supabase (uses RLS, gen_random_uuid, auth.uid())
-- ============================================================================

-- ============================================================================
-- 1. EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 2. ENUM TYPES
-- ============================================================================

-- Dream life-area category
CREATE TYPE dream_category AS ENUM (
  'kariyer',   -- Career
  'aile',      -- Family
  'saglik',    -- Health
  'maddi',     -- Financial
  'manevi',    -- Spiritual
  'egitim',    -- Education
  'diger'      -- Other
);

-- Dream lifecycle status
CREATE TYPE dream_status AS ENUM (
  'active',
  'fulfilled',
  'abandoned'
);

-- User response to a reminder check-in
CREATE TYPE reminder_response AS ENUM (
  'yes',
  'partial',
  'no',
  'no_response'
);

-- Subscription plan tiers
CREATE TYPE plan_type AS ENUM (
  'free',
  'flower',  -- Mid-tier plan
  'oak'      -- Premium plan
);

-- Subscription lifecycle status
CREATE TYPE subscription_status AS ENUM (
  'active',
  'cancelled',
  'expired',
  'trial'
);

-- Billing frequency
CREATE TYPE billing_cycle AS ENUM (
  'monthly',
  'yearly'
);

-- How often a recurring intention comes due
CREATE TYPE intention_schedule AS ENUM (
  'daily',
  'weekly',
  'monthly',
  'holy_days'
);

-- Source type for inspirational content
CREATE TYPE inspiration_source_type AS ENUM (
  'quran',
  'hadith',
  'scholar',
  'dua'
);

-- Thematic category for inspirational content
CREATE TYPE inspiration_category AS ENUM (
  'sabir',          -- Patience
  'tevekkul',       -- Trust in Allah
  'dua',            -- Supplication
  'niyet',          -- Intention / Sincerity
  'hayirli_serli',  -- What seems bad may be good
  'sukur',          -- Gratitude
  'umut',           -- Hope
  'sebat'           -- Perseverance
);

-- ============================================================================
-- 3. TABLES
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 3.1 users
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  -- Hesap silinince (auth.users) profil ve tüm kişisel veriler de silinir
  id              uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email           varchar     UNIQUE NOT NULL,
  name            varchar     NOT NULL,
  avatar_url      text,
  plan            plan_type   NOT NULL DEFAULT 'free',
  plan_expires_at timestamptz,
  dream_count     int         NOT NULL DEFAULT 0,
  timezone        varchar     NOT NULL DEFAULT 'Europe/Istanbul',
  email_reminders boolean     NOT NULL DEFAULT true,
  -- Ramazan akşamı hatırlatması; kendisi açmadıkça gitmez
  ramadan_reminder boolean    NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz
);

COMMENT ON TABLE users IS 'Authenticated application users, synced from Supabase Auth';
COMMENT ON COLUMN users.plan IS 'Current subscription tier: free, flower, or oak';
COMMENT ON COLUMN users.dream_count IS 'Denormalized active dream count, maintained by trigger';
COMMENT ON COLUMN users.timezone IS 'IANA timezone used for reminder scheduling';

-- ---------------------------------------------------------------------------
-- 3.2 dreams
-- ---------------------------------------------------------------------------
CREATE TABLE dreams (
  id               uuid           PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title            varchar(200)   NOT NULL,
  content          text           NOT NULL,
  category         dream_category,
  remind_intervals jsonb          NOT NULL DEFAULT '[1, 3, 6, 12]',
  remind_at        timestamptz[],
  next_remind_at   timestamptz,
  reminded_count   int            NOT NULL DEFAULT 0,
  status           dream_status   NOT NULL DEFAULT 'active',
  fulfilled_at     timestamptz,
  is_private       boolean        NOT NULL DEFAULT true,
  tags             text[],
  created_at       timestamptz    NOT NULL DEFAULT now()
);

COMMENT ON TABLE dreams IS 'User dreams / goals with periodic reminder scheduling';
COMMENT ON COLUMN dreams.remind_intervals IS 'JSON array of month offsets for reminders, e.g. [1,3,6,12]; 0 = one week';
COMMENT ON COLUMN dreams.remind_at IS 'Pre-computed reminder timestamps derived from remind_intervals + created_at';
COMMENT ON COLUMN dreams.next_remind_at IS 'Next upcoming reminder timestamp for efficient querying';
COMMENT ON COLUMN dreams.tags IS 'Free-form user tags for organizing dreams';

-- ---------------------------------------------------------------------------
-- 3.3 reminders
-- ---------------------------------------------------------------------------
CREATE TABLE reminders (
  id           uuid              PRIMARY KEY DEFAULT gen_random_uuid(),
  dream_id     uuid              NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
  user_id      uuid              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheduled_at timestamptz       NOT NULL,
  sent_at      timestamptz,
  month_number int,
  response     reminder_response,
  note         text,
  responded_at timestamptz,
  created_at   timestamptz       NOT NULL DEFAULT now()
);

COMMENT ON TABLE reminders IS 'Individual reminder instances sent to users about their dreams';
COMMENT ON COLUMN reminders.month_number IS 'Which month offset this reminder corresponds to (e.g. 1, 3, 6, 12)';
COMMENT ON COLUMN reminders.note IS 'Optional note the user writes while answering the reminder';
COMMENT ON COLUMN reminders.response IS 'User''s self-reported progress on this dream';

-- ---------------------------------------------------------------------------
-- 3.4 inspirations
-- ---------------------------------------------------------------------------
CREATE TABLE inspirations (
  id          uuid                    PRIMARY KEY DEFAULT gen_random_uuid(),
  text        text                    NOT NULL,
  arabic_text text,
  source      varchar,
  source_type inspiration_source_type,
  category    inspiration_category,
  used_count  int                     NOT NULL DEFAULT 0,
  is_active   boolean                 NOT NULL DEFAULT true,
  -- Kaynağı denetlenmemiş söz hiçbir yerde gösterilmez
  verified    boolean                 NOT NULL DEFAULT false,
  created_at  timestamptz             NOT NULL DEFAULT now()
);

COMMENT ON TABLE inspirations IS 'Curated Islamic inspirational content (Quran, hadith, scholar quotes, duas)';
COMMENT ON COLUMN inspirations.text IS 'Turkish translation or meaning of the inspiration';
COMMENT ON COLUMN inspirations.arabic_text IS 'Original Arabic text for Quran ayets and hadiths';
COMMENT ON COLUMN inspirations.used_count IS 'How many times this inspiration has been shown as daily inspiration';

-- ---------------------------------------------------------------------------
-- 3.5 subscriptions
-- ---------------------------------------------------------------------------
CREATE TABLE subscriptions (
  id                                  uuid                PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                             uuid                NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan                                plan_type           NOT NULL,
  status                              subscription_status NOT NULL DEFAULT 'active',
  iyzico_subscription_reference_code  varchar,
  iyzico_customer_reference_code      varchar,
  -- Idempotency: her ödeme token'ı yalnızca bir kez işlenir
  iyzico_payment_token                varchar             UNIQUE,
  amount                              decimal(10,2),
  currency                            varchar             NOT NULL DEFAULT 'TRY',
  billing_cycle                       billing_cycle,
  start_date                          timestamptz,
  end_date                            timestamptz,
  cancelled_at                        timestamptz,
  created_at                          timestamptz         NOT NULL DEFAULT now()
);

COMMENT ON TABLE subscriptions IS 'Payment subscriptions managed via iyzico';
COMMENT ON COLUMN subscriptions.iyzico_subscription_reference_code IS 'iyzico subscription reference for recurring billing';
COMMENT ON COLUMN subscriptions.iyzico_customer_reference_code IS 'iyzico customer reference linking to their payment profile';
COMMENT ON COLUMN subscriptions.iyzico_payment_token IS 'Webhook idempotency key — her ödeme yalnızca bir kez işlenir';

-- ---------------------------------------------------------------------------
-- 3.6 daily_inspirations
-- ---------------------------------------------------------------------------
CREATE TABLE daily_inspirations (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  date           date        UNIQUE NOT NULL,
  inspiration_id uuid        NOT NULL REFERENCES inspirations(id),
  created_at     timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE daily_inspirations IS 'Maps each calendar date to a single inspiration shown to all users';

-- ---------------------------------------------------------------------------
-- 3.7 intentions — tekrarlayan niyetler
-- ---------------------------------------------------------------------------
CREATE TABLE intentions (
  id               uuid               PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid               NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title            varchar(200)       NOT NULL,
  note             text,
  schedule         intention_schedule NOT NULL,
  weekday          smallint           CHECK (weekday BETWEEN 0 AND 6),
  month_day        smallint           CHECK (month_day BETWEEN 1 AND 28),
  is_active        boolean            NOT NULL DEFAULT true,
  email_prompt     boolean            NOT NULL DEFAULT true,
  last_prompted_on date,
  created_at       timestamptz        NOT NULL DEFAULT now(),
  CONSTRAINT intentions_schedule_fields CHECK (
    (schedule = 'weekly') = (weekday IS NOT NULL) AND
    (schedule = 'monthly') = (month_day IS NOT NULL)
  )
);

COMMENT ON TABLE intentions IS 'Recurring spiritual intentions (daily / weekly / monthly / holy days)';
COMMENT ON COLUMN intentions.weekday IS '0 = Sunday … 6 = Saturday, only for weekly';
COMMENT ON COLUMN intentions.last_prompted_on IS 'Calendar day the last e-mail prompt was sent; prevents duplicates';

-- ---------------------------------------------------------------------------
-- 3.8 journal_entries — manevi günlük
-- ---------------------------------------------------------------------------
CREATE TABLE journal_entries (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  intention_id uuid        REFERENCES intentions(id) ON DELETE SET NULL,
  entry_date   date        NOT NULL,
  content      text        NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz,
  -- Ramazan akşamının cümlesi ise true, değilse NULL (false olmaz: NULL'lar tekil sayılmaz)
  lantern      boolean     CHECK (lantern),
  -- Bir niyet için günde tek kayıt; serbest yazılarda (NULL) sınır yok
  UNIQUE (intention_id, entry_date),
  -- Akşam başına tek kandil
  UNIQUE (user_id, entry_date, lantern)
);

COMMENT ON TABLE journal_entries IS 'Spiritual journal; optionally linked to a recurring intention';

-- ---------------------------------------------------------------------------
-- 3.9 dream_steps — hayale giden adımlar; tamamlandıkça hayalin ağacı büyür
-- ---------------------------------------------------------------------------
CREATE TABLE dream_steps (
  id         uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  dream_id   uuid         NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
  user_id    uuid         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      varchar(200) NOT NULL,
  done_at    timestamptz,
  created_at timestamptz  NOT NULL DEFAULT now()
);

COMMENT ON TABLE dream_steps IS 'Small steps towards a dream; completed ones make its tree grow';

-- ---------------------------------------------------------------------------
-- 3.10 households — hane halkı
-- Haneye yalnızca paylaşılan hayalin adı ve ağacı görünür; mektup ve adımlar sahibinde kalır.
-- ---------------------------------------------------------------------------
CREATE TABLE households (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name              varchar(80) NOT NULL,
  owner_id          uuid        REFERENCES users(id) ON DELETE SET NULL,
  -- Bağlantıyı bilen katılabilir; bu yüzden kod uzun, süreli ve yenilenebilir
  invite_code       varchar(64) UNIQUE,
  invite_expires_at timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE household_members (
  -- Birincil anahtar kullanıcı: herkes aynı anda tek bir hanede olabilir
  user_id      uuid        PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  household_id uuid        NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  joined_at    timestamptz NOT NULL DEFAULT now()
);

-- Boşsa hayal yalnızca sahibinindir
ALTER TABLE dreams
  ADD COLUMN household_id uuid REFERENCES households(id) ON DELETE SET NULL;

-- "Âmin": hayal başına kişi başı bir kez
CREATE TABLE amens (
  -- (dream_id, user_id) birincil anahtar yapılmaz: PostgREST amens'i ara tablo sayar ve
  -- dreams → users ilişkisi belirsizleşip hatırlatma sorgusunu bozar
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  dream_id   uuid        NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
  user_id    uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (dream_id, user_id)
);

-- Birlikte yazılıp seçilen günde açılan mektup
CREATE TABLE household_letters (
  id           uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid         NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  created_by   uuid         REFERENCES users(id) ON DELETE SET NULL,
  title        varchar(120) NOT NULL,
  opens_on     date         NOT NULL,
  notified_at  timestamptz,
  created_at   timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE letter_pages (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  letter_id  uuid        NOT NULL REFERENCES household_letters(id) ON DELETE CASCADE,
  user_id    uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content    text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (letter_id, user_id)
);

-- ---------------------------------------------------------------------------
-- 3.11 ramadan_letters — kendine yazılan, bayram sabahı açılan mektup
-- ---------------------------------------------------------------------------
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

-- Ramazan'a hazırlıkta tamamlanan adımlar
CREATE TABLE ramadan_steps (
  user_id     uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hijri_year  int         NOT NULL,
  step        text        NOT NULL,
  done_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, hijri_year, step)
);

COMMENT ON TABLE ramadan_steps IS 'Finished steps of the six-week preparation for Ramadan';

-- Üç aylar planı: hangi güne ne ayrıldı
CREATE TABLE day_plans (
  user_id     uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_date   date        NOT NULL,
  kind        text        NOT NULL CHECK (kind IN ('nafile', 'kaza', 'kuran', 'iyilik', 'ziyaret')),
  PRIMARY KEY (user_id, plan_date, kind)
);

COMMENT ON TABLE day_plans IS 'What a person set aside for a day in Rajab or Shaban';
CREATE INDEX idx_day_plans_date ON day_plans (plan_date);

-- ---------------------------------------------------------------------------
-- 3.12 gift_letters — bağlantıyla gönderilen, günü gelince hesapsız açılan mektup
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 3.13 push_subscriptions — telefon bildirimi isteyen cihazlar
-- ---------------------------------------------------------------------------
CREATE TABLE push_subscriptions (
  endpoint   text        PRIMARY KEY,
  user_id    uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  p256dh     text        NOT NULL,
  auth       text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE push_subscriptions IS 'Devices that asked for phone notifications; read only by the API';
COMMENT ON TABLE households IS 'A family or friend group sharing a garden';
COMMENT ON TABLE amens IS 'One amen per person per shared dream';
COMMENT ON TABLE household_letters IS 'Letters written together, sealed for everyone until opens_on';
COMMENT ON TABLE letter_pages IS 'One page per member; never returned to others before the letter opens';

-- ============================================================================
-- 4. INDEXES
-- ============================================================================

-- dreams
CREATE INDEX idx_dreams_user_id        ON dreams (user_id);
CREATE INDEX idx_dreams_status         ON dreams (status);
CREATE INDEX idx_dreams_next_remind_at ON dreams (next_remind_at) WHERE next_remind_at IS NOT NULL;
CREATE INDEX idx_dreams_category       ON dreams (category);
CREATE INDEX idx_dreams_created_at     ON dreams (created_at DESC);
CREATE INDEX idx_dreams_tags           ON dreams USING GIN (tags);

-- reminders
CREATE INDEX idx_reminders_dream_id     ON reminders (dream_id);
CREATE INDEX idx_reminders_user_id      ON reminders (user_id);
CREATE INDEX idx_reminders_scheduled_at ON reminders (scheduled_at) WHERE sent_at IS NULL;
CREATE INDEX idx_reminders_sent_at      ON reminders (sent_at);

-- inspirations
CREATE INDEX idx_inspirations_category    ON inspirations (category);
CREATE INDEX idx_inspirations_source_type ON inspirations (source_type);
CREATE INDEX idx_inspirations_is_active   ON inspirations (used_count, created_at) WHERE is_active AND verified;

-- subscriptions
CREATE INDEX idx_subscriptions_user_id ON subscriptions (user_id);
CREATE INDEX idx_subscriptions_status  ON subscriptions (status);

-- intentions & journal
CREATE INDEX idx_intentions_user_id ON intentions (user_id);
CREATE INDEX idx_intentions_active  ON intentions (id) WHERE is_active AND email_prompt;
CREATE INDEX idx_dream_steps_dream  ON dream_steps (dream_id, created_at);
CREATE INDEX idx_dream_steps_user   ON dream_steps (user_id);
CREATE INDEX idx_journal_user_date  ON journal_entries (user_id, entry_date DESC);

-- hane halkı
CREATE INDEX idx_household_members_household ON household_members (household_id);
CREATE INDEX idx_dreams_household            ON dreams (household_id) WHERE household_id IS NOT NULL;
CREATE INDEX idx_amens_user                  ON amens (user_id);
CREATE INDEX idx_letters_household           ON household_letters (household_id);
CREATE INDEX idx_letters_due                 ON household_letters (opens_on) WHERE notified_at IS NULL;
CREATE INDEX idx_letter_pages_user           ON letter_pages (user_id);
CREATE INDEX idx_ramadan_letters_due         ON ramadan_letters (opens_on) WHERE notified_at IS NULL;
CREATE INDEX idx_gift_letters_user           ON gift_letters (user_id, created_at DESC);
CREATE INDEX idx_gift_letters_due            ON gift_letters (opens_on) WHERE notified_at IS NULL;
CREATE INDEX idx_push_subscriptions_user     ON push_subscriptions (user_id);

-- daily_inspirations
CREATE INDEX idx_daily_inspirations_date           ON daily_inspirations (date DESC);
CREATE INDEX idx_daily_inspirations_inspiration_id ON daily_inspirations (inspiration_id);

-- ============================================================================
-- 5. FUNCTIONS & TRIGGERS
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 5.1 Auto-update updated_at on users
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER trg_journal_updated_at
  BEFORE UPDATE ON journal_entries
  FOR EACH ROW
  EXECUTE FUNCTION fn_set_updated_at();

-- ---------------------------------------------------------------------------
-- 5.2 Increment / decrement dream_count on users
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_update_dream_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE users SET dream_count = dream_count + 1 WHERE id = NEW.user_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE users SET dream_count = dream_count - 1 WHERE id = OLD.user_id;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Handle status changes: only count 'active' dreams
    IF OLD.status = 'active' AND NEW.status != 'active' THEN
      UPDATE users SET dream_count = dream_count - 1 WHERE id = NEW.user_id;
    ELSIF OLD.status != 'active' AND NEW.status = 'active' THEN
      UPDATE users SET dream_count = dream_count + 1 WHERE id = NEW.user_id;
    END IF;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_dreams_count
  AFTER INSERT OR DELETE OR UPDATE OF status ON dreams
  FOR EACH ROW
  EXECUTE FUNCTION fn_update_dream_count();

-- ---------------------------------------------------------------------------
-- 5.3 Calculate remind_at array from remind_intervals and created_at
-- ---------------------------------------------------------------------------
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

COMMENT ON FUNCTION fn_calculate_remind_at IS 'Computes an array of reminder timestamps by adding month offsets to a base timestamp';

-- ---------------------------------------------------------------------------
-- 5.4 Auto-populate remind_at and next_remind_at on dream insert/update
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_set_dream_reminders()
RETURNS TRIGGER AS $$
DECLARE
  computed_remind_at timestamptz[];
  next_ts timestamptz;
BEGIN
  -- Compute the full remind_at array
  computed_remind_at := fn_calculate_remind_at(NEW.created_at, NEW.remind_intervals);
  NEW.remind_at := computed_remind_at;

  -- Find the earliest future reminder
  SELECT MIN(t)
    INTO next_ts
    FROM unnest(computed_remind_at) AS t
   WHERE t > now();

  NEW.next_remind_at := next_ts;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_dreams_set_reminders
  BEFORE INSERT OR UPDATE OF remind_intervals ON dreams
  FOR EACH ROW
  EXECUTE FUNCTION fn_set_dream_reminders();

-- ---------------------------------------------------------------------------
-- 5.5 Haneden ayrılma: paylaşılan hayaller sahibine döner, hane sahipsiz kalmaz
-- Çıkarılma, ayrılma ve hesap silme aynı yoldan geçer.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_household_member_left()
RETURNS TRIGGER AS $$
DECLARE
  heir uuid;
BEGIN
  UPDATE dreams SET household_id = NULL
   WHERE user_id = OLD.user_id AND household_id = OLD.household_id;

  SELECT user_id INTO heir
    FROM household_members
   WHERE household_id = OLD.household_id
   ORDER BY joined_at, user_id
   LIMIT 1;

  IF heir IS NULL THEN
    DELETE FROM households WHERE id = OLD.household_id;
  ELSE
    UPDATE households SET owner_id = heir
     WHERE id = OLD.household_id AND (owner_id IS NULL OR owner_id = OLD.user_id);
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_household_member_left
  AFTER DELETE ON household_members
  FOR EACH ROW
  EXECUTE FUNCTION fn_household_member_left();

-- ---------------------------------------------------------------------------
-- 5.6 Hane kurma ve katılma: tek işlemde, yarım kalamaz
-- Hata metinleri API'de Türkçe mesaja çevrilir.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION create_household(p_user uuid, p_name text)
RETURNS uuid AS $$
DECLARE
  new_id uuid;
BEGIN
  INSERT INTO households (name, owner_id) VALUES (p_name, p_user) RETURNING id INTO new_id;
  INSERT INTO household_members (user_id, household_id) VALUES (p_user, new_id);
  RETURN new_id;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'already_member';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION join_household(p_user uuid, p_code text, p_max int)
RETURNS uuid AS $$
DECLARE
  target uuid;
BEGIN
  -- Satır kilidi: aynı anda gelen iki kişi sınırı aşamaz
  SELECT id INTO target
    FROM households
   WHERE invite_code = p_code AND invite_expires_at > now()
     FOR UPDATE;
  IF target IS NULL THEN
    RAISE EXCEPTION 'invite_invalid';
  END IF;
  IF (SELECT count(*) FROM household_members WHERE household_id = target) >= p_max THEN
    RAISE EXCEPTION 'household_full';
  END IF;
  INSERT INTO household_members (user_id, household_id) VALUES (p_user, target);
  RETURN target;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'already_member';
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE dreams             ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders          ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspirations       ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_inspirations ENABLE ROW LEVEL SECURITY;
ALTER TABLE intentions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries    ENABLE ROW LEVEL SECURITY;
ALTER TABLE dream_steps        ENABLE ROW LEVEL SECURITY;
-- Hane tablolarına bilerek politika yazılmaz: tarayıcı hiç okuyamaz, kimin neyi
-- göreceğine (özellikle açılmamış mektup sayfalarına) yalnızca API karar verir.
ALTER TABLE households         ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_members  ENABLE ROW LEVEL SECURITY;
ALTER TABLE amens              ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_letters  ENABLE ROW LEVEL SECURITY;
ALTER TABLE letter_pages       ENABLE ROW LEVEL SECURITY;
ALTER TABLE ramadan_letters    ENABLE ROW LEVEL SECURITY;
ALTER TABLE ramadan_steps      ENABLE ROW LEVEL SECURITY;
ALTER TABLE day_plans          ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_letters       ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 6.1 users policies
-- ---------------------------------------------------------------------------
-- Users can read their own profile
CREATE POLICY users_select_own ON users
  FOR SELECT
  USING (id = auth.uid());

-- Users can update their own profile
CREATE POLICY users_update_own ON users
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Users can insert their own profile (on sign-up)
CREATE POLICY users_insert_own ON users
  FOR INSERT
  WITH CHECK (id = auth.uid());

-- ---------------------------------------------------------------------------
-- 6.2 dreams policies
-- ---------------------------------------------------------------------------
-- Users can see their own dreams
CREATE POLICY dreams_select_own ON dreams
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can insert their own dreams
CREATE POLICY dreams_insert_own ON dreams
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own dreams
CREATE POLICY dreams_update_own ON dreams
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own dreams
CREATE POLICY dreams_delete_own ON dreams
  FOR DELETE
  USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 6.3 reminders policies
-- ---------------------------------------------------------------------------
CREATE POLICY reminders_select_own ON reminders
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY reminders_insert_own ON reminders
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY reminders_update_own ON reminders
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY reminders_delete_own ON reminders
  FOR DELETE
  USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 6.4 inspirations policies (public read, admin write)
-- ---------------------------------------------------------------------------
-- Everyone can read active, source-checked inspirations
CREATE POLICY inspirations_select_all ON inspirations
  FOR SELECT
  USING (is_active AND verified);

-- Only service_role (server-side) can insert/update/delete inspirations
-- These are implicitly denied for authenticated users because no policy grants them

-- ---------------------------------------------------------------------------
-- 6.5 subscriptions policies
-- ---------------------------------------------------------------------------
CREATE POLICY subscriptions_select_own ON subscriptions
  FOR SELECT
  USING (user_id = auth.uid());

-- Only service_role can manage subscriptions (insert/update/delete via backend)
-- No insert/update/delete policies for authenticated users

-- ---------------------------------------------------------------------------
-- 6.6 daily_inspirations policies (public read)
-- ---------------------------------------------------------------------------
CREATE POLICY daily_inspirations_select_all ON daily_inspirations
  FOR SELECT
  USING (true);

-- Only service_role can manage daily inspirations (via cron/backend)

-- ---------------------------------------------------------------------------
-- 6.7 intentions & journal policies (yazma yalnızca backend üzerinden)
-- ---------------------------------------------------------------------------
CREATE POLICY intentions_select_own ON intentions
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY journal_select_own ON journal_entries
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY dream_steps_select_own ON dream_steps
  FOR SELECT
  USING (user_id = auth.uid());

-- ============================================================================
-- 7. ADMIN / SERVICE ROLE POLICIES
-- Supabase service_role key bypasses RLS by default, so these are not
-- strictly needed. However, if you want explicit admin policies:
-- ============================================================================

-- Admin full access policies (using supabase admin role check)
-- These allow the service_role or a future admin role to manage all rows.
-- service_role already bypasses RLS in Supabase, but these are here for clarity.

CREATE POLICY admin_all_users ON users
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY admin_all_dreams ON dreams
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY admin_all_reminders ON reminders
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY admin_all_inspirations ON inspirations
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY admin_all_subscriptions ON subscriptions
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY admin_all_daily_inspirations ON daily_inspirations
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- ============================================================================
-- 8. UTILITY FUNCTIONS
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 8.1 Atomic inspiration used_count increment
-- Race condition olmadan kullanım sayısını artırır.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION increment_inspiration_used_count(
  inspiration_id uuid
)
RETURNS void AS $$
BEGIN
  UPDATE inspirations
  SET used_count = used_count + 1
  WHERE id = inspiration_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION increment_inspiration_used_count IS
  'Atomic used_count increment — race condition yok (PostgreSQL row lock).';

-- ---------------------------------------------------------------------------
-- 8.2 Subscriptions unique index on iyzico_payment_token
-- ---------------------------------------------------------------------------
CREATE UNIQUE INDEX idx_subscriptions_payment_token
  ON subscriptions (iyzico_payment_token)
  WHERE iyzico_payment_token IS NOT NULL;

-- ============================================================================
-- 9. TABLE PRIVILEGES
-- Supabase yeni tablolara kendiliğinden yetki vermez (yeni projelerde Mayıs 2026'dan beri),
-- eski projelerde ise herkese verir. İki durumda da aynı sonuç çıksın diye önce hepsi
-- kapatılır, sonra yalnızca gereken açılır. Yeni tablo ekleyen buraya da eklemeli.
--
-- Tüm yazma işlemleri Express API (service_role) üzerinden geçer; plan limiti
-- ve ödeme kuralları orada uygulanır. Tarayıcıdaki anahtar doğrudan yazamaz
-- (aksi hâlde kullanıcı kendi plan'ını 'oak' yapabilir).
-- ============================================================================
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;

-- Okuma: hangi satırları göreceğini RLS politikaları belirler. Hane tabloları yok; onları ve
-- günü gelmemiş mektupları saklayan ramadan_letters ile gift_letters'ı, ramadan_steps, day_plans ve
-- bildirim adreslerini yalnızca API okur.
GRANT SELECT
  ON users, dreams, reminders, inspirations, subscriptions, daily_inspirations,
     intentions, journal_entries, dream_steps
  TO authenticated;

-- Kullanıcı yalnızca zararsız profil alanlarını doğrudan güncelleyebilir
GRANT UPDATE (name, avatar_url, timezone) ON users TO authenticated;

-- Sayaç fonksiyonu yalnızca backend tarafından çağrılır
REVOKE EXECUTE ON FUNCTION increment_inspiration_used_count(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_inspiration_used_count(uuid) TO service_role;

-- Hane işlemlerini kimin adına yapılacağına API karar verir
REVOKE EXECUTE ON FUNCTION create_household(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION create_household(uuid, text) TO service_role;
REVOKE EXECUTE ON FUNCTION join_household(uuid, text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION join_household(uuid, text, int) TO service_role;

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================

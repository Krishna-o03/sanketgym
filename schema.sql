-- IronPulse Personal Gym Tracker — Optional Neon / Netlify DB (PostgreSQL) Schema
CREATE TABLE IF NOT EXISTS user_vault (
  vault_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_vault_updated_at ON user_vault (updated_at DESC);

-- Per-user display settings (decision D27): time zone, time format, home city, panchangam style, text size.
-- Encrypted like profiles (the home city says where someone lives); one row per user.
CREATE TABLE user_settings (
  user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data       TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

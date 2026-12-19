-- Contact page messages, kept when they cannot be emailed to the site owner (decision D29).
-- Name, email, topic and text are only ever in data, encrypted by the app. Removed after 180 days.
CREATE TABLE contact_messages (
  id         TEXT PRIMARY KEY,
  data       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX contact_messages_created ON contact_messages(created_at);

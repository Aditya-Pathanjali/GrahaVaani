-- Sign-in with a username and password, no email needed (decision D25).
-- Email stays possible (LOGIN_WITH=email) for later, so the email column is kept but no longer required.
ALTER TABLE users ADD COLUMN username TEXT UNIQUE;            -- stored lower-cased
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE users ADD CONSTRAINT users_has_login CHECK (username IS NOT NULL OR email IS NOT NULL);

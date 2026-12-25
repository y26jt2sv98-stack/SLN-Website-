-- Rate limits and sign-in lockouts: one counter per visitor fingerprint per time window. The fingerprint is a salted
-- hash that changes daily, so no IP address is ever stored.
CREATE TABLE IF NOT EXISTS rate (
  k TEXT NOT NULL,
  w INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (k, w)
);
-- Who looked at or exported the submissions, and every failed sign-in.
CREATE TABLE IF NOT EXISTS admin_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  action TEXT NOT NULL,
  ok INTEGER NOT NULL,
  who TEXT,
  country TEXT
);

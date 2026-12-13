CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  form TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  data TEXT NOT NULL,
  country TEXT
);
CREATE INDEX IF NOT EXISTS submissions_form ON submissions (form, created_at);

-- Emails collected by free-resource unlock pages such as /lumen.
CREATE TABLE IF NOT EXISTS resource_leads (
  id TEXT PRIMARY KEY,
  resource TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  x_identity TEXT,
  marketing_opt_in INTEGER NOT NULL DEFAULT 0,
  unsubscribe_token TEXT NOT NULL UNIQUE,
  unsubscribed_at TEXT,
  file_emailed INTEGER NOT NULL DEFAULT 0,
  last_emailed_at TEXT,
  ip_hash TEXT,
  unlock_count INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  UNIQUE (resource, email)
);

CREATE INDEX IF NOT EXISTS idx_resource_leads_created_at
  ON resource_leads(resource, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_resource_leads_ip_hash
  ON resource_leads(ip_hash, last_emailed_at);

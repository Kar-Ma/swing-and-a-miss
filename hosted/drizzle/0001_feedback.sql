CREATE TABLE feedback (
  received_utc TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  play_again TEXT CHECK (play_again IN ('Yes','Maybe','No')),
  comment TEXT CHECK (length(comment) <= 1200),
  submission_id TEXT PRIMARY KEY NOT NULL,
  CHECK (play_again IS NOT NULL OR length(coalesce(comment,'')) > 0)
);

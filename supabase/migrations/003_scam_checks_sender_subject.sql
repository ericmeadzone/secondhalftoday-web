-- Add sender and subject to scam_checks (optional, for email-style scans)
alter table public.scam_checks
  add column if not exists sender text,
  add column if not exists subject text;

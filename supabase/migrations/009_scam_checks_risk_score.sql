-- Add risk_score to scam_checks (0-100 from weighted scoring; null for legacy rows)
alter table public.scam_checks
  add column if not exists risk_score smallint;

comment on column public.scam_checks.risk_score is 'Scam risk score 0-100 from email-scam analysis; null if from older scan.';

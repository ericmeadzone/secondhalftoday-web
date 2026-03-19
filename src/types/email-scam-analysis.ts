export type EmailScamRiskLevel = "Low" | "Medium" | "High" | "Critical";

export type EmailScamType =
  | "phishing"
  | "impersonation"
  | "business email compromise"
  | "tech support scam"
  | "account takeover attempt"
  | "payment fraud"
  | "elder fraud"
  | "benign / likely legitimate";

export type PatternSeverity = "low" | "medium" | "high" | "critical";

export interface DetectedPattern {
  pattern: string;
  severity: PatternSeverity;
  evidence: string;
}

export interface EmailScamAnalysisInput {
  body: string;
  subject?: string;
  displayName?: string;
  fromAddress?: string;
  replyTo?: string;
  linkTexts?: string[];
  attachmentNames?: string[];
}

export interface EmailScamAnalysisResult {
  risk_score: number;
  risk_level: EmailScamRiskLevel;
  scam_types: EmailScamType[];
  detected_patterns: DetectedPattern[];
  plain_english_explanation: string;
  recommended_actions: string[];
  warning_banner: string;
  safe_verification_steps: string[];
}

/** Weighted keyword-driven scoring output (taxonomy-based engine) */
export interface MatchedTerm {
  term: string;
  category: string;
  weight: number;
  evidence: string;
}

export interface ComboBonus {
  combo: string;
  bonus: number;
  reason: string;
}

export interface ContextMultiplier {
  multiplier: string;
  value: number;
  reason: string;
}

export interface DampenerApplied {
  signal: string;
  value: number;
  reason: string;
}

export type EmailScamTypeWeighted =
  | "phishing"
  | "impersonation"
  | "business email compromise"
  | "credential theft"
  | "payment fraud"
  | "elder fraud"
  | "delivery scam"
  | "government benefits scam"
  | "tech support scam"
  | "account takeover attempt"
  | "investment scam"
  | "benign / likely legitimate";

export interface EmailScamWeightedResult {
  risk_score: number;
  risk_level: EmailScamRiskLevel;
  matched_terms: MatchedTerm[];
  combo_bonuses: ComboBonus[];
  context_multipliers: ContextMultiplier[];
  dampeners: DampenerApplied[];
  scam_types: EmailScamTypeWeighted[];
  plain_english_explanation: string;
  warning_banner: string;
  recommended_actions: string[];
  safe_verification_steps: string[];
}

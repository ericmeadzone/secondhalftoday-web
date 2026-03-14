export type ScamSeverity = "high" | "medium" | "low";

export interface ScamCheckResult {
  flagged: boolean;
  matches: Array<{
    category: string;
    severity: ScamSeverity;
    message: string;
    match: string;
  }>;
}

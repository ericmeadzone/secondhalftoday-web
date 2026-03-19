export interface ScamCheckRecord {
  id: string;
  user_id: string;
  text_preview: string;
  sender: string | null;
  subject: string | null;
  flagged: boolean;
  matches?: Array<{
    category: string;
    severity: "high" | "medium" | "low";
    message: string;
    match: string;
  }>;
  risk_score?: number | null;
  created_at: string;
}

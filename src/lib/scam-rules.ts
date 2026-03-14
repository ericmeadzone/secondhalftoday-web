export interface ScamRule {
  id: string;
  pattern: RegExp | string;
  category: string;
  severity: "high" | "medium" | "low";
  message: string;
}

export const SCAM_RULES: ScamRule[] = [
  {
    id: "urgent-action",
    pattern: /(urgent|immediately|act now|limited time|last chance)/i,
    category: "pressure",
    severity: "high",
    message: "Creates urgency to rush decisions",
  },
  {
    id: "verify-identity",
    pattern: /(verify (your )?account|confirm (your )?identity|suspended|locked)/i,
    category: "phishing",
    severity: "high",
    message: "May impersonate a trusted organization",
  },
  {
    id: "prize-winner",
    pattern: /(winner|prize|you('ve| have) won|congratulations)/i,
    category: "sweepstakes",
    severity: "medium",
    message: "Common scam tactic—legitimate prizes rarely require fees",
  },
  {
    id: "wire-transfer",
    pattern: /(wire (transfer|money)|send (gift )?cards|bitcoin|cryptocurrency)/i,
    category: "payment",
    severity: "high",
    message: "Scammers often demand untraceable payment methods",
  },
];

export function checkAgainstRules(text: string): Array<ScamRule & { match: string }> {
  const results: Array<ScamRule & { match: string }> = [];

  for (const rule of SCAM_RULES) {
    const pattern =
      typeof rule.pattern === "string" ? new RegExp(rule.pattern, "i") : rule.pattern;
    const match = text.match(pattern);
    if (match) {
      results.push({ ...rule, match: match[0] });
    }
  }

  return results;
}

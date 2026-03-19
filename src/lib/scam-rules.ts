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
  // Government / tax impersonation
  {
    id: "gov-irs",
    pattern: /(IRS|tax refund|arrest warrant|Social Security (administration)?|SSA|back (taxes|owed)|tax (authority|department))/i,
    category: "impersonation",
    severity: "high",
    message: "Government agencies do not demand payment or personal details by email or text",
  },
  // Tech support / fake virus
  {
    id: "tech-support",
    pattern: /(your (computer|device) (has|is infected)|call (this )?number (to )?fix|Microsoft (support|technical)|remote (access|desktop) (to )?fix)/i,
    category: "tech-support",
    severity: "high",
    message: "Legitimate companies do not cold-contact you to fix your device or demand remote access",
  },
  // Secrecy / don't tell anyone
  {
    id: "secrecy",
    pattern: /(don'?t tell (anyone|your (bank|family))|keep this (confidential|secret|between us)|tell no one|urgent (and )?confidential)/i,
    category: "pressure",
    severity: "high",
    message: "Scammers often insist on secrecy to isolate you from people who might intervene",
  },
  // Inheritance / advance fee
  {
    id: "inheritance",
    pattern: /(inheritance|deceased (relative|client)|unclaimed (funds|money)|percentage of (the )?(funds|transfer)|release (the )?funds)/i,
    category: "advance-fee",
    severity: "high",
    message: "Fake inheritance or unclaimed-fund offers often require upfront fees or personal details",
  },
  // Account compromise / login alert
  {
    id: "account-compromise",
    pattern: /(someone (logged in|accessed your)|unusual (activity|login)|secure your account (now|immediately)|we (detected|noticed) (suspicious|unauthorized))/i,
    category: "phishing",
    severity: "high",
    message: "Verify account alerts by logging in directly—never use links in the message",
  },
  // Fake invoice / overdue threat
  {
    id: "fake-invoice",
    pattern: /(unpaid invoice|overdue (payment|invoice)|pay (now|within) (24|48) hours|account (will be )?(suspended|closed)|final notice)/i,
    category: "payment",
    severity: "medium",
    message: "Scammers impersonate vendors or services; confirm any invoice via official channels",
  },
  // Click / update link phishing
  {
    id: "click-update",
    pattern: /(click (here|the link)|update (your )?(information|details|account)|confirm (your )?(email|details)|reactivate (your )?account)/i,
    category: "phishing",
    severity: "medium",
    message: "Links in messages can lead to fake sites; go to the real site yourself to update info",
  },
  // Romance / overseas / need money
  {
    id: "romance-overseas",
    pattern: /(I('m| am) (overseas|in (the )?military|stuck abroad)|need (money|funds) (for|to) (travel|medical|visa)|can'?t access (my )?(bank|account))/i,
    category: "romance",
    severity: "high",
    message: "Scammers often pose as romantic interests and invent emergencies requiring money",
  },
  // Too good to be true / guaranteed
  {
    id: "guaranteed-returns",
    pattern: /(guaranteed (returns|profit|income)|risk-?free|double your (money|investment)|no (risk|loss)|get rich (quick|fast))/i,
    category: "investment",
    severity: "medium",
    message: "Guaranteed or risk-free returns are common signs of investment fraud",
  },
  // Grandparent / relative in distress
  {
    id: "relative-distress",
    pattern: /(grandchild|grandson|granddaughter|in jail|bail (money)?|need (cash|money) (right now|urgently)|don'?t tell (mom|dad|parents))/i,
    category: "impersonation",
    severity: "high",
    message: "Scammers impersonate family in emergencies; verify by calling the person on a known number",
  },
  // Account takeover
  {
    id: "account-takeover",
    pattern: /(account (has been )?(taken over|compromised|hijacked)|someone (took over|hijacked) (your )?account|regain (access to )?(your )?account|account takeover|prevent (account )?takeover)/i,
    category: "phishing",
    severity: "high",
    message: "Account takeover claims are used to steal credentials; sign in only via the official app or website",
  },
  // Subscription expired
  {
    id: "subscription-expired",
    pattern: /(subscription (has )?expired|your subscription (has )?expired|renew (your )?subscription (now|to)|subscription (ended|lapsed)|reactivate (your )?subscription|avoid (losing|disruption))/i,
    category: "phishing",
    severity: "medium",
    message: "Fake subscription-expired messages often lead to credential theft; check your account in the real app or site",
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

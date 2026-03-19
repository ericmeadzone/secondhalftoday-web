import type {
  EmailScamAnalysisInput,
  EmailScamAnalysisResult,
  EmailScamRiskLevel,
  EmailScamType,
  DetectedPattern,
  PatternSeverity,
} from "@/types/email-scam-analysis";

/** Pattern definition for content-based scam detection */
interface EmailScamPatternDef {
  id: string;
  category: string;
  severity: PatternSeverity;
  message: string;
  regex: RegExp;
  /** Which scam_type(s) this can indicate */
  scamTypes: EmailScamType[];
}

const EMAIL_SCAM_PATTERNS: EmailScamPatternDef[] = [
  // 1. Urgency / pressure
  {
    id: "urgency-act-now",
    category: "urgency_pressure",
    severity: "high",
    message: "Urgency or pressure language to force quick action",
    regex: /(act now|immediate(ly)?\s+action\s+required|your account will be (closed|suspended)\s+(today|within)|within\s+\d+\s+(hours?|minutes?)|do not delay|respond (immediately|right away)|deadline\s+(is|today))/i,
    scamTypes: ["phishing", "elder fraud"],
  },
  {
    id: "urgency-generic",
    category: "urgency_pressure",
    severity: "medium",
    message: "Time-pressure wording",
    regex: /(urgent|asap|limited time|last chance|expires (soon|today)|time-?sensitive)/i,
    scamTypes: ["phishing"],
  },
  // 2. Fear / threat
  {
    id: "threat-arrest-legal",
    category: "fear_threat",
    severity: "critical",
    message: "Threat of arrest or legal action",
    regex: /(arrest (warrant|you)|legal action|lawsuit|sued|warrant for (your )?arrest|police (will|are coming))/i,
    scamTypes: ["impersonation", "elder fraud"],
  },
  {
    id: "threat-account-closure",
    category: "fear_threat",
    severity: "high",
    message: "Threat of account closure or service shutoff",
    regex: /(account (will be )?(closed|suspended|locked)|service (will be )?shut off|disconnect(ed)?|lose access|verify immediately or lose)/i,
    scamTypes: ["phishing", "account takeover attempt"],
  },
  {
    id: "threat-suspicious-activity",
    category: "fear_threat",
    severity: "high",
    message: "Claims of suspicious activity or compromised account",
    regex: /(we detected suspicious activity|suspicious (activity|login)|compromised account|unauthorized access|fraud (alert|lock))/i,
    scamTypes: ["phishing", "account takeover attempt"],
  },
  {
    id: "threat-penalties-fees",
    category: "fear_threat",
    severity: "medium",
    message: "Threats of late fees, penalties, or fines",
    regex: /(late (fee|fees)|penalt(y|ies)|fine(s)?|outstanding balance|pay (now|immediately) (to )?avoid)/i,
    scamTypes: ["payment fraud", "phishing"],
  },
  // 3. Money / payment requests
  {
    id: "payment-wire-gift-crypto",
    category: "money_payment",
    severity: "critical",
    message: "Request for wire transfer, gift cards, or cryptocurrency",
    regex: /(wire (transfer|money)|gift card(s)?|bitcoin|cryptocurrency|venmo|zelle|send (money|funds))/i,
    scamTypes: ["payment fraud", "business email compromise", "elder fraud"],
  },
  {
    id: "payment-invoice-now",
    category: "money_payment",
    severity: "high",
    message: "Pressure to pay an invoice or balance immediately",
    regex: /(pay (this )?invoice (now)?|outstanding balance|pay (now|within)|overdue (payment|invoice))/i,
    scamTypes: ["payment fraud", "business email compromise"],
  },
  {
    id: "payment-change-instructions",
    category: "money_payment",
    severity: "critical",
    message: "Request to change payment or wiring instructions",
    regex: /(new (bank account|wiring instructions|payment details)|updated (wire|bank) (instructions)?|change (payment|direct deposit|payroll)|new account (for|to) (pay|wire))/i,
    scamTypes: ["business email compromise", "payment fraud"],
  },
  // 4. Sensitive information requests
  {
    id: "sensitive-passwords-otp",
    category: "sensitive_info",
    severity: "critical",
    message: "Request for password or one-time codes",
    regex: /(your password|one-?time (code|passcode|password)|OTP|MFA code|verification code|send (us )?the code)/i,
    scamTypes: ["phishing", "account takeover attempt"],
  },
  {
    id: "sensitive-ssn-medicare",
    category: "sensitive_info",
    severity: "critical",
    message: "Request for Social Security, Medicare, or government ID",
    regex: /(Social Security (number)?|SSN|Medicare (number|card)|driver'?s? license|passport (photo|number)|tax (ID|identification)|verify (your )?identity)/i,
    scamTypes: ["impersonation", "elder fraud", "phishing"],
  },
  {
    id: "sensitive-bank-card",
    category: "sensitive_info",
    severity: "critical",
    message: "Request for bank or credit card details",
    regex: /(bank (account|routing)|credit card (number)?|CVV|card (number|details)|account number)/i,
    scamTypes: ["phishing", "payment fraud"],
  },
  // 5. Impersonation of trusted entities
  {
    id: "impersonation-gov",
    category: "impersonation",
    severity: "high",
    message: "Impersonation of government or benefits agency",
    regex: /(IRS|Social Security (Administration)?|SSA|Medicare|Medicaid|FTC|FBI|treasury)/i,
    scamTypes: ["impersonation", "elder fraud"],
  },
  {
    id: "impersonation-banks",
    category: "impersonation",
    severity: "high",
    message: "Impersonation of bank or financial institution",
    regex: /(Chase|Bank of America|Wells Fargo|Citibank|your bank|credit union)/i,
    scamTypes: ["impersonation", "phishing"],
  },
  {
    id: "impersonation-tech-retail",
    category: "impersonation",
    severity: "high",
    message: "Impersonation of tech or retail company",
    regex: /(Amazon|Apple|Microsoft|PayPal|DocuSign|FedEx|UPS|USPS)/i,
    scamTypes: ["impersonation", "phishing", "tech support scam"],
  },
  {
    id: "impersonation-family-support",
    category: "impersonation",
    severity: "critical",
    message: "Impersonation of family, employer, or professional",
    regex: /(grandchild|grandson|granddaughter|CEO|your (boss|employer)|attorney|lawyer|realtor|title company|escrow|tech support)/i,
    scamTypes: ["impersonation", "elder fraud", "business email compromise"],
  },
  // 6. Account / login bait
  {
    id: "account-password-reset",
    category: "account_login_bait",
    severity: "high",
    message: "Password reset or account confirmation you did not request",
    regex: /(password reset|reset your password|unusual sign-?in (attempt)?|confirm your account|unlock (your )?(mailbox|account)|storage is full|email will be deactivated)/i,
    scamTypes: ["phishing", "account takeover attempt"],
  },
  {
    id: "account-verify-unlock",
    category: "account_login_bait",
    severity: "high",
    message: "Request to verify or unlock account",
    regex: /(verify (your )?account|confirm (your )?identity|account (suspended|locked)|reactivate)/i,
    scamTypes: ["phishing", "account takeover attempt"],
  },
  // 7. Attachment / link bait
  {
    id: "attachment-invoice-doc",
    category: "attachment_link_bait",
    severity: "high",
    message: "Urgent request to open attachment or document",
    regex: /(open the (attached|enclosed)|view (secure )?document|download (receipt|invoice)|voice message|shipping (notice|label)|payroll|secure message)/i,
    scamTypes: ["phishing", "business email compromise"],
  },
  {
    id: "link-vague-pressure",
    category: "attachment_link_bait",
    severity: "medium",
    message: "Vague or pressure-based link wording",
    regex: /(click (here|the link)|click (below|to (view|confirm))|follow this link)/i,
    scamTypes: ["phishing"],
  },
  // 8. Too-good-to-be-true
  {
    id: "tgbt-sweepstakes",
    category: "too_good_to_be_true",
    severity: "high",
    message: "Sweepstakes or prize you did not enter",
    regex: /(winner|prize|you('ve| have) won|congratulations|claim your (prize|reward))/i,
    scamTypes: ["elder fraud", "phishing"],
  },
  {
    id: "tgbt-inheritance-refund",
    category: "too_good_to_be_true",
    severity: "high",
    message: "Unexpected inheritance or refund",
    regex: /(inheritance|unclaimed (funds|money|refund)|refund (you (are )?due|available)|deceased (relative|client))/i,
    scamTypes: ["payment fraud", "elder fraud"],
  },
  {
    id: "tgbt-investment",
    category: "too_good_to_be_true",
    severity: "high",
    message: "Guaranteed or risk-free investment claims",
    regex: /(guaranteed (returns|profit)|risk-?free|double your (money|investment)|get rich|miracle (cure|product))/i,
    scamTypes: ["payment fraud", "elder fraud"],
  },
  // 9. Emotional manipulation
  {
    id: "emotional-grandparent",
    category: "emotional_manipulation",
    severity: "critical",
    message: "Grandparent or family emergency scam",
    regex: /(grandchild|grandson|granddaughter|in jail|bail (money)?|don'?t tell (mom|dad|parents|anyone))/i,
    scamTypes: ["elder fraud", "impersonation"],
  },
  {
    id: "emotional-romance-crisis",
    category: "emotional_manipulation",
    severity: "high",
    message: "Romance or crisis story (travel, medical, emergency)",
    regex: /(I('m| am) (overseas|stuck|in (the )?military)|need (money|funds) (for|to) (travel|medical|visa)|hospital|emergency|can'?t access (my )?bank)/i,
    scamTypes: ["elder fraud", "impersonation"],
  },
  // 10. Secrecy / isolation
  {
    id: "secrecy",
    category: "secrecy_isolation",
    severity: "critical",
    message: "Asks you to keep the message secret or not verify with others",
    regex: /(do not tell (anyone|your (bank|family))|keep this (confidential|secret|between us)|handle (this )?discreetly|only (communicate|reply) (by )?(email|text))/i,
    scamTypes: ["elder fraud", "business email compromise", "phishing"],
  },
  // 11 & 12. Unusual process (payment change, wiring) — partly covered above; add more
  {
    id: "process-wiring-change",
    category: "unusual_process",
    severity: "critical",
    message: "Last-minute change to wiring or payment process",
    regex: /(new (wire|bank) (account|instructions)|updated (wiring|payment) (instructions)?|direct deposit change|payroll change|bypass (normal )?(approval|verification))/i,
    scamTypes: ["business email compromise", "payment fraud"],
  },
  // 13. Elder-targeted themes
  {
    id: "elder-medicare-ss",
    category: "elder_targeted",
    severity: "high",
    message: "Medicare or Social Security benefit / card replacement",
    regex: /(Medicare (card|benefit|replacement)|Social Security (suspension|benefit|update)|new (Medicare|SS) card)/i,
    scamTypes: ["elder fraud", "impersonation"],
  },
  {
    id: "elder-tech-support",
    category: "elder_targeted",
    severity: "high",
    message: "Tech support or virus cleanup offer",
    regex: /(your (computer|device) (has|is) (a )?virus|tech support|Microsoft (support|security)|remote (access|desktop) (to )?fix)/i,
    scamTypes: ["tech support scam", "elder fraud"],
  },
  {
    id: "elder-package-utility",
    category: "elder_targeted",
    severity: "medium",
    message: "Package redelivery fee or utility shutoff",
    regex: /(redelivery (fee)?|package (held|waiting)|unpaid (toll|balance)|utility (shutoff|disconnect)|prescription discount|medical device)/i,
    scamTypes: ["elder fraud", "phishing"],
  },
  {
    id: "elder-investment-property",
    category: "elder_targeted",
    severity: "high",
    message: "Investment, reverse mortgage, or property-record scare",
    regex: /(reverse mortgage|home title|property (record|deed)|annuity|investment opportunity|crypto(currency)? opportunity)/i,
    scamTypes: ["elder fraud", "payment fraud"],
  },
];

const SAFE_VERIFICATION_STEPS = [
  "Do not click links in the email.",
  "Do not call phone numbers given in the email.",
  "Contact the company using a phone number or website you look up yourself (e.g., on the back of your card or official site).",
  "Ask a family member or trusted advisor if you are unsure.",
];

/** Combine all email content for pattern search */
function getSearchableRegions(input: EmailScamAnalysisInput): { text: string; label: string }[] {
  const regions: { text: string; label: string }[] = [];
  if (input.body?.trim()) regions.push({ text: input.body, label: "body" });
  if (input.subject?.trim()) regions.push({ text: input.subject, label: "subject" });
  if (input.displayName?.trim()) regions.push({ text: input.displayName, label: "display name" });
  if (input.fromAddress?.trim()) regions.push({ text: input.fromAddress, label: "from address" });
  if (input.replyTo?.trim()) regions.push({ text: input.replyTo, label: "reply-to" });
  if (input.linkTexts?.length)
    regions.push({
      text: input.linkTexts.join(" "),
      label: "link text",
    });
  if (input.attachmentNames?.length)
    regions.push({
      text: input.attachmentNames.join(" "),
      label: "attachment names",
    });
  return regions;
}

/** Check for sender/identity mismatch: display name suggests company but domain is free email */
function checkSenderMismatch(input: EmailScamAnalysisInput): DetectedPattern | null {
  const display = (input.displayName ?? "").trim();
  const from = (input.fromAddress ?? "").trim();
  if (!display || !from) return null;
  const freeDomains = /@(gmail|yahoo|hotmail|outlook|aol|icloud|mail\.com|yandex|protonmail)\./i;
  const looksCorporate = /(amazon|apple|microsoft|paypal|bank|irs|social security|fedex|ups|usps|medicare)/i.test(display);
  if (looksCorporate && freeDomains.test(from)) {
    return {
      pattern: "Sender identity mismatch",
      severity: "high",
      evidence: `Display name suggests a company ("${display}") but the email is from a free provider (${from}).`,
    };
  }
  return null;
}

/** Run all pattern checks and collect detected patterns with evidence */
function detectPatterns(input: EmailScamAnalysisInput): DetectedPattern[] {
  const regions = getSearchableRegions(input);
  const combined = regions.map((r) => r.text).join(" ");
  const detected: DetectedPattern[] = [];
  const seen = new Set<string>();

  for (const def of EMAIL_SCAM_PATTERNS) {
    for (const { text, label } of regions) {
      const match = text.match(def.regex);
      if (match && !seen.has(`${def.id}:${match[0]}`)) {
        seen.add(`${def.id}:${match[0]}`);
        detected.push({
          pattern: def.message,
          severity: def.severity,
          evidence: `"${match[0]}" (in ${label})`,
        });
        break; // one evidence per pattern
      }
    }
  }

  const mismatch = checkSenderMismatch(input);
  if (mismatch) detected.push(mismatch);

  return detected;
}

/** Map detected patterns to scam_types (unique) */
function deriveScamTypes(patterns: DetectedPattern[]): EmailScamType[] {
  const types = new Set<EmailScamType>();
  for (const p of patterns) {
    for (const def of EMAIL_SCAM_PATTERNS) {
      if (def.message === p.pattern && def.scamTypes) {
        def.scamTypes.forEach((t) => types.add(t));
      }
    }
  }
  // Sender mismatch doesn't have a def; add phishing/impersonation when we have that pattern
  if (patterns.some((p) => p.pattern === "Sender identity mismatch")) {
    types.add("impersonation");
    types.add("phishing");
  }
  if (types.size === 0) return ["benign / likely legitimate"];
  types.delete("benign / likely legitimate");
  return Array.from(types);
}

/** Score 0–100 from detected patterns; severity points: critical=25, high=15, medium=8, low=3 */
function computeRiskScore(patterns: DetectedPattern[]): number {
  let score = 0;
  for (const p of patterns) {
    switch (p.severity) {
      case "critical":
        score += 25;
        break;
      case "high":
        score += 15;
        break;
      case "medium":
        score += 8;
        break;
      case "low":
        score += 3;
        break;
    }
  }
  return Math.min(100, score);
}

function getRiskLevel(score: number): EmailScamRiskLevel {
  if (score >= 76) return "Critical";
  if (score >= 51) return "High";
  if (score >= 26) return "Medium";
  return "Low";
}

/** Build plain-English explanation for a non-technical reader */
function buildPlainEnglishExplanation(
  riskLevel: EmailScamRiskLevel,
  patterns: DetectedPattern[],
  scamTypes: EmailScamType[]
): string {
  if (riskLevel === "Low" && patterns.length === 0) {
    return "We did not spot strong signs of a scam in this email. That does not guarantee it is safe—always be cautious with links and requests for money or personal information.";
  }
  const parts: string[] = [];
  if (patterns.length > 0) {
    parts.push(
      `This email contains ${patterns.length} pattern(s) that often appear in scams, such as ${patterns.slice(0, 3).map((p) => p.pattern.toLowerCase()).join("; ")}.`
    );
  }
  if (scamTypes.length > 0 && !scamTypes.includes("benign / likely legitimate")) {
    parts.push(`It may be an attempt at ${scamTypes.slice(0, 2).join(" or ")}.`);
  }
  parts.push(
    "Legitimate organizations usually do not ask for passwords, one-time codes, or payment by gift card or wire in an email. When in doubt, contact the company or person using a phone number or website you find yourself, not from the email."
  );
  return parts.join(" ");
}

/** Build recommended actions from risk level and patterns */
function buildRecommendedActions(
  riskLevel: EmailScamRiskLevel,
  patterns: DetectedPattern[]
): string[] {
  const actions: string[] = [];
  if (riskLevel === "Critical" || riskLevel === "High") {
    actions.push("Do not reply, click links, or open attachments.");
    actions.push("Do not send money, gift cards, or share passwords or codes.");
    actions.push("If you already shared information or paid, tell your bank and consider reporting to the FTC at reportfraud.ftc.gov.");
  }
  if (riskLevel === "Medium" || riskLevel === "High" || riskLevel === "Critical") {
    actions.push("Verify by contacting the company or person using a number or website you look up yourself—not from this email.");
    actions.push("If someone claims to be family or your employer, call them on a number you already have saved.");
  }
  if (riskLevel === "Low" && patterns.length > 0) {
    actions.push("Stay cautious. Verify any request for payment or personal information through a trusted channel.");
  }
  return actions.length > 0 ? actions : ["No specific action needed; continue to be cautious with unexpected emails."];
}

/** Build a short warning banner for a baby boomer, calm and simple */
function buildWarningBanner(riskLevel: EmailScamRiskLevel, riskScore: number): string {
  switch (riskLevel) {
    case "Critical":
      return "This email has strong signs of a scam. Do not reply, click links, open attachments, or send any money or personal information. When in doubt, check with someone you trust or contact the company using a number you find yourself.";
    case "High":
      return "This email looks suspicious and may be a scam. Do not click links or share passwords or payment details. Verify any request by contacting the company or person through a channel you know is real.";
    case "Medium":
      return "This email has some warning signs. Take your time—real organizations will not pressure you. Verify requests using the company’s official website or a phone number you look up yourself.";
    case "Low":
      return "We found little that clearly suggests a scam, but it’s always wise to be careful with links and requests for money or personal information.";
    default:
      return "Review this email carefully. When in doubt, do not click links or share personal or payment information.";
  }
}

/**
 * Analyze email content for scam, phishing, impersonation, and fraud indicators.
 * Designed for baby-boomer-focused email protection.
 */
export function analyzeEmailScam(input: EmailScamAnalysisInput): EmailScamAnalysisResult {
  const detected_patterns = detectPatterns(input);
  const risk_score = computeRiskScore(detected_patterns);
  const risk_level = getRiskLevel(risk_score);
  const scam_types = deriveScamTypes(detected_patterns);
  const plain_english_explanation = buildPlainEnglishExplanation(
    risk_level,
    detected_patterns,
    scam_types
  );
  const recommended_actions = buildRecommendedActions(risk_level, detected_patterns);
  const warning_banner = buildWarningBanner(risk_level, risk_score);

  return {
    risk_score,
    risk_level,
    scam_types,
    detected_patterns,
    plain_english_explanation,
    recommended_actions,
    warning_banner,
    safe_verification_steps: [...SAFE_VERIFICATION_STEPS],
  };
}

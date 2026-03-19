import taxonomy from "./email-scam-taxonomy.json";
import type { EmailScamAnalysisInput } from "@/types/email-scam-analysis";
import type {
  EmailScamWeightedResult,
  EmailScamRiskLevel,
  MatchedTerm,
  ComboBonus,
  ContextMultiplier,
  EmailScamTypeWeighted,
} from "@/types/email-scam-analysis";

type Taxonomy = typeof taxonomy;

const RISK_BANDS: { min: number; max: number; level: EmailScamRiskLevel }[] = [
  { min: 0, max: 19, level: "Low" },
  { min: 20, max: 39, level: "Medium" },
  { min: 40, max: 69, level: "High" },
  { min: 70, max: 100, level: "Critical" },
];

const CATEGORY_TO_SCAM_TYPES: Record<string, EmailScamTypeWeighted[]> = {
  urgency: ["phishing"],
  fear_threat: ["phishing", "account takeover attempt"],
  credential_theft: ["credential theft", "account takeover attempt", "phishing"],
  payment_invoice: ["payment fraud", "business email compromise"],
  high_risk_payment: ["payment fraud", "elder fraud"],
  impersonation: ["impersonation", "phishing"],
  attachment_link_bait: ["phishing"],
  delivery_shipping: ["delivery scam"],
  secrecy: ["elder fraud", "business email compromise", "phishing"],
  emotional_elder: ["elder fraud", "impersonation"],
  government_benefits: ["government benefits scam", "elder fraud", "impersonation"],
  tech_support: ["tech support scam", "elder fraud"],
  too_good_to_be_true: ["investment scam", "elder fraud", "phishing"],
  bec_process_change: ["business email compromise", "payment fraud"],
  scam_fraud_language: ["phishing"],
};

function getSearchableRegions(input: EmailScamAnalysisInput): { text: string; label: string }[] {
  const regions: { text: string; label: string }[] = [];
  if (input.body?.trim()) regions.push({ text: input.body, label: "body" });
  if (input.subject?.trim()) regions.push({ text: input.subject, label: "subject" });
  if (input.displayName?.trim()) regions.push({ text: input.displayName, label: "display name" });
  if (input.fromAddress?.trim()) regions.push({ text: input.fromAddress, label: "from address" });
  if (input.replyTo?.trim()) regions.push({ text: input.replyTo, label: "reply-to" });
  if (input.linkTexts?.length)
    regions.push({ text: input.linkTexts.join(" "), label: "link text" });
  if (input.attachmentNames?.length)
    regions.push({ text: input.attachmentNames.join(" "), label: "attachment names" });
  return regions;
}

/** Build flat list of { phrase, weight, categoryId } sorted by phrase length desc for matching */
function getAllTermsSorted(tax: Taxonomy): { phrase: string; weight: number; categoryId: string; categoryName: string }[] {
  const flat: { phrase: string; weight: number; categoryId: string; categoryName: string }[] = [];
  const categories = tax?.keywordCategories ?? [];
  for (const cat of categories) {
    const terms = cat?.terms ?? [];
    for (const t of terms) {
      flat.push({
        phrase: t.phrase,
        weight: t.weight,
        categoryId: cat.id,
        categoryName: cat.name,
      });
    }
  }
  flat.sort((a, b) => b.phrase.length - a.phrase.length);
  return flat;
}

function matchTerms(
  regions: { text: string; label: string }[],
  terms: { phrase: string; weight: number; categoryId: string; categoryName: string }[]
): { matched: MatchedTerm[]; categories: Set<string> } {
  const matched: MatchedTerm[] = [];
  const categories = new Set<string>();
  const seenTermKey = new Set<string>();

  for (const { phrase, weight, categoryId, categoryName } of terms) {
    const key = `${categoryId}:${phrase.toLowerCase()}`;
    if (seenTermKey.has(key)) continue;

    for (const { text, label } of regions) {
      const lower = text.toLowerCase();
      const phraseLower = phrase.toLowerCase();
      if (lower.includes(phraseLower)) {
        seenTermKey.add(key);
        matched.push({
          term: phrase,
          category: categoryName,
          weight,
          evidence: `"${phrase}" (in ${label})`,
        });
        categories.add(categoryId);
        break;
      }
    }
  }
  return { matched, categories };
}

function matchAttachmentRules(
  attachmentNames: string[],
  rules: Taxonomy["attachmentRules"]
): { matched: MatchedTerm[]; categories: Set<string> } {
  const matched: MatchedTerm[] = [];
  const categories = new Set<string>();
  const seen = new Set<string>();

  for (const name of attachmentNames) {
    const lower = name.toLowerCase();
    for (const rule of rules) {
      const pattern = rule.pattern.toLowerCase();
      if (lower.includes(pattern) || lower.endsWith(pattern)) {
        const key = `${rule.category}:${pattern}`;
        if (seen.has(key)) continue;
        seen.add(key);
        matched.push({
          term: rule.pattern,
          category: "Attachment / link bait",
          weight: rule.weight,
          evidence: `attachment "${name}"`,
        });
        categories.add(rule.category);
      }
    }
  }
  return { matched, categories };
}

function computeComboBonuses(
  categories: Set<string>,
  combos: Taxonomy["comboBonuses"]
): { bonuses: ComboBonus[]; total: number } {
  const bonuses: ComboBonus[] = [];
  let total = 0;
  for (const c of combos) {
    const allPresent = c.triggerCategories.every((id) => categories.has(id));
    if (allPresent) {
      bonuses.push({
        combo: c.description,
        bonus: c.bonus,
        reason: `Matched categories: ${c.triggerCategories.join(", ")}`,
      });
      total += c.bonus;
    }
  }
  return { bonuses, total };
}

function extractDomain(email: string): string {
  const at = email.indexOf("@");
  return at >= 0 ? email.slice(at + 1).toLowerCase() : "";
}

function applyMultipliers(
  rawScore: number,
  input: EmailScamAnalysisInput,
  categories: Set<string>,
  matchedTerms: MatchedTerm[]
): { score: number; applied: ContextMultiplier[] } {
  const mults = taxonomy?.contextMultipliers ?? [];
  const applied: ContextMultiplier[] = [];
  let score = rawScore;
  let multiplierProduct = 1;

  const fromDomain = extractDomain(input.fromAddress ?? "");
  const replyToDomain = extractDomain(input.replyTo ?? "");
  const hasPaymentOrCreds =
    categories.has("payment_invoice") ||
    categories.has("high_risk_payment") ||
    categories.has("credential_theft");
  const freeDomains = /^(gmail|yahoo|hotmail|outlook|aol|icloud|mail\.com|yandex|protonmail)\./i;
  const displayLooksTrusted = /(amazon|apple|microsoft|paypal|bank|irs|social security|fedex|ups|usps|medicare)/i.test(
    input.displayName ?? ""
  );

  for (const m of mults) {
    let apply = false;
    if (m.id === "unknown_sender_money_creds" && hasPaymentOrCreds && (!fromDomain || freeDomains.test(fromDomain))) {
      apply = true;
    }
    if (m.id === "reply_to_mismatch" && replyToDomain && fromDomain && replyToDomain !== fromDomain) {
      apply = true;
    }
    if (m.id === "display_name_domain_mismatch" && displayLooksTrusted && fromDomain && freeDomains.test(fromDomain)) {
      apply = true;
    }
    if (m.id === "elder_targets" && (categories.has("government_benefits") || categories.has("emotional_elder"))) {
      apply = true;
    }
    if (m.id === "secrecy_or_bypass" && categories.has("secrecy")) {
      apply = true;
    }
    if (apply) {
      applied.push({ multiplier: m.reason, value: m.value, reason: m.id });
      multiplierProduct *= m.value;
    }
  }

  score = Math.round(rawScore * multiplierProduct);
  return { score, applied };
}

function getRiskLevel(score: number): EmailScamRiskLevel {
  const band = RISK_BANDS.find((b) => score >= b.min && score <= b.max);
  return band?.level ?? "Low";
}

function deriveScamTypes(categories: Set<string>): EmailScamTypeWeighted[] {
  const types = new Set<EmailScamTypeWeighted>();
  for (const cat of categories) {
    const mapped = CATEGORY_TO_SCAM_TYPES[cat];
    if (mapped) mapped.forEach((t) => types.add(t));
  }
  if (types.size === 0) return ["benign / likely legitimate"];
  types.delete("benign / likely legitimate");
  return Array.from(types);
}

function buildPlainEnglishExplanation(
  riskLevel: EmailScamRiskLevel,
  matchedTerms: MatchedTerm[],
  comboBonuses: ComboBonus[],
  scamTypes: EmailScamTypeWeighted[],
  multipliers: ContextMultiplier[]
): string {
  if (riskLevel === "Low" && matchedTerms.length === 0) {
    return "We did not find scam keywords or high-risk phrases in this email. That doesn't guarantee it's safe—stay cautious with links and requests for money or personal information.";
  }
  const parts: string[] = [];
  if (matchedTerms.length > 0) {
    const topTerms = matchedTerms.slice(0, 5).map((t) => `"${t.term}" (${t.category})`).join("; ");
    parts.push(`This email contained ${matchedTerms.length} keyword or phrase(s) that often appear in scams, including ${topTerms}.`);
  }
  if (comboBonuses.length > 0) {
    parts.push(`We also detected suspicious combinations (e.g. ${comboBonuses[0].combo}), which scammers often use together.`);
  }
  if (scamTypes.length > 0 && scamTypes[0] !== "benign / likely legitimate") {
    parts.push(`It may be an attempt at ${scamTypes.slice(0, 3).join(", ")}.`);
  }
  if (multipliers.length > 0) {
    parts.push(`Additional context (e.g. ${multipliers[0].multiplier}) increased our concern.`);
  }
  parts.push(
    "Legitimate organizations rarely ask for passwords, one-time codes, or payment by gift card or wire in an email. When in doubt, contact the company or person using a number or website you find yourself."
  );
  return parts.join(" ");
}

function buildWarningBanner(riskLevel: EmailScamRiskLevel): string {
  switch (riskLevel) {
    case "Critical":
      return "This email has strong signs of a scam. Do not reply, click links, open attachments, or send any money or personal information. When in doubt, check with someone you trust or contact the company using a number you find yourself.";
    case "High":
      return "This email looks suspicious and may be a scam. Do not click links or share passwords or payment details. Verify any request by contacting the company or person through a channel you know is real.";
    case "Medium":
      return "This email has some warning signs. Take your time—real organizations will not pressure you. Verify requests using the company's official website or a phone number you look up yourself.";
    case "Low":
      return "We found few or no high-risk keywords, but it's always wise to be careful with links and requests for money or personal information.";
    default:
      return "Review this email carefully. When in doubt, do not click links or share personal or payment information.";
  }
}

function buildRecommendedActions(riskLevel: EmailScamRiskLevel, score: number): string[] {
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
  if (riskLevel === "Low" && score > 0) {
    actions.push("Stay cautious. Verify any request for payment or personal information through a trusted channel.");
  }
  if (actions.length === 0) {
    actions.push("No specific action needed; continue to be cautious with unexpected emails.");
  }
  return actions;
}

/**
 * Score an email using the keyword taxonomy with weights, combo bonuses, and contextual multipliers.
 * Designed for older adults (e.g. baby boomers). Does not flag on one keyword alone; uses combined scoring.
 */
export function scoreEmailScam(input: EmailScamAnalysisInput): EmailScamWeightedResult {
  const regions = getSearchableRegions(input);
  const allTerms = getAllTermsSorted(taxonomy);

  const { matched: matchedFromText, categories: categoriesFromText } = matchTerms(regions, allTerms);
  let matchedTerms = matchedFromText;
  const categories = new Set(categoriesFromText);

  const attachmentRules = taxonomy?.attachmentRules ?? [];
  if (input.attachmentNames?.length) {
    const { matched: attachmentMatched, categories: attachmentCats } = matchAttachmentRules(
      input.attachmentNames,
      attachmentRules
    );
    matchedTerms = matchedTerms.concat(attachmentMatched);
    attachmentCats.forEach((c) => categories.add(c));
  }

  let rawScore = matchedTerms.reduce((sum, t) => sum + t.weight, 0);
  const { bonuses: comboBonuses, total: comboTotal } = computeComboBonuses(categories, taxonomy?.comboBonuses ?? []);
  rawScore += comboTotal;

  let { score, applied: contextMultipliers } = applyMultipliers(rawScore, input, categories, matchedTerms);
  const contextMultList = contextMultipliers ?? [];

  const cappedScore = Math.min(100, Math.max(0, score));
  const risk_level = getRiskLevel(cappedScore);
  const scam_types = deriveScamTypes(categories);

  const comboList = comboBonuses ?? [];
  return {
    risk_score: cappedScore,
    risk_level,
    matched_terms: matchedTerms ?? [],
    combo_bonuses: comboList,
    context_multipliers: contextMultList,
    dampeners: [],
    scam_types: scam_types ?? [],
    plain_english_explanation: buildPlainEnglishExplanation(
      risk_level,
      matchedTerms,
      comboList,
      scam_types,
      contextMultList
    ),
    warning_banner: buildWarningBanner(risk_level),
    recommended_actions: buildRecommendedActions(risk_level, cappedScore),
    safe_verification_steps: [...(taxonomy?.safeVerificationSteps ?? [])],
  };
}

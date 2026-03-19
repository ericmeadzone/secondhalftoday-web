import { Badge } from "@/components/ui/Badge";
import type { EmailScamWeightedResult } from "@/types/email-scam-analysis";

interface EmailScamAnalysisResultCardProps {
  result: EmailScamWeightedResult;
}

const riskLevelVariant: Record<string, "danger" | "warning" | "default" | "success"> = {
  Critical: "danger",
  High: "danger",
  Medium: "warning",
  Low: "success",
};

export function EmailScamAnalysisResultCard({ result }: EmailScamAnalysisResultCardProps) {
  const {
    risk_score = 0,
    risk_level = "Low",
    scam_types = [],
    matched_terms = [],
    combo_bonuses = [],
    context_multipliers = [],
    dampeners = [],
    plain_english_explanation = "",
    recommended_actions = [],
    warning_banner = "",
    safe_verification_steps = [],
  } = result ?? {};

  const isRisky = risk_level === "High" || risk_level === "Critical";

  return (
    <div
      className={`rounded-xl border-2 p-5 ${
        isRisky
          ? "border-amber-300 bg-amber-50"
          : risk_level === "Medium"
            ? "border-amber-200 bg-amber-50/50"
            : "border-green-200 bg-green-50"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-lg font-semibold text-slate-900">
          Risk score: {risk_score}/100
        </span>
        <Badge variant={riskLevelVariant[risk_level] ?? "default"}>{risk_level}</Badge>
        {scam_types.length > 0 && scam_types[0] !== "benign / likely legitimate" && (
          <span className="text-sm text-slate-600">
            Possible: {scam_types.slice(0, 3).join(", ")}
          </span>
        )}
      </div>

      <div
        className="mt-4 rounded-lg border border-amber-200 bg-white p-4"
        role="alert"
        aria-live="polite"
      >
        <p className="text-base font-medium text-slate-900">What you should know</p>
        <p className="mt-2 text-base leading-relaxed text-slate-700">
          {warning_banner}
        </p>
      </div>

      <p className="mt-4 text-base leading-relaxed text-slate-700">
        {plain_english_explanation}
      </p>

      {matched_terms.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium text-slate-800">Matched keywords / phrases</p>
          <ul className="mt-2 space-y-2">
            {matched_terms.map((t, i) => (
              <li key={i} className="flex flex-wrap items-start gap-2 text-sm">
                <Badge variant={t.weight >= 20 ? "danger" : t.weight >= 10 ? "warning" : "default"}>
                  +{t.weight}
                </Badge>
                <span className="text-slate-700">{t.term}</span>
                <span className="text-slate-500">({t.category})</span>
                <span className="text-slate-400">{t.evidence}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {combo_bonuses.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium text-slate-800">Combination bonuses</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-700">
            {combo_bonuses.map((c, i) => (
              <li key={i}>
                <span className="font-medium">{c.combo}</span>
                <span className="text-amber-700"> +{c.bonus}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {context_multipliers.length > 0 && (
        <div className="mt-3 text-sm text-slate-600">
          <span className="font-medium">Context applied: </span>
          {context_multipliers.map((m) => `${m.multiplier} (×${m.value})`).join("; ")}
        </div>
      )}

      {dampeners.length > 0 && (
        <div className="mt-3 text-sm text-green-700">
          <span className="font-medium">Reducing factors: </span>
          {dampeners.map((d) => `${d.signal} (−${d.value})`).join("; ")}
        </div>
      )}

      {recommended_actions.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium text-slate-800">Recommended actions</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-base text-slate-700">
            {recommended_actions.map((action, i) => (
              <li key={i}>{action}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 border-t border-slate-200 pt-4">
        <p className="text-sm font-medium text-slate-800">Safe verification steps</p>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">
          {safe_verification_steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

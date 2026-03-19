import { Badge } from "@/components/ui/Badge";
import type { ScamSeverity } from "@/types/scam";

interface ScamResultCardProps {
  flagged: boolean;
  matches: Array<{
    category: string;
    severity: ScamSeverity;
    message: string;
    match: string;
  }>;
}

export function ScamResultCard({ flagged, matches }: ScamResultCardProps) {
  const severityVariant: Record<ScamSeverity, "danger" | "warning" | "default"> = {
    high: "danger",
    medium: "warning",
    low: "default",
  };

  return (
    <div
      className={`rounded-xl border-2 p-5 ${
        flagged
          ? "border-amber-300 bg-amber-50"
          : "border-green-200 bg-green-50"
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`text-lg font-semibold ${
            flagged ? "text-amber-900" : "text-green-900"
          }`}
        >
          {flagged ? "Potential concerns detected" : "Looks okay"}
        </span>
      </div>
      {matches.length > 0 && (
        <ul className="mt-4 space-y-3 text-base">
          {matches.map((m, i) => (
            <li key={i} className="flex flex-wrap items-start gap-2">
              <Badge variant={severityVariant[m.severity]}>{m.category}</Badge>
              <span className="text-slate-700">{m.message}</span>
              <span className="text-slate-500">(&quot;{m.match}&quot;)</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-base text-slate-600">
        This is guidance only. Do not send money or share personal information
        until you have verified things independently.
      </p>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { FamilyMember } from "@/types/family-member";
import { getPreferredShareContacts } from "@/lib/contacts";

type ConcernSeverity = "high" | "medium" | "low";

interface ConcernItem {
  title: string;
  explanation: string;
  severity: ConcernSeverity;
}

interface ScamShieldResultViewProps {
  riskLevel: "High" | "Safe";
  riskScore: number;
  concerns: ConcernItem[];
  subject?: string | null;
  summary: string;
  familyMembers: FamilyMember[];
  onCheckAnother: () => void;
}

export function ScamShieldResultView({
  riskLevel,
  riskScore,
  concerns,
  subject,
  summary,
  familyMembers,
  onCheckAnother,
}: ScamShieldResultViewProps) {
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  const [sentToName, setSentToName] = useState<string | null>(null);
  const [showSpamInstructions, setShowSpamInstructions] = useState(false);
  const preferredContacts = getPreferredShareContacts(familyMembers);
  const selectedFamily = preferredContacts.find((f) => f.id === selectedFamilyId);
  const isHighRisk = riskLevel === "High";

  const shareBody = useMemo(() => {
    const concernsLine =
      concerns.length > 0
        ? concerns.map((c, i) => `${i + 1}. ${c.title} (${c.severity})`).join("\n")
        : "No major concerns were found.";
    return `Scam Shield result summary:\n\n${summary}\n\nConcerns:\n${concernsLine}\n\n— Sent from Second Half Today`;
  }, [concerns, summary]);

  function handleShare() {
    if (!selectedFamily) return;
    const mailto = `mailto:${encodeURIComponent(selectedFamily.email)}?subject=${encodeURIComponent("Scam Shield result")}&body=${encodeURIComponent(shareBody)}`;
    setSentToName(selectedFamily.name || selectedFamily.email);
    window.location.href = mailto;
  }

  return (
    <div className="space-y-6">
      <section
        className={`rounded-xl border-2 p-5 ${
          isHighRisk ? "border-red-700 bg-red-800 text-white" : "border-green-600 bg-green-700 text-white"
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="text-3xl" aria-hidden>
            {isHighRisk ? "🚨" : "✅"}
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase opacity-90">Risk level</p>
            <h2 className="mt-1 text-2xl font-bold">
              {isHighRisk ? "High Risk - This looks like a scam" : "Looks Safe - No scam signs found"}
            </h2>
            <p className="mt-2 text-base leading-relaxed">{summary}</p>
            <p className="mt-1 text-sm opacity-90">Score: {riskScore}/100</p>
            {subject && (
              <p className="mt-3 inline-flex rounded-full border border-white/40 bg-white/10 px-3 py-1 text-sm">
                Subject: {subject}
              </p>
            )}
          </div>
        </div>
      </section>

      {isHighRisk ? (
        <>
          <section className="space-y-3">
            {concerns.map((concern, idx) => (
              <article
                key={`${concern.title}-${idx}`}
                className={`rounded-lg border bg-white p-4 ${
                  concern.severity === "high"
                    ? "border-l-4 border-l-red-600 border-slate-200"
                    : "border-l-4 border-l-amber-500 border-slate-200"
                }`}
              >
                <p className="text-base font-bold text-slate-900">
                  {concern.severity === "high" ? "🔴 " : "🟡 "}
                  {concern.title}
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-700">{concern.explanation}</p>
              </article>
            ))}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="text-lg font-semibold text-slate-900">What to do next</h3>
            <ol className="mt-2 list-inside list-decimal space-y-2 text-base leading-relaxed text-slate-700">
              <li>Do not reply or click any links.</li>
              <li>Mark it as spam and delete it.</li>
              <li>If it mentions your bank, call your bank directly using the number on the back of your card.</li>
              <li>Still unsure? Share this result with a family member below.</li>
            </ol>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                type="button"
                className="min-h-[52px] bg-red-700 text-white hover:bg-red-800 focus:ring-red-700"
                onClick={() => setShowSpamInstructions((v) => !v)}
              >
                🗑 Mark as spam &amp; delete
              </Button>
              <Button type="button" variant="outline" className="min-h-[52px]" onClick={onCheckAnother}>
                Check another email
              </Button>
            </div>
            {showSpamInstructions && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Open your email app, select the message, then use the option named &quot;Report spam&quot; or
                &quot;Junk&quot; and delete it. Do not click links inside the message.
              </p>
            )}
          </section>
        </>
      ) : (
        <>
          <section className="rounded-lg border border-green-200 bg-white p-4">
            <h3 className="text-lg font-semibold text-slate-900">What we checked</h3>
            <ul className="mt-2 space-y-2 text-base leading-relaxed text-slate-700">
              <li>✅ Urgency and pressure language</li>
              <li>✅ Requests for money, passwords, or personal details</li>
              <li>✅ Common impersonation and phishing patterns</li>
            </ul>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="text-lg font-semibold text-slate-900">Good habits anyway</h3>
            <ul className="mt-2 list-inside list-disc space-y-2 text-base leading-relaxed text-slate-700">
              <li>Still verify unexpected payment requests through a trusted phone number.</li>
              <li>Do not share one-time codes or passwords by email.</li>
            </ul>
            <div className="mt-4">
              <Button type="button" className="min-h-[52px]" onClick={onCheckAnother}>
                Check another email
              </Button>
            </div>
          </section>
        </>
      )}

      <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-base text-slate-800">Want a second opinion? Send this result to a family member.</p>
        {familyMembers.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={selectedFamilyId}
              onChange={(e) => setSelectedFamilyId(e.target.value)}
              className="min-h-[44px] rounded-lg border-2 border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            >
              <option value="">Select family member...</option>
              {preferredContacts.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name || member.email}
                </option>
              ))}
            </select>
            <Button type="button" variant="outline" size="sm" disabled={!selectedFamilyId} onClick={handleShare}>
              ✉️ Text result to {selectedFamily ? selectedFamily.name || "family member" : "family member"}
            </Button>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-600">Add a family member in Settings to share results.</p>
        )}
        {sentToName && <p className="mt-2 text-sm text-green-700">Summary sent to {sentToName} ✓</p>}
      </section>
    </div>
  );
}

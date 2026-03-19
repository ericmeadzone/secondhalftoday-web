"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ScamShieldResultView } from "@/components/modules/ScamShieldResultView";
import { ScamScanHistory } from "@/components/modules/ScamScanHistory";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { EmailScamWeightedResult } from "@/types/email-scam-analysis";
import type { ScamCheckRecord } from "@/types/scam-check";
import type { FamilyMember } from "@/types/family-member";

interface ScamShieldClientProps {
  scans: ScamCheckRecord[];
  familyMembers: FamilyMember[];
}

export default function ScamShieldClient({ scans, familyMembers }: ScamShieldClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [body, setBody] = useState("");
  const [subject, setSubject] = useState("");
  const [fromAddress, setFromAddress] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [result, setResult] = useState<EmailScamWeightedResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);
  const [showUploadAlternative, setShowUploadAlternative] = useState(false);
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [historyDetailScan, setHistoryDetailScan] = useState<ScamCheckRecord | null>(null);

  const activeResult = result || historyDetailScan;

  function resetToForm() {
    setResult(null);
    setHistoryDetailScan(null);
    setBody("");
    setSubject("");
    setFromAddress("");
    setDisplayName("");
    setReplyTo("");
    setShowOptionalDetails(false);
    setShowExtraFields(false);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const parseRes = await fetch("/api/parse-email", {
        method: "POST",
        body: formData,
      });
      const parsed = await parseRes.json();
      if (parsed?.error) {
        setUploadError(parsed.error);
        setIsUploading(false);
        return;
      }
      setBody(parsed.body ?? "");
      setSubject(parsed.subject ?? "");
      setFromAddress(parsed.fromAddress ?? "");
      setDisplayName(parsed.displayName ?? "");
      setReplyTo(parsed.replyTo ?? "");
      if (parsed.body?.trim()) {
        const analysisRes = await fetch("/api/email-scam-analysis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            body: (parsed.body ?? "").trim(),
            subject: (parsed.subject ?? "").trim() || undefined,
            fromAddress: (parsed.fromAddress ?? "").trim() || undefined,
            displayName: (parsed.displayName ?? "").trim() || undefined,
            replyTo: (parsed.replyTo ?? "").trim() || undefined,
            attachmentNames: parsed.attachmentNames,
          }),
        });
        const data = await analysisRes.json();
        if (!data?.error && typeof data?.risk_score === "number") {
          setResult(data as EmailScamWeightedResult);
          router.refresh();
        }
      }
    } catch {
      setUploadError("Failed to upload or analyze the email.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;

    setIsLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/email-scam-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: body.trim(),
          subject: subject.trim() || undefined,
          fromAddress: fromAddress.trim() || undefined,
          displayName: displayName.trim() || undefined,
          replyTo: replyTo.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data?.error || typeof data?.risk_score !== "number") {
        setResult(null);
        return;
      }
      setResult(data as EmailScamWeightedResult);
      router.refresh();
    } catch {
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }

  if (activeResult) {
    const concerns =
      "matched_terms" in activeResult
        ? activeResult.matched_terms.map((term) => ({
            title: term.term,
            explanation: `This phrase appears in scam messages. We found this in the email and it can signal pressure, impersonation, or payment fraud.`,
            severity: (term.weight >= 20 ? "high" : term.weight >= 10 ? "medium" : "low") as "high" | "medium" | "low",
          }))
        : (activeResult.matches ?? []).map((match) => ({
            title: match.message || match.category,
            explanation: `This pattern was flagged in a previous scan. Review it carefully before replying, clicking links, or sending money.`,
            severity: match.severity,
          }));
    const riskScore = "risk_score" in activeResult ? activeResult.risk_score ?? 0 : activeResult.risk_score ?? 0;
    const isHigh = "risk_level" in activeResult ? activeResult.risk_level !== "Low" : !!activeResult.flagged;
    const summary =
      isHigh
        ? `We found ${Math.max(concerns.length, 1)} serious warning sign${Math.max(concerns.length, 1) === 1 ? "" : "s"}. Do not click any links, reply, or send money.`
        : "We checked this email and didn't find any common scam patterns.";
    const resultSubject = "subject" in activeResult ? activeResult.subject : null;

    return (
      <div className="space-y-6">
        <ScamShieldResultView
          riskLevel={isHigh ? "High" : "Safe"}
          riskScore={riskScore}
          concerns={concerns}
          subject={resultSubject}
          summary={summary}
          familyMembers={familyMembers}
          onCheckAnother={resetToForm}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCheck} className="space-y-4">
        <div>
          <label htmlFor="scam-email-body" className="mb-1.5 block text-[17px] font-bold text-slate-900">
            Paste your email here
          </label>
          <p className="mb-2 text-base text-slate-600">
            Copy the full email text and paste it here. We&apos;ll check it for scams.
          </p>
          <textarea
            id="scam-email-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Paste the email text here..."
            rows={8}
            minLength={10}
            className="w-full min-h-[160px] rounded-lg border-2 border-slate-300 px-4 py-3 text-base text-slate-900 placeholder:text-base placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
        </div>

        <Button
          type="submit"
          disabled={body.trim().length === 0 || isUploading}
          className="min-h-[56px] w-full bg-amber-700 text-lg font-bold text-white hover:bg-amber-800 focus:ring-amber-700"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Checking for scams…
            </span>
          ) : (
            "Check this email for scams →"
          )}
        </Button>
        {body.trim().length === 0 && (
          <p className="text-sm text-slate-600">Paste an email above to get started</p>
        )}

        <button
          type="button"
          onClick={() => setShowOptionalDetails((v) => !v)}
          className="text-sm font-medium text-slate-700 underline hover:text-slate-900"
        >
          {showOptionalDetails
            ? "Hide more details"
            : "> Add more details (optional — helps improve accuracy)"}
        </button>

        {showOptionalDetails && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="From address (optional)"
              value={fromAddress}
              onChange={(e) => setFromAddress(e.target.value)}
              placeholder="e.g., sender@example.com"
            />
            <Input
              label="Subject (optional)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Urgent: Verify your account"
            />
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={() => setShowExtraFields((v) => !v)}
                className="text-sm font-medium text-slate-600 underline hover:text-slate-900"
              >
                {showExtraFields ? "Hide display name & reply-to" : "Add display name & reply-to"}
              </button>
            </div>
            {showExtraFields && (
              <>
                <Input
                  label="Display name (optional)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Amazon Security"
                />
                <Input
                  label="Reply-To (optional)"
                  value={replyTo}
                  onChange={(e) => setReplyTo(e.target.value)}
                  placeholder="e.g., reply@other-domain.com"
                />
              </>
            )}
          </div>
        )}
      </form>

      <div>
        <button
          type="button"
          onClick={() => setShowUploadAlternative((v) => !v)}
          className="text-sm font-medium text-slate-700 underline hover:text-slate-900"
        >
          {showUploadAlternative
            ? "Hide file upload option"
            : "> Having trouble pasting? Try uploading a file instead"}
        </button>
        {showUploadAlternative && (
          <div className="mt-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-800">Upload an email file</p>
            <p className="mt-1 text-sm text-slate-600">
              Upload a .eml file and we&apos;ll extract the content and run a scam check.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".eml"
              onChange={handleFileUpload}
              className="mt-3 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-200 file:px-4 file:py-2 file:text-sm file:font-medium file:text-slate-800 hover:file:bg-slate-300"
              aria-label="Choose .eml file"
            />
            {isUploading && (
              <p className="mt-2 text-sm text-slate-600">Parsing and analyzing...</p>
            )}
            {uploadError && (
              <p className="mt-2 text-sm text-red-600" role="alert">
                {uploadError}
              </p>
            )}
          </div>
        )}
      </div>

      <ScamScanHistory
        scans={scans}
        onViewDetails={(scan) => {
          setHistoryDetailScan(scan);
          setResult(null);
        }}
      />
    </div>
  );
}

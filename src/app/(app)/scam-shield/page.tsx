"use client";

import { useState } from "react";
import { Shield } from "lucide-react";
import { SectionHeader } from "@/components/modules/SectionHeader";
import { ScamResultCard } from "@/components/modules/ScamResultCard";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { checkAgainstRules } from "@/lib/scam-rules";

export default function ScamShieldPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<{
    flagged: boolean;
    matches: Array<{ category: string; severity: "high" | "medium" | "low"; message: string; match: string }>;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/scam-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      setResult({ flagged: data.flagged, matches: data.matches ?? [] });
    } catch {
      setResult({ flagged: false, matches: [] });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Scam Shield</h1>
      <p className="mt-1 text-slate-600">
        Paste an email or message to check for common scam patterns
      </p>

      <div className="mt-8 space-y-6">
        <form onSubmit={handleCheck} className="space-y-4">
          <Textarea
            label="Text to check"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the email, text message, or other content you want to check..."
            rows={6}
            minLength={10}
          />
          <Button type="submit" isLoading={isLoading} disabled={text.length < 10}>
            Check for scams
          </Button>
        </form>

        {result && (
          <ScamResultCard
            flagged={result.flagged}
            matches={result.matches}
          />
        )}
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface InitialProfile {
  full_name: string | null;
  date_of_birth: string | null;
  blood_type: string | null;
  city_town: string | null;
  onboarding_step: number | null;
}

interface OnboardingFlowClientProps {
  firstNameGuess: string;
  initialProfile: InitialProfile | null;
  giftFrom?: string | null;
}

const BLOOD_OPTIONS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Don't know"];
const REL_OPTIONS = ["Daughter", "Son", "Spouse/Partner", "Sibling", "Friend", "Other"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

async function saveStep(type: string, step: number, data?: Record<string, unknown>) {
  const response = await fetch("/api/onboarding/save-step", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, step, data }),
  });
  if (!response.ok) {
    let message = "Failed to save onboarding progress.";
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) {
        message = payload.error;
      }
    } catch {
      // keep default message
    }
    throw new Error(message);
  }
}

export function OnboardingFlowClient({ firstNameGuess, initialProfile, giftFrom = null }: OnboardingFlowClientProps) {
  const router = useRouter();
  const [step, setStep] = useState(Math.min(Math.max(initialProfile?.onboarding_step ?? 1, 1), 6));
  const [loading, setLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const nameParts = (initialProfile?.full_name || "").split(" ");
  const [firstName, setFirstName] = useState(nameParts[0] || firstNameGuess || "");
  const [lastName, setLastName] = useState(nameParts.slice(1).join(" "));
  const initialDob = initialProfile?.date_of_birth ? new Date(`${initialProfile.date_of_birth}T00:00:00`) : null;
  const [dobMonth, setDobMonth] = useState(initialDob ? String(initialDob.getMonth()) : "");
  const [dobDay, setDobDay] = useState(initialDob ? String(initialDob.getDate()) : "");
  const [dobYear, setDobYear] = useState(initialDob ? String(initialDob.getFullYear()) : "");
  const [cityTown, setCityTown] = useState(initialProfile?.city_town || "");
  const [bloodType, setBloodType] = useState(initialProfile?.blood_type || "");

  const [contactName, setContactName] = useState("");
  const [contactRel, setContactRel] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [sendWeekly, setSendWeekly] = useState(true);

  const [wantsScamCheck, setWantsScamCheck] = useState<null | boolean>(null);
  const [scamText, setScamText] = useState("");
  const [scamResult, setScamResult] = useState<null | "safe" | "flagged">(null);

  const [taskType, setTaskType] = useState<null | "appointment" | "home">(null);
  const [apptTitle, setApptTitle] = useState("");
  const [apptDate, setApptDate] = useState("");
  const [homeTask, setHomeTask] = useState("");
  const [homeDue, setHomeDue] = useState("");

  const dots = useMemo(() => Array.from({ length: 6 }, (_, i) => i + 1), []);
  const currentFirstName = firstName || firstNameGuess || "friend";
  const currentYear = new Date().getFullYear();

  async function goNext(next: number) {
    setSaveError(null);
    setStep(next);
    try {
      await saveStep("step", next);
    } catch {
      // Do not block navigation for progress-only updates.
      // Required data-saving steps still surface errors in their own handlers.
    }
  }

  async function handleProfileContinue() {
    setLoading(true);
    setSaveError(null);
    try {
      const dob =
        dobMonth !== "" && dobDay !== "" && dobYear !== ""
          ? `${dobYear}-${String(Number(dobMonth) + 1).padStart(2, "0")}-${String(Number(dobDay)).padStart(2, "0")}`
          : undefined;
      await saveStep("profile", 2, { firstName, lastName, dateOfBirth: dob, cityTown, bloodType });
      await goNext(3);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Failed to save onboarding progress.");
    } finally {
      setLoading(false);
    }
  }

  async function handleContactContinue() {
    setLoading(true);
    setSaveError(null);
    try {
      await saveStep("contact", 3, {
        name: contactName,
        relationship: contactRel,
        phone: contactPhone,
        email: contactEmail,
        sendWeekly,
      });
      await goNext(4);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Failed to save onboarding progress.");
    } finally {
      setLoading(false);
    }
  }

  async function runScamCheck() {
    const res = await fetch("/api/email-scam-analysis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: scamText }),
    });
    const data = await res.json();
    setScamResult(data?.risk_level && data.risk_level !== "Low" ? "flagged" : "safe");
  }

  async function handleTaskContinue() {
    setLoading(true);
    setSaveError(null);
    try {
      if (taskType === "appointment" && apptTitle && apptDate) {
        await saveStep("appointment", 5, { title: apptTitle, startsAt: new Date(apptDate).toISOString() });
      }
      if (taskType === "home" && homeTask) {
        await saveStep("home_task", 5, { name: homeTask, dueDate: homeDue || undefined });
      }
      await goNext(6);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Failed to save onboarding progress.");
    } finally {
      setLoading(false);
    }
  }

  async function finish() {
    setLoading(true);
    setSaveError(null);
    try {
      await saveStep("complete", 6);
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Failed to finish onboarding.");
    } finally {
      setLoading(false);
    }
  }

  const stepCard = (
    <div className="w-full max-w-[560px] rounded-[20px] border border-[var(--color-border-light)] bg-white px-10 py-12 shadow-[var(--shadow-card)]">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => step > 1 && setStep(step - 1)}
          className={`text-sm text-[var(--color-text-muted)] ${step === 1 ? "invisible" : ""}`}
        >
          ← Back
        </button>
        <div className="flex items-center gap-2">
          {dots.map((d) => (
            <button
              key={d}
              type="button"
              disabled={d > step}
              onClick={() => d <= step && setStep(d)}
              className={`${d <= step ? "bg-[var(--color-brand-primary)]" : "bg-[var(--color-border-medium)]"} ${d === step ? "h-3 w-3" : "h-2.5 w-2.5"} rounded-full`}
              aria-label={`Go to step ${d}`}
            />
          ))}
        </div>
      </div>
      {saveError && (
        <p className="mb-5 rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3 py-2 text-[15px] text-[var(--color-danger-text)]">
          {saveError}
        </p>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <h1 className="text-[26px] font-semibold">Welcome to Second Half Today, {currentFirstName}.</h1>
          {giftFrom ? (
            <p className="rounded-[var(--radius-md)] border border-amber-300 bg-amber-50 px-3 py-2 text-[16px] text-amber-900">
              Welcome, {currentFirstName}! Your gift from {giftFrom} is all set. Let&apos;s get you organized.
            </p>
          ) : null}
          <p className="text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            This app is your private place to manage the things that matter most - your health, your home, your family, and your safety.
            We&apos;ll take just a few minutes to get you set up. You can skip any step and come back to it later.
          </p>
          <Button type="button" className="w-full text-[18px] font-bold" size="lg" onClick={() => goNext(2)}>
            Let&apos;s get started →
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <h1 className="text-[26px] font-semibold">First, a little about you</h1>
          <p className="text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            This helps us personalize your experience and powers your emergency card.
          </p>
          <input className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <input className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          <div className="grid grid-cols-3 gap-2">
            <select className="min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-3 text-[17px]" value={dobMonth} onChange={(e) => setDobMonth(e.target.value)}><option value="">Month</option>{MONTHS.map((m, i) => <option key={m} value={String(i)}>{m}</option>)}</select>
            <select className="min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-3 text-[17px]" value={dobDay} onChange={(e) => setDobDay(e.target.value)}><option value="">Day</option>{Array.from({ length: 31 }, (_, i) => i + 1).map((d) => <option key={d} value={String(d)}>{d}</option>)}</select>
            <select className="min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-3 text-[17px]" value={dobYear} onChange={(e) => setDobYear(e.target.value)}><option value="">Year</option>{Array.from({ length: 110 }, (_, i) => currentYear - i).map((y) => <option key={y} value={String(y)}>{y}</option>)}</select>
          </div>
          <input className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="Your city / town" value={cityTown} onChange={(e) => setCityTown(e.target.value)} />
          <select className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
            <option value="">Blood type</option>{BLOOD_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <Button type="button" className="w-full text-[18px] font-bold" size="lg" isLoading={loading} onClick={handleProfileContinue} disabled={!firstName.trim()}>
            Save &amp; continue →
          </Button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <h1 className="text-[26px] font-semibold">Who&apos;s your most trusted person?</h1>
          <p className="text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            Add one family member or friend you trust. They can receive updates from you, and they&apos;ll appear on your emergency card.
            You can add more people later in My People.
          </p>
          <input className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="Their name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
          <select className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" value={contactRel} onChange={(e) => setContactRel(e.target.value)}>
            <option value="">Relationship</option>{REL_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <input type="tel" className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="Their phone number" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
          <input type="email" className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="Their email address" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          <label className="flex items-center gap-2 text-[18px]"><input type="checkbox" checked={sendWeekly} onChange={(e) => setSendWeekly(e.target.checked)} className="h-5 w-5" />Send them my weekly summary emails</label>
          <Button type="button" className="w-full text-[18px] font-bold" size="lg" isLoading={loading} onClick={handleContactContinue} disabled={!contactName.trim()}>
            Add {contactName || "contact"} &amp; continue →
          </Button>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <h1 className="text-[26px] font-semibold">Let&apos;s make sure you&apos;re protected</h1>
          <p className="text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            Scam emails targeting people your age are at an all-time high. Let&apos;s run a quick check now - or we can do it later.
          </p>
          <div className="space-y-3">
            <Button type="button" variant={wantsScamCheck === true ? "primary" : "outline"} className="w-full" onClick={() => setWantsScamCheck(true)}>
              Yes - let me paste one now
            </Button>
            <Button type="button" variant={wantsScamCheck === false ? "primary" : "outline"} className="w-full" onClick={async () => { setWantsScamCheck(false); await goNext(5); }}>
              Not right now - show me later
            </Button>
          </div>
          {wantsScamCheck && (
            <div className="space-y-3">
              <textarea className="w-full min-h-[140px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 py-3 text-[17px]" placeholder="Paste suspicious email text" value={scamText} onChange={(e) => setScamText(e.target.value)} />
              <Button type="button" className="w-full" onClick={runScamCheck} disabled={scamText.trim().length < 10}>
                Check it now →
              </Button>
              {scamResult && (
                <div className={`rounded-[var(--radius-md)] border p-3 text-[16px] ${scamResult === "flagged" ? "border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]" : "border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success-text)]"}`}>
                  {scamResult === "flagged" ? "Potential scam signs found. Great job checking first." : "Looks safe based on common scam patterns."}
                </div>
              )}
              <Button type="button" className="w-full" onClick={() => goNext(5)}>Continue →</Button>
            </div>
          )}
        </div>
      )}

      {step === 5 && (
        <div className="space-y-5">
          <h1 className="text-[26px] font-semibold">What&apos;s on your plate right now?</h1>
          <p className="text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            Add one thing you want to keep track of. You can always change this later.
          </p>
          <div className="space-y-3">
            <Button type="button" variant={taskType === "appointment" ? "primary" : "outline"} className="w-full" onClick={() => setTaskType("appointment")}>
              📅 Add an appointment
            </Button>
            <Button type="button" variant={taskType === "home" ? "primary" : "outline"} className="w-full" onClick={() => setTaskType("home")}>
              🏠 Add a home task
            </Button>
          </div>
          {taskType === "appointment" && (
            <div className="space-y-3">
              <input className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="Appointment title" value={apptTitle} onChange={(e) => setApptTitle(e.target.value)} />
              <input type="datetime-local" className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" value={apptDate} onChange={(e) => setApptDate(e.target.value)} />
            </div>
          )}
          {taskType === "home" && (
            <div className="space-y-3">
              <input className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" placeholder="Task name" value={homeTask} onChange={(e) => setHomeTask(e.target.value)} />
              <input type="date" className="w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] px-4 text-[17px]" value={homeDue} onChange={(e) => setHomeDue(e.target.value)} />
            </div>
          )}
          <Button type="button" className="w-full text-[18px] font-bold" size="lg" isLoading={loading} onClick={handleTaskContinue}>
            Save &amp; continue →
          </Button>
        </div>
      )}

      {step === 6 && (
        <div className="space-y-5">
          <h1 className="text-[26px] font-semibold">You&apos;re all set, {currentFirstName}! 🎉</h1>
          <p className="text-[18px] leading-[1.7] text-[var(--color-text-secondary)]">
            Your account is ready. My Day for appointments, My Home for tasks, Scam Shield for suspicious emails, My Medications and My Documents for important info, and My People for trusted contacts. Everything here is private and stays on your account.
          </p>
          <Button type="button" className="w-full text-[18px] font-bold" size="lg" isLoading={loading} onClick={finish}>
            Go to my Dashboard →
          </Button>
        </div>
      )}

      {step < 6 && (
        <div className="mt-6 text-right">
          <button
            type="button"
            className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
            onClick={() => goNext(Math.min(step + 1, 6))}
          >
            {step === 4 ? "Skip this step →" : "Skip for now →"}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-page)] px-4 py-8">
      {stepCard}
    </div>
  );
}

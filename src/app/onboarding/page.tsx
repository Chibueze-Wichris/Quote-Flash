"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { seedBrokerage } from "@/lib/seed";
import { friendlyAuthError, type FriendlyError } from "@/lib/auth-errors";
import { verifySession } from "@/lib/auth-session";
import { Spinner, IndeterminateBar, StepList, type StepState } from "@/components/ui/busy";

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(Object.assign(new Error("The request timed out."), { name: "TimeoutError" })),
        ms
      )
    ),
  ]);
}

type Phase = "checking" | "check-error" | "idle" | "org" | "seed" | "done";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phase, setPhase] = useState<Phase>("checking");
  const [orgId, setOrgId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [checkAttempt, setCheckAttempt] = useState(0);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelled = useRef(false);

  // If a brokerage already exists on this profile, skip straight to the desk.
  // A failed session *check* (network) shows a retry panel — never a bounce.
  useEffect(() => {
    const supabase = createClient();
    setPhase("checking");
    setError(null);
    (async () => {
      const check = await verifySession(supabase);
      if (cancelled.current) return;
      if (check.missing) {
        router.replace("/sign-in?next=/onboarding");
        return;
      }
      if (check.error) {
        setPhase("check-error");
        setError(friendlyAuthError(check.error));
        return;
      }
      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("organization_id")
        .eq("id", check.user!.id)
        .maybeSingle();
      if (cancelled.current) return;
      if (profileErr) {
        setPhase("check-error");
        setError(friendlyAuthError(profileErr));
        return;
      }
      if (profile?.organization_id) {
        router.replace("/desk");
      } else {
        setPhase("idle");
      }
    })();
    return () => {
      cancelled.current = true;
      if (slowTimer.current) clearTimeout(slowTimer.current);
    };
  }, [router, checkAttempt]);

  const busy = phase === "org" || phase === "seed" || phase === "done";

  function steps(): { label: string; state: StepState; detail?: string }[] {
    const first: StepState = orgId ? "done" : phase === "org" ? "active" : "pending";
    const second: StepState = phase === "done" ? "done" : phase === "seed" ? "active" : orgId ? "pending" : "pending";
    const third: StepState = phase === "done" ? "active" : "pending";
    return [
      { label: "Create your brokerage", state: first, detail: orgId ? "Northstar-style workspace ready" : undefined },
      { label: "Seed sample lanes & pricing rules", state: second, detail: phase === "done" ? "12 lanes · 5 customers · default rule" : undefined },
      { label: "Open your desk", state: third },
    ];
  }

  function markSlow(after: number, message: string) {
    slowTimer.current = setTimeout(() => {
      setSlow(true);
      setStatus(`${message} — slow connection detected, still trying…`);
    }, after);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError("Give your brokerage a name (2+ characters).");
      return;
    }
    setNameError(null);
    setError(null);
    setSlow(false);

    const supabase = createClient();
    let currentOrgId = orgId;

    try {
      // Step 1 — create the brokerage (skip if a retry already completed it).
      if (!currentOrgId) {
        setPhase("org");
        setStatus("Creating your brokerage…");
        markSlow(6000, "Creating your brokerage");
        const { data, error: rpcError } = await withTimeout(
          Promise.resolve(supabase.rpc("create_organization", { org_name: trimmed })),
          20000
        );
        if (rpcError) throw rpcError;
        if (!data) throw new Error("The brokerage wasn't created.");
        currentOrgId = data as string;
        setOrgId(currentOrgId);
        if (slowTimer.current) clearTimeout(slowTimer.current);
        setSlow(false);
      }

      // Step 2 — seed demo data through RLS with the user's own session.
      setPhase("seed");
      setStatus("Seeding sample lane rates & pricing rules…");
      markSlow(8000, "Seeding sample data");
      await withTimeout(seedBrokerage(supabase, currentOrgId), 25000);
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setSlow(false);

      // Step 3 — open the desk.
      setPhase("done");
      setStatus("All set — opening your desk…");
      await new Promise((r) => setTimeout(r, 550));
      router.replace("/desk");
      router.refresh();
    } catch (err) {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setSlow(false);
      setStatus("");
      setPhase("idle");
      setError(friendlyAuthError(err));
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-gutter-md py-section">
      <div className="w-full max-w-[440px] flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-center gap-gutter-xs">
          <span className="flex items-center justify-center w-12 h-12 rounded-md bg-primary">
            <span className="material-symbols-outlined text-on-primary" aria-hidden="true">bolt</span>
          </span>
          <span className="font-headline text-headline-lg text-on-surface">QuoteFlash</span>
        </div>

        <div className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-title text-title-lg text-on-surface">Name your brokerage</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              One quick step: we create your isolated workspace and seed it with sample lane
              rates, pricing rules, and customer history so the desk works immediately.
            </p>
          </div>

          {phase === "checking" && (
            <div className="flex flex-col gap-gutter-sm" aria-live="polite">
              <span className="font-body text-body-sm text-on-surface-variant inline-flex items-center gap-gutter-xs">
                <Spinner size={16} /> Checking your account…
              </span>
              <IndeterminateBar />
            </div>
          )}

          {error && (
            <div role="alert" className="bg-warning-container border border-warning/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-warning-container">{error.title}</span>
              <span className="font-body text-body-sm text-on-surface">{error.message}</span>
              {orgId && (
                <span className="font-body text-body-sm text-on-surface-variant">
                  Your brokerage was already created — retrying will continue from the seeding step.
                </span>
              )}
              {phase === "check-error" && (
                <button
                  type="button"
                  onClick={() => setCheckAttempt((a) => a + 1)}
                  className="self-start inline-flex items-center gap-gutter-xs mt-gutter-xs px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary font-label text-label-sm hover:opacity-90 transition-opacity"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
                  Try again
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleCreate} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Brokerage name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={busy}
                placeholder="e.g. Northstar Freight Brokerage"
                className="bg-surface border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
              />
              {nameError && (
                <span role="alert" className="font-body text-body-sm text-warning">{nameError}</span>
              )}
            </label>

            {busy && (
              <div className="flex flex-col gap-gutter-md border border-outline rounded-sm p-gutter-sm" aria-live="polite">
                <StepList steps={steps()} />
                <div className="flex flex-col gap-gutter-xs">
                  <span
                    className={`font-body text-body-sm inline-flex items-center gap-gutter-xs ${
                      phase === "done" ? "text-success" : "text-on-surface-variant"
                    }`}
                  >
                    {phase === "done" ? (
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check_circle</span>
                    ) : (
                      <Spinner size={16} />
                    )}
                    {status}
                  </span>
                  <IndeterminateBar tone={phase === "done" ? "success" : slow ? "warning" : "primary"} />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60"
            >
              {busy ? <Spinner size={18} /> : <span className="material-symbols-outlined text-[18px]" aria-hidden="true">warehouse</span>}
              {busy
                ? phase === "done"
                  ? "Opening desk…"
                  : slow
                    ? "Still working…"
                    : phase === "seed"
                      ? "Seeding sample data…"
                      : "Creating brokerage…"
                : orgId
                  ? "Continue setup"
                  : "Create my desk"}
            </button>
          </form>
        </div>

        <p className="font-body text-body-sm text-on-surface-variant text-center">
          Your workspace is isolated — other brokerages can&apos;t see it (row-level security).
        </p>
      </div>
    </main>
  );
}

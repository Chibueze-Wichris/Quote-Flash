"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError, type FriendlyError } from "@/lib/auth-errors";
import { ensureSessionCookie } from "@/lib/auth-session";
import { Spinner, IndeterminateBar, StepList, type StepState } from "@/components/ui/busy";

const AUTH_TIMEOUT_MS = 20000;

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

type Phase = "idle" | "creating" | "opening" | "need-email" | "error";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("");
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (slowTimer.current) clearTimeout(slowTimer.current); }, []);

  const busy = phase === "creating" || phase === "opening";

  function steps(): { label: string; state: StepState }[] {
    const first: StepState =
      phase === "creating" ? "active" : phase === "idle" || phase === "error" ? "pending" : "done";
    const second: StepState =
      phase === "opening" ? "active" : phase === "need-email" ? "pending" : "pending";
    return [
      { label: "Create your QuoteFlash account", state: first },
      { label: "Open your brokerage setup", state: second },
    ];
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setSlow(false);
    setPhase("creating");
    setStatus("Creating your account…");
    slowTimer.current = setTimeout(() => {
      setSlow(true);
      setStatus("Slow connection detected — still trying, up to 20 seconds…");
    }, 5000);

    try {
      const supabase = createClient();
      const { data, error: signUpError } = await withTimeout(
        supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName.trim() } },
        }),
        AUTH_TIMEOUT_MS
      );
      if (signUpError) throw signUpError;

      if (!data.session) {
        // Autoconfirm is on, so this shouldn't happen — but never leave the user guessing.
        setPhase("need-email");
        setStatus("");
        return;
      }

      // Fail loudly if the browser refuses to keep the session cookie —
      // otherwise the next page silently bounces back to sign-in.
      await ensureSessionCookie();

      setStatus("Account created — opening your brokerage setup…");
      setPhase("opening");
      await new Promise((r) => setTimeout(r, 550));
      router.push("/onboarding");
    } catch (err) {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setPhase("error");
      setSlow(false);
      setStatus("");
      setError(friendlyAuthError(err));
    } finally {
      if (slowTimer.current) clearTimeout(slowTimer.current);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-gutter-md py-section">
      <div className="w-full max-w-[400px] flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-center gap-gutter-xs">
          <span className="flex items-center justify-center w-12 h-12 rounded-md bg-primary">
            <span className="material-symbols-outlined text-on-primary" aria-hidden="true">bolt</span>
          </span>
          <span className="font-headline text-headline-lg text-on-surface">QuoteFlash</span>
        </div>

        <div className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-title text-title-lg text-on-surface">Create your desk</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Open your spot-quote desk with seeded lane rates and pricing rules.
            </p>
          </div>

          {error && (
            <div role="alert" className="bg-warning-container border border-warning/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-warning-container">{error.title}</span>
              <span className="font-body text-body-sm text-on-surface">{error.message}</span>
              {error.action === "signin" && (
                <Link href="/sign-in" className="self-start font-label text-label-sm text-primary hover:underline">
                  {error.actionLabel}
                </Link>
              )}
            </div>
          )}

          {phase === "need-email" && (
            <div role="status" className="bg-success-container border border-success/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-success-container">Check your email</span>
              <span className="font-body text-body-sm text-on-surface">
                Your account is almost ready — open the confirmation link we sent to <b>{email}</b>, then sign in.
              </span>
              <Link href="/sign-in" className="self-start font-label text-label-sm text-primary hover:underline">
                Go to sign in →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Full name</span>
              <input
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={busy}
                placeholder="Marcus Reid"
                className="bg-surface border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
                placeholder="you@brokerage.com"
                className="bg-surface border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Password</span>
              <input
                type="password"
                required
                autoComplete="new-password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                placeholder="At least 6 characters"
                className="bg-surface border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
              />
            </label>

            {(busy || phase === "need-email") && (
              <div className="flex flex-col gap-gutter-md border border-outline rounded-sm p-gutter-sm" aria-live="polite">
                <StepList steps={steps()} />
                {busy && (
                  <div className="flex flex-col gap-gutter-xs">
                    <span
                      className={`font-body text-body-sm inline-flex items-center gap-gutter-xs ${
                        phase === "opening" ? "text-success" : "text-on-surface-variant"
                      }`}
                    >
                      {phase === "opening" ? (
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check_circle</span>
                      ) : (
                        <Spinner size={16} />
                      )}
                      {status}
                    </span>
                    <IndeterminateBar tone={phase === "opening" ? "success" : slow ? "warning" : "primary"} />
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={busy || phase === "need-email"}
              className="flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60"
            >
              {busy ? <Spinner size={18} /> : <span className="material-symbols-outlined text-[18px]" aria-hidden="true">person_add</span>}
              {busy ? (slow ? "Still working…" : phase === "opening" ? "Opening setup…" : "Creating account…") : "Create account"}
            </button>
          </form>
        </div>

        <p className="font-body text-body-md text-on-surface-variant text-center">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
        <p className="font-body text-body-sm text-on-surface-variant text-center">
          <Link href="/" className="hover:underline">← Back to home</Link>
        </p>
      </div>
    </main>
  );
}

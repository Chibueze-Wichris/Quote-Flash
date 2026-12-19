"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError, type FriendlyError } from "@/lib/auth-errors";
import { ensureSessionCookie } from "@/lib/auth-session";
import { Spinner, IndeterminateBar } from "@/components/ui/busy";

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

type Phase = "idle" | "busy" | "success";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("");
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [resendNote, setResendNote] = useState<string | null>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (slowTimer.current) clearTimeout(slowTimer.current); }, []);

  const rawNext = searchParams.get("next");
  const nextDest =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/desk";

  async function handleResend() {
    if (!email) {
      setResendNote("Enter your email above first, then tap resend.");
      return;
    }
    setResendNote("Sending the confirmation email…");
    try {
      await withTimeout(createClient().auth.resend({ type: "signup", email }), 15000);
      setResendNote("Sent — check your inbox (and spam folder).");
    } catch {
      setResendNote("Couldn't send it just now. Wait a minute and try again.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phase === "busy") return;
    setError(null);
    setResendNote(null);
    setSlow(false);
    setPhase("busy");
    setStatus("Contacting QuoteFlash auth…");
    slowTimer.current = setTimeout(() => {
      setSlow(true);
      setStatus("Slow connection detected — still trying, up to 20 seconds…");
    }, 5000);

    try {
      const supabase = createClient();
      const { error: signInError } = await withTimeout(
        supabase.auth.signInWithPassword({ email, password }),
        AUTH_TIMEOUT_MS
      );
      if (signInError) throw signInError;

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        throw Object.assign(new Error("The session didn't stick."), { name: "SessionError" });
      }

      // Confirm the cookie really landed before navigating — a blocked
      // cookie would otherwise cause a silent bounce loop on the next page.
      await ensureSessionCookie();

      setStatus("Welcome back — opening your desk…");
      setPhase("success");
      await new Promise((r) => setTimeout(r, 450));
      router.replace(nextDest);
      router.refresh();
    } catch (err) {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setPhase("idle");
      setSlow(false);
      setStatus("");
      setError(friendlyAuthError(err));
    }
  }

  const busy = phase === "busy";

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
            <h1 className="font-title text-title-lg text-on-surface">Sign in to your desk</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Use the email and password you created your account with.
            </p>
          </div>

          {error && (
            <div role="alert" className="bg-warning-container border border-warning/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-warning-container">{error.title}</span>
              <span className="font-body text-body-sm text-on-surface">{error.message}</span>
              {error.action === "resend" && (
                <button
                  type="button"
                  onClick={handleResend}
                  className="self-start font-label text-label-sm text-primary hover:underline"
                >
                  {error.actionLabel}
                </button>
              )}
              {error.action === "signin" && (
                <Link href="/sign-up" className="self-start font-label text-label-sm text-primary hover:underline">
                  {error.actionLabel}
                </Link>
              )}
            </div>
          )}
          {resendNote && (
            <p role="status" className="font-body text-body-sm text-success">{resendNote}</p>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                placeholder="••••••••"
                className="bg-surface border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
              />
            </label>

            {(busy || phase === "success") && (
              <div className="flex flex-col gap-gutter-xs" aria-live="polite">
                <span
                  className={`font-body text-body-sm inline-flex items-center gap-gutter-xs ${
                    phase === "success" ? "text-success" : "text-on-surface-variant"
                  }`}
                >
                  {phase === "success" ? (
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check_circle</span>
                  ) : (
                    <Spinner size={16} />
                  )}
                  {status}
                </span>
                <IndeterminateBar tone={phase === "success" ? "success" : slow ? "warning" : "primary"} />
              </div>
            )}

            <button
              type="submit"
              disabled={busy || phase === "success"}
              className="flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60"
            >
              {busy ? <Spinner size={18} /> : <span className="material-symbols-outlined text-[18px]" aria-hidden="true">login</span>}
              {busy ? (slow ? "Still working…" : "Signing in…") : phase === "success" ? "Signed in" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="font-body text-body-md text-on-surface-variant text-center">
          No account yet?{" "}
          <Link href="/sign-up" className="text-primary hover:underline">
            Create one
          </Link>
        </p>
        <p className="font-body text-body-sm text-on-surface-variant text-center">
          <Link href="/" className="hover:underline">← Back to home</Link>
        </p>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          <span className="font-mono text-mono-sm text-on-surface-variant">Loading…</span>
        </main>
      }
    >
      <SignInForm />
    </Suspense>
  );
}

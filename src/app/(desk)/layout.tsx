"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError, type FriendlyError } from "@/lib/auth-errors";
import { verifySession } from "@/lib/auth-session";
import { Sidebar } from "@/components/desk/sidebar";
import { Topbar } from "@/components/desk/topbar";
import { Spinner, IndeterminateBar, StepList, type StepState } from "@/components/ui/busy";

type DeskMeta = {
  fullName: string;
  orgName: string;
  approvalCount: number;
  ruleVersion: number;
  floor: number;
};

type Shell =
  | { kind: "loading"; step: 0 | 1 }
  | { kind: "error"; error: FriendlyError }
  | { kind: "ready"; meta: DeskMeta };

function LoadingShell({ step }: { step: 0 | 1 }) {
  const steps: { label: string; state: StepState }[] = [
    { label: "Checking your session", state: step === 0 ? "active" : "done" },
    { label: "Loading your brokerage", state: step === 1 ? "active" : "pending" },
  ];
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-gutter-md">
      <div className="flex flex-col gap-gutter-md w-full max-w-xs">
        <div className="flex items-center gap-gutter-sm">
          <span className="flex items-center justify-center w-8 h-8 rounded bg-primary">
            <span className="material-symbols-outlined text-on-primary text-[20px]" aria-hidden="true">bolt</span>
          </span>
          <span className="font-headline text-headline-md text-on-surface">QuoteFlash</span>
        </div>
        <div className="bg-surface-container border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <StepList steps={steps} />
          <IndeterminateBar />
          <span className="font-body text-body-sm text-on-surface-variant" aria-live="polite">
            {step === 0 ? "Verifying your sign-in…" : "Fetching queue, rules, and approvals…"}
          </span>
        </div>
      </div>
    </div>
  );
}

function DeskErrorPanel({
  error,
  onRetry,
  onSignOut,
}: {
  error: FriendlyError;
  onRetry: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-gutter-md">
      <div
        role="alert"
        className="max-w-md w-full bg-surface-container border border-warning/30 rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-warning" aria-hidden="true">error</span>
          <h1 className="font-title text-title-md text-on-surface">{error.title}</h1>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">{error.message}</p>
        <div className="flex flex-wrap gap-gutter-sm">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
            Try again
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-outline text-on-surface font-label text-label-lg hover:bg-surface-container-high transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DeskLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [shell, setShell] = useState<Shell>({ kind: "loading", step: 0 });
  const [attempt, setAttempt] = useState(0);
  const cancelled = useRef(false);

  const signOut = useCallback(async () => {
    try {
      await createClient().auth.signOut();
    } catch {
      // Even if the server call fails, drop local state and leave.
    }
    router.replace("/sign-in");
  }, [router]);

  useEffect(() => {
    cancelled.current = false;
    setShell({ kind: "loading", step: 0 });
    const supabase = createClient();

    (async () => {
      // --- Stage 1: verify the session (network-tolerant, one retry) ---
      const check = await verifySession(supabase);
      if (cancelled.current) return;

      if (check.missing) {
        router.replace("/sign-in?next=/desk");
        return;
      }
      if (!check.user) {
        // Network hiccup while verifying — show a retry instead of bouncing.
        setShell({ kind: "error", error: friendlyAuthError(check.error) });
        return;
      }
      const user = check.user;

      setShell({ kind: "loading", step: 1 });

      // --- Stage 2: load profile, org, rules, approvals ---
      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("id, full_name, organization_id")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled.current) return;

      if (profileErr) {
        setShell({ kind: "error", error: friendlyAuthError(profileErr) });
        return;
      }
      if (!profile) {
        setShell({
          kind: "error",
          error: {
            title: "Profile missing",
            message:
              "Your user profile couldn't be found in the database. Sign out and back in — if it keeps happening, your account may need to be re-created.",
          },
        });
        return;
      }
      if (!profile.organization_id) {
        router.replace("/onboarding");
        return;
      }

      const [orgRes, ruleRes, approvalRes] = await Promise.all([
        supabase.from("organizations").select("name").eq("id", profile.organization_id).maybeSingle(),
        supabase
          .from("pricing_rules")
          .select("min_gross_profit, version")
          .eq("organization_id", profile.organization_id)
          .eq("is_active", true)
          .order("priority", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("quotes")
          .select("id", { count: "exact", head: true })
          .eq("status", "needs_approval"),
      ]);
      if (cancelled.current) return;

      // Rules/approvals are non-fatal — the desk loads with sensible defaults.
      if (orgRes.error) {
        setShell({ kind: "error", error: friendlyAuthError(orgRes.error) });
        return;
      }

      setShell({
        kind: "ready",
        meta: {
          fullName: profile.full_name || user.email || "Rep",
          orgName: orgRes.data?.name ?? "Your brokerage",
          approvalCount: approvalRes.count ?? 0,
          ruleVersion: ruleRes.data?.version ?? 1,
          floor: Number(ruleRes.data?.min_gross_profit ?? 125),
        },
      });
    })();

    return () => {
      cancelled.current = true;
    };
  }, [router, attempt]);

  if (shell.kind === "loading") return <LoadingShell step={shell.step} />;
  if (shell.kind === "error") {
    return (
      <DeskErrorPanel error={shell.error} onRetry={() => setAttempt((a) => a + 1)} onSignOut={signOut} />
    );
  }

  const meta = shell.meta;
  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      <Sidebar ruleVersion={meta.ruleVersion} floor={meta.floor} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          orgName={meta.orgName}
          userName={meta.fullName}
          approvalCount={meta.approvalCount}
        />
        <main className="flex-1 flex flex-col">{children}</main>
      </div>
    </div>
  );
}

/**
 * Turns raw Supabase/network errors into copy a broker can act on.
 * Used by sign-up, sign-in, onboarding, and the desk shell.
 */
export type FriendlyError = {
  title: string;
  message: string;
  /** Optional call-to-action rendered as a button. */
  action?: "resend" | "signin" | "retry";
  actionLabel?: string;
};

export function friendlyAuthError(error: unknown): FriendlyError {
  const err = error as
    | { name?: string; message?: string; status?: number; code?: string }
    | null
    | undefined;
  const name = err?.name ?? "";
  const raw = err?.message ?? String(error ?? "");
  const message = raw.toLowerCase();
  const code = String((err as { code?: string })?.code ?? "").toLowerCase();

  // --- transport / timeout ---
  if (name === "TimeoutError" || message.includes("timed out") || message.includes("timeout")) {
    return {
      title: "Taking too long",
      message:
        "The auth service didn't respond in time. This usually means a slow connection — check yours and try again.",
 action: "retry",
      actionLabel: "Try again",
    };
  }
  if (
    message.includes("failed to fetch") ||
    message.includes("networkerror") ||
    name.includes("Fetch") ||
    message.includes("load failed")
  ) {
    return {
      title: "Can't reach QuoteFlash",
      message:
        "We couldn't connect to the auth service. Check your internet connection — your details are still here — then retry.",
      action: "retry",
      actionLabel: "Retry",
    };
  }

  // --- session persistence ---
  if (name === "CookieBlockedError" || (name === "SessionError" && message.includes("cookie"))) {
    return {
      title: "Your browser is blocking the session cookie",
      message:
        "Sign-in worked, but this page isn't allowed to keep you signed in — a common restriction inside embedded previews. Open the preview in its own browser tab (or allow cookies for this site), then sign in again.",
    };
  }
  if (name === "SessionError") {
    return {
      title: "Session didn't stick",
      message:
        "Sign-in succeeded but the session disappeared immediately. Open this page in a full browser tab (not an embedded frame) and try again — if it keeps happening, cookies may be blocked for this site.",
    };
  }

  // --- sign-in specific ---
  if (message.includes("invalid login credentials")) {
    return {
      title: "Email or password doesn't match",
      message:
        "No account matches that combination. Check for typos — passwords are case-sensitive. If you never created one, use Create account instead.",
    };
  }
  if (message.includes("email not confirmed") || code === "email_not_confirmed") {
    return {
      title: "Confirm your email first",
      message:
        "Open the confirmation link we emailed you, then sign in. Can't find it? Check spam, or resend it below.",
      action: "resend",
      actionLabel: "Resend confirmation email",
    };
  }

  // --- sign-up specific ---
  if (
    code === "user_already_exists" ||
    message.includes("already registered") ||
    message.includes("already been registered")
  ) {
    return {
      title: "You already have an account",
      message: "An account with this email already exists. Sign in instead — or use a different email to start fresh.",
      action: "signin",
      actionLabel: "Go to sign in",
    };
  }
  if (message.includes("password should be at least") || code === "weak_password") {
    return { title: "Password too short", message: "Use at least 6 characters for your password." };
  }
  if (code === "validation_failed" || message.includes("invalid format") || message.includes("invalid email")) {
    return { title: "Check that email address", message: "That doesn't look like a valid email — give it another look." };
  }

  // --- rate limits ---
  if (
    code.includes("rate_limit") ||
    message.includes("rate limit") ||
    message.includes("too many requests") ||
    message.includes("you can only request this after")
  ) {
    return {
      title: "One moment — slow down",
      message:
        "Too many attempts in a short window. Wait about a minute, then try again. Nothing is lost.",
      action: "retry",
      actionLabel: "I've waited — retry",
    };
  }

  // --- server-side / RLS / generic ---
  if (message.includes("row-level security") || message.includes("permission denied")) {
    return {
      title: "Permissions need a refresh",
      message: "Your session lost access to its data. Sign out and back in — it takes ten seconds.",
    };
  }
  if (message.includes("database error") || message.includes("unexpected failure") || code === "unexpected_failure") {
    return {
      title: "Our side hit a snag",
      message: "Something glitched while saving. Retry in a moment — if it keeps happening, wait a few minutes and try again.",
      action: "retry",
      actionLabel: "Retry",
    };
  }
  if (message.includes("the session") && message.includes("expired")) {
    return { title: "Session expired", message: "You were signed out for security. Sign in again to continue." };
  }

  return {
    title: "Something went wrong",
    message: raw || "An unexpected error occurred. Please try again.",
    action: "retry",
    actionLabel: "Try again",
  };
}

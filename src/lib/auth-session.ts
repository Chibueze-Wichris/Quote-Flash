import type { AuthError, SupabaseClient, User } from "@supabase/supabase-js";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export type SessionCheck = {
  user: User | null;
  /** Non-null when verification FAILED for a reason other than "no session". */
  error: AuthError | null;
  /** True only when there is definitively no session (safe to redirect to sign-in). */
  missing: boolean;
};

/**
 * Verifies the session with one automatic retry: the browser's link to
 * Supabase can be flaky, and a single failed /user call must never bounce
 * a signed-in user back to the sign-in page.
 *
 * - `missing: true`  → no session cookie at all → redirect to sign-in.
 * - `error` set      → network/server hiccup → show a retry panel.
 */
export async function verifySession(supabase: SupabaseClient): Promise<SessionCheck> {
  let result = await supabase.auth.getUser();

  if (!result.data.user && result.error && result.error.name !== "AuthSessionMissingError") {
    // Transient failure (timeout, DNS, flaky mobile network) — retry once.
    await sleep(1200);
    result = await supabase.auth.getUser();
  }

  const missing =
    !result.data.user &&
    (!result.error || result.error.name === "AuthSessionMissingError");

  return {
    user: result.data.user,
    error: missing ? null : result.error,
    missing,
  };
}

/**
 * Confirms the session cookie actually landed in the browser after a
 * successful sign-up/sign-in. If it didn't (cookies blocked inside an
 * embedded preview, strict privacy settings), fail loudly with advice
 * instead of silently looping.
 */
export async function ensureSessionCookie(): Promise<void> {
  // The storage adapter writes on a microtask after the auth response.
  for (const delay of [150, 350]) {
    await sleep(delay);
    if (document.cookie.includes("auth-token")) return;
  }
  if (document.cookie.includes("auth-token")) return;
  throw Object.assign(new Error("session cookie missing"), {
    name: "CookieBlockedError",
  });
}

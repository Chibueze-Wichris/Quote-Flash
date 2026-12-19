import { NextResponse, type NextRequest } from "next/server";

/**
 * Session gate without network access: the sandbox cannot reach supabase.co,
 * so we never call the auth server from middleware. We read the auth cookie
 * and validate the JWT's expiry locally. Actual data access happens in the
 * browser (anon key + real RLS) — the architecture the board ruled for.
 */

const PROTECTED_PREFIXES = [
  "/desk",
  "/new-rfq",
  "/onboarding",
  "/pricing-rules",
  "/lane-rates",
  "/customers",
  "/settings",
  "/extraction",
  "/quote",
];

function b64urlDecode(input: string): string {
  const clean = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = clean + "=".repeat((4 - (clean.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function sessionLooksValid(request: NextRequest): boolean {
  const cookie = request.cookies.getAll().find((c) => c.name.includes("auth-token"));
  if (!cookie?.value) return false;
  try {
    const decoded = decodeURIComponent(cookie.value);
    // Cookie holds base64(JSON(session)) — find the JWT inside it.
    const jwtMatch = decoded.match(/eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}/) ??
      (() => {
        try {
          const json = atob(decoded);
          return json.match(/eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}/);
        } catch {
          return null;
        }
      })();
    if (!jwtMatch) return true; // cookie present but format unknown — let the client verify
    const payload = JSON.parse(b64urlDecode(jwtMatch[0].split(".")[1]));
    if (typeof payload.exp === "number") return payload.exp * 1000 > Date.now();
    return true;
  } catch {
    return true;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
  const signedIn = sessionLooksValid(request);

  if (!signedIn && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // The public landing at "/" is for logged-out visitors; signed-in users
  // go straight to their desk.
  if (signedIn && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/desk";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (signedIn && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/desk";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

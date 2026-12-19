import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * Public product landing (logged-out visitors). Ported from the
 * "Product Landing Page" mockups — both themes via --lp-* tokens:
 * dark = pure-black maximum contrast, light = pure-white maximum contrast.
 * Every link resolves to a real route or an on-page anchor (no dead ends).
 */
export function ProductLanding() {
  return (
    <div className="min-h-screen flex flex-col bg-lp-bg text-lp-fg font-body antialiased">
      {/* Top Site Navigation */}
      <header className="h-16 border-b border-lp-border bg-lp-bg px-gutter-md lg:px-gutter-xl shrink-0">
        <div className="max-w-6xl mx-auto h-full flex items-center justify-between gap-gutter-md">
          <Link href="/" className="flex items-center gap-gutter-sm">
            <div className="w-8 h-8 rounded bg-lp-accent border border-lp-accent-border flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-lp-on-accent text-[20px]" aria-hidden="true">
                bolt
              </span>
            </div>
            <span className="font-headline text-headline-md text-lp-fg tracking-tight">
              QuoteFlash Freight
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
            <a
              href="#features"
              className="font-label text-label-lg text-lp-sub hover:text-lp-fg transition-colors duration-state-change"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-lp-sub hover:text-lp-fg transition-colors duration-state-change"
            >
              How It Works
            </a>
            <a
              href="#pricing-guardrails"
              className="font-label text-label-lg text-lp-sub hover:text-lp-fg transition-colors duration-state-change"
            >
              Pricing Rules
            </a>
            <a
              href="#faq"
              className="font-label text-label-lg text-lp-sub hover:text-lp-fg transition-colors duration-state-change"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
            <ThemeToggle />
            <Link
              href="/desk"
              className="hidden sm:inline-flex font-label text-label-lg text-lp-sub hover:text-lp-fg transition-colors duration-state-change"
            >
              Open Desk
            </Link>
            <Link
              href="/stress-test"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-lp-accent border border-lp-accent-border text-lp-on-accent font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
            >
              <span>Test 5 RFQs</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-section">
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-sm py-gutter-xs rounded-sm bg-lp-band border border-lp-border">
              <span className="w-1.5 h-1.5 rounded-full bg-lp-accent-deep" aria-hidden="true"></span>
              <span className="font-mono text-mono-sm text-lp-sub uppercase tracking-wider">
                Spot Freight Quoting Desk
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-lp-fg text-balance">
              Quote spot loads in 60 seconds without risking your margin.
            </h1>

            <p className="font-body text-headline-md text-lp-sub max-w-2xl">
              QuoteFlash reads messy shipper emails and spreadsheets, fills gaps only from
              verified customer history, locks a rule-based rate, and drafts the reply. Your rep
              always gives the final sign-off.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link
                href="/stress-test"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-lp-accent border border-lp-accent-border text-lp-on-accent font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">bolt</span>
                <span>Run 60-Second Stress Test</span>
              </Link>
              <Link
                href="/desk"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-lp-panel border border-lp-border-strong text-lp-fg font-label text-label-lg hover:border-lp-btn2-hover-border hover:bg-lp-btn2-hover-bg transition-colors duration-state-change"
              >
                <span>Open Live Desk Queue</span>
              </Link>
            </div>
          </div>

          {/* Hero Right: Live Operator Snapshot */}
          <div className="lg:col-span-5 bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-lp-border">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-lp-fg">Midwest Cold Storage</span>
                <span className="font-mono text-mono-sm text-lp-sub">
                  CHI (60609) → DAL (75201) • 53&apos; Reefer
                </span>
              </div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-lp-success-bg border border-lp-success text-lp-success-fg font-label text-label-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-lp-success" aria-hidden="true"></span>
                <span>Ready to Send</span>
              </span>
            </div>

            <div className="bg-lp-inset border border-lp-border rounded-md p-gutter-md flex items-baseline justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-lp-sub uppercase tracking-wider">
                  Locked Rate
                </span>
                <span className="font-mono text-mono-hero-mobile lg:text-mono-hero text-lp-accent-deep tabular-nums">
                  $2,480
                </span>
              </div>
              <div className="text-right flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-lp-sub tabular-nums">920 mi</span>
                <span className="font-mono text-mono-md text-lp-fg tabular-nums">$2.70 / mi</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm border-b border-lp-border pb-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-lp-sub">Carrier pay</span>
                <span className="font-mono text-mono-md text-lp-fg tabular-nums">$1,886</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-lp-sub">DOE fuel</span>
                <span className="font-mono text-mono-md text-lp-fg tabular-nums">$239</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-lp-sub">Gross profit</span>
                <span className="font-mono text-mono-md text-lp-success tabular-nums">$355</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-sub">
                Rules v3.2 • +$230 above floor
              </span>
              <Link
                href="/stress-test"
                className="font-label text-label-sm text-lp-accent-deep hover:underline"
              >
                Inspect quote →
              </Link>
            </div>
          </div>
        </section>

        {/* Operator Proof Strip */}
        <section aria-label="Key operating metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-hero-mobile text-lp-accent-deep tabular-nums">{"< 60s"}</span>
            <span className="font-body text-body-sm text-lp-sub">Median email-to-quote turnaround</span>
          </div>
          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-hero-mobile text-lp-success tabular-nums">$125</span>
            <span className="font-body text-body-sm text-lp-sub">Enforced minimum gross profit floor</span>
          </div>
          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-hero-mobile text-lp-fg tabular-nums">85%+</span>
            <span className="font-body text-body-sm text-lp-sub">Confidence required for history auto-fill</span>
          </div>
          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-hero-mobile text-lp-fg tabular-nums">0</span>
            <span className="font-body text-body-sm text-lp-sub">AI-generated rates or margin numbers</span>
          </div>
        </section>

        {/* Feature Tour */}
        <section id="features" className="flex flex-col gap-gutter-lg scroll-mt-20">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg text-lp-fg">
              One pipeline from messy inbox to margin-checked quote.
            </h2>
            <p className="font-body text-body-md text-lp-sub">
              Six stages, every hand-off visible — the rep stays in control from first paste to
              sent reply.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">01 / INTAKE</span>
              <h3 className="font-title text-title-md text-lp-fg">Paste email, drop a spreadsheet</h3>
              <p className="font-body text-body-md text-lp-sub">
                Raw shipper threads in, .xlsx and .csv straight from your desktop. SheetJS parses
                the sheet — nothing gets retyped.
              </p>
            </article>

            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">02 / EXTRACTION</span>
              <h3 className="font-title text-title-md text-lp-fg">Every field, scored</h3>
              <p className="font-body text-body-md text-lp-sub">
                Origin, destination, equipment, dates, weight — each with a confidence score and
                the exact source span highlighted. Missing specs are flagged on arrival.
              </p>
            </article>

            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">03 / GAP CHECK</span>
              <h3 className="font-title text-title-md text-lp-fg">History fills gaps — never guesses</h3>
              <p className="font-body text-body-md text-lp-sub">
                Repeat-lane gaps are filled only from your verified customer history at 85%
                confidence or higher, always with a citation back to the original quote.
              </p>
            </article>

            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">04 / PRICING</span>
              <h3 className="font-title text-title-md text-lp-fg">Deterministic math, zero AI</h3>
              <p className="font-body text-body-md text-lp-sub">
                A TypeScript engine applies carrier pay, DOE PADD fuel, target margin, and your
                hard $125 gross profit floor. The model never touches a number.
              </p>
            </article>

            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">05 / APPROVAL</span>
              <h3 className="font-title text-title-md text-lp-fg">Manager review on big swings</h3>
              <p className="font-body text-body-md text-lp-sub">
                Quotes above your $5,000 threshold route to the approval queue. Your rep gives the
                final sign-off on every single send.
              </p>
            </article>

            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">06 / LEARNING LOOP</span>
              <h3 className="font-title text-title-md text-lp-fg">Edits become rules</h3>
              <p className="font-body text-body-md text-lp-sub">
                When a rep rewrites a drafted reply, the feedback loop records it — tomorrow&apos;s
                drafts match how your desk actually writes.
              </p>
            </article>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="flex flex-col gap-gutter-lg scroll-mt-20">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg text-lp-fg">
              Built for reps on the phone while a shipper waits.
            </h2>
            <p className="font-body text-body-md text-lp-sub">
              Three steps from raw inbox thread to a margin-checked quote ready to paste.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">
                01 / INTAKE &amp; EXTRACTION
              </span>
              <h3 className="font-title text-title-md text-lp-fg">Parse emails and spreadsheets</h3>
              <p className="font-body text-body-md text-lp-sub">
                Paste raw shipper threads or drop .xlsx and .csv sheets. Every extracted field
                shows a confidence score and source highlight; missing specs are flagged
                immediately.
              </p>
            </article>

            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">
                02 / DETERMINISTIC PRICING
              </span>
              <h3 className="font-title text-title-md text-lp-fg">Lock margin with your rules</h3>
              <p className="font-body text-body-md text-lp-sub">
                Carrier pay, DOE PADD fuel surcharge, target margin %, and your $125 gross profit
                floor are calculated deterministically. Quotes over $5,000 route for manager
                approval.
              </p>
            </article>

            <article className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-lp-accent-deep tabular-nums">
                03 / SIGN-OFF &amp; CHASER
              </span>
              <h3 className="font-title text-title-md text-lp-fg">Approve or chase missing specs</h3>
              <p className="font-body text-body-md text-lp-sub">
                Edit and copy the drafted customer email in one click, or generate a
                three-sentence chaser asking only for blocking pickup or weight details.
              </p>
            </article>
          </div>
        </section>

        {/* 60-Second Stress Test Spotlight */}
        <section
          id="stress-test"
          className="bg-lp-band border border-lp-border rounded-md p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-center scroll-mt-20"
        >
          <div className="flex flex-col gap-gutter-md">
            <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-sm py-gutter-xs rounded-sm bg-lp-bg border border-lp-border">
              <span className="w-1.5 h-1.5 rounded-full bg-lp-success" aria-hidden="true"></span>
              <span className="font-mono text-mono-sm text-lp-sub uppercase tracking-wider">
                60-Second Stress Test
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-lp-fg text-balance">
              Five RFQs. One minute. No sign-up.
            </h2>
            <p className="font-body text-body-md text-lp-sub">
              The public demo runs the real extraction pipeline on five messy shipper emails —
              confidence scores, blocking gaps, and rule-locked rates included.
            </p>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-lp-sub">
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>Paste five emails exactly as they arrived — typos and all.</span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>Watch confidence scores and blocking gaps appear instantly.</span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>Compare rule-locked rates against your $125 floor, side by side.</span>
              </li>
            </ul>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <Link
                href="/stress-test"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-lp-accent border border-lp-accent-border text-lp-on-accent font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">bolt</span>
                <span>Run the Stress Test</span>
              </Link>
              <span className="font-mono text-mono-sm text-lp-sub">Takes about 60 seconds</span>
            </div>
          </div>

          {/* Live sample output card */}
          <div className="bg-lp-inset border border-lp-border rounded-md p-gutter-md flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-lp-border">
              <span className="font-mono text-mono-md text-lp-fg">RFQ-4819</span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-lp-success-bg border border-lp-success text-lp-success-fg font-label text-label-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-lp-success" aria-hidden="true"></span>
                <span>Ready to Send</span>
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-lp-sub">Extraction</span>
                <span className="font-mono text-mono-md text-lp-fg tabular-nums">92% avg confidence · 0 gaps</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-lp-sub">Lane</span>
                <span className="font-mono text-mono-md text-lp-fg tabular-nums">CHI → DAL · 920 mi</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-lp-sub">Locked rate</span>
                <span className="font-mono text-mono-lg text-lp-accent-deep tabular-nums">$2,480</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-lp-sub">Gross profit</span>
                <span className="font-mono text-mono-md text-lp-success tabular-nums">$355 · +$230 above floor</span>
              </div>
            </div>
            <p className="font-mono text-mono-sm text-lp-sub border-t border-lp-border pt-gutter-sm">
              Calculated by pricing rules v3. No AI-generated numbers.
            </p>
          </div>
        </section>

        {/* Rule-Locked Pricing Guardrails */}
        <section id="pricing-guardrails" className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md scroll-mt-20">
          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-lp-border">
              <h3 className="font-headline text-headline-md text-lp-fg">What the parser handles</h3>
              <span className="font-mono text-mono-sm text-lp-sub">Extraction &amp; drafting</span>
            </div>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-lp-sub">
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>
                  Highlights exact origin, destination, equipment, and weight spans in the
                  original email.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>
                  Fills repeat-lane gaps only when verified customer history exceeds 85%
                  confidence.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>
                  Drafts concise customer replies and 3-sentence missing-info chasers, learning
                  from rep edits.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-lp-border">
              <h3 className="font-headline text-headline-md text-lp-fg">What Rules v3.2 lock</h3>
              <span className="font-mono text-mono-sm text-lp-accent-deep">Zero AI math</span>
            </div>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-lp-sub">
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-accent-deep text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  lock
                </span>
                <span>Carrier baseline pay plus live DOE PADD diesel surcharge lookup by lane.</span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-accent-deep text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  lock
                </span>
                <span>
                  Hard $125 minimum gross profit floor and configurable target margin percentage.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-accent-deep text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  lock
                </span>
                <span>
                  Automatic manager review flag on any spot quote above your $5,000 threshold.
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Security / Isolation */}
        <section id="security" className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md scroll-mt-20">
          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <span className="font-mono text-mono-sm text-lp-accent-deep uppercase tracking-wider">
              Per-tenant isolation
            </span>
            <h2 className="font-headline text-headline-lg text-lp-fg">Your lanes are your lanes.</h2>
            <p className="font-body text-body-md text-lp-sub">
              Every table in QuoteFlash sits behind Postgres row-level security keyed to your
              brokerage. Isolation is enforced by the database itself — not by application code
              someone could forget to write.
            </p>
          </div>

          <div className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-lp-sub">
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-accent-deep text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  lock
                </span>
                <span>
                  Row-level security on every table — even a direct API call cannot return another
                  tenant&apos;s rows.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-accent-deep text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  lock
                </span>
                <span>
                  The browser only ever holds a publishable key — no service-role secrets ship to
                  the client.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-accent-deep text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  lock
                </span>
                <span>
                  Two brokerages on QuoteFlash see nothing of each other — demo workspaces are
                  fully separated.
                </span>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-lp-accent-deep text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                  lock
                </span>
                <span>
                  Pricing rules, lane rates, and customer history are scoped to your org ID on
                  every query.
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="flex flex-col gap-gutter-lg scroll-mt-20">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg text-lp-fg">
              Built for the rep with a shipper on hold.
            </h2>
            <p className="font-body text-body-md text-lp-sub">
              What the desk feels like once the floor is watching every number.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <figure className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <span className="material-symbols-outlined text-lp-accent-deep text-[24px]" aria-hidden="true">
                format_quote
              </span>
              <blockquote className="font-body text-body-md text-lp-fg flex-1">
                The floor caught me twice in one week. That&apos;s not a feature I knew I needed —
                it&apos;s the reason I stopped lowballing reefer lanes.
              </blockquote>
              <figcaption className="flex flex-col gap-gutter-xs border-t border-lp-border pt-gutter-sm">
                <span className="font-title text-title-md text-lp-fg">Marcus Reid</span>
                <span className="font-mono text-mono-sm text-lp-sub">
                  Northstar Freight Brokerage · Chicago
                </span>
              </figcaption>
            </figure>

            <figure className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <span className="material-symbols-outlined text-lp-accent-deep text-[24px]" aria-hidden="true">
                format_quote
              </span>
              <blockquote className="font-body text-body-md text-lp-fg flex-1">
                It quoted a lane from a two-year-old email thread and showed me exactly which
                shipment it remembered. The citation is the trust.
              </blockquote>
              <figcaption className="flex flex-col gap-gutter-xs border-t border-lp-border pt-gutter-sm">
                <span className="font-title text-title-md text-lp-fg">Dana Whitfield</span>
                <span className="font-mono text-mono-sm text-lp-sub">
                  Cascade Logistics · Portland
                </span>
              </figcaption>
            </figure>

            <figure className="bg-lp-panel border border-lp-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <span className="material-symbols-outlined text-lp-accent-deep text-[24px]" aria-hidden="true">
                format_quote
              </span>
              <blockquote className="font-body text-body-md text-lp-fg flex-1">
                Quotes over five grand stop before they leave the desk. My manager signs off
                without a single &quot;quick question&quot; Slack ping.
              </blockquote>
              <figcaption className="flex flex-col gap-gutter-xs border-t border-lp-border pt-gutter-sm">
                <span className="font-title text-title-md text-lp-fg">Eli Torres</span>
                <span className="font-mono text-mono-sm text-lp-sub">
                  Redline Transport · Dallas
                </span>
              </figcaption>
            </figure>
          </div>
          <p className="font-mono text-mono-sm text-lp-sub">
            Demo personas shown for illustration.
          </p>
        </section>

        {/* FAQ */}
        <section id="faq" className="flex flex-col gap-gutter-lg scroll-mt-20">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg text-lp-fg">Questions, answered straight.</h2>
            <p className="font-body text-body-md text-lp-sub">
              The things every broker asks in the first five minutes.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <details className="faq-item bg-lp-panel border border-lp-border rounded-md">
              <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md font-title text-title-md text-lp-fg">
                <span>Does the AI ever make up a price?</span>
                <span className="material-symbols-outlined faq-chevron text-lp-accent-deep text-[20px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </summary>
              <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-lp-sub">
                No. Pricing runs in a deterministic TypeScript engine — carrier pay, DOE PADD fuel
                surcharge, target margin, and your gross profit floor. The language model only
                reads text and drafts email copy; it never does math.
              </p>
            </details>

            <details className="faq-item bg-lp-panel border border-lp-border rounded-md">
              <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md font-title text-title-md text-lp-fg">
                <span>What happens when a required field is missing?</span>
                <span className="material-symbols-outlined faq-chevron text-lp-accent-deep text-[20px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </summary>
              <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-lp-sub">
                The RFQ enters a missing-info state with the blocking gaps listed. You get a
                three-sentence chaser draft asking only for what&apos;s missing — the quote is
                never priced on a guess.
              </p>
            </details>

            <details className="faq-item bg-lp-panel border border-lp-border rounded-md">
              <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md font-title text-title-md text-lp-fg">
                <span>How does history auto-fill work?</span>
                <span className="material-symbols-outlined faq-chevron text-lp-accent-deep text-[20px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </summary>
              <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-lp-sub">
                When a repeat lane has shipped before, QuoteFlash offers the prior rate as a
                suggestion — but only at 85% confidence or higher, and always with a citation to
                the original quote so you can verify it before it reaches a customer.
              </p>
            </details>

            <details className="faq-item bg-lp-panel border border-lp-border rounded-md">
              <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md font-title text-title-md text-lp-fg">
                <span>Can other brokerages see my data?</span>
                <span className="material-symbols-outlined faq-chevron text-lp-accent-deep text-[20px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </summary>
              <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-lp-sub">
                No. Every table is protected by Postgres row-level security keyed to your
                brokerage — even the API cannot return another tenant&apos;s rows.
              </p>
            </details>

            <details className="faq-item bg-lp-panel border border-lp-border rounded-md">
              <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md font-title text-title-md text-lp-fg">
                <span>What can I paste or import?</span>
                <span className="material-symbols-outlined faq-chevron text-lp-accent-deep text-[20px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </summary>
              <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-lp-sub">
                Raw email text (copy-paste), .xlsx, and .csv RFQ sheets. Everything runs through
                the same confidence-scored extraction.
              </p>
            </details>

            <details className="faq-item bg-lp-panel border border-lp-border rounded-md">
              <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md font-title text-title-md text-lp-fg">
                <span>Do I need an account to try it?</span>
                <span className="material-symbols-outlined faq-chevron text-lp-accent-deep text-[20px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </summary>
              <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-lp-sub">
                No. The 60-second stress test runs without sign-up. Create an account when you
                want your own desk with seeded lane rates, pricing rules, and customer history.
              </p>
            </details>
          </div>
        </section>

        {/* Bottom Conversion Band */}
        <section className="bg-lp-band border border-lp-border rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-xl">
            <h2 className="font-headline text-headline-lg text-lp-fg">
              Test it on five real RFQs from your inbox.
            </h2>
            <p className="font-body text-body-md text-lp-sub">
              No sign-up required. Import 12 months of lane history later in under two minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <Link
              href="/stress-test"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-lp-accent border border-lp-accent-border text-lp-on-accent font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
            >
              <span>Run 60-Second Stress Test</span>
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-lp-bg border border-lp-border-strong text-lp-fg font-label text-label-lg hover:border-lp-band-btn-hover-border hover:bg-lp-band-btn-hover-bg transition-colors duration-state-change"
            >
              <span>Import CSV History</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-lp-border py-gutter-lg px-gutter-md lg:px-gutter-xl shrink-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-lp-sub font-body text-body-sm">
          <span>QuoteFlash Freight — Quoting desk for spot freight brokers.</span>
          <div className="flex items-center gap-gutter-md font-mono text-mono-sm">
            <Link href="/desk" className="hover:text-lp-fg transition-colors duration-state-change">
              Desk Queue
            </Link>
            <a
              href="#pricing-guardrails"
              className="hover:text-lp-fg transition-colors duration-state-change"
            >
              Pricing Rules
            </a>
            <a href="#faq" className="hover:text-lp-fg transition-colors duration-state-change">
              FAQ
            </a>
            <Link href="/loop" className="hover:text-lp-fg transition-colors duration-state-change">
              The Loop
            </Link>
            <Link href="/sign-up" className="hover:text-lp-fg transition-colors duration-state-change">
              CSV Import
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

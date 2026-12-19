import Link from "next/link";
import { SavingsCalculator } from "@/components/stress-test/savings-calculator";

export const metadata = {
  title: "60-Second RFQ Stress Test — QuoteFlash Freight",
  description: "Paste five messy RFQs. See your quotes in 60 seconds. No sign-up.",
};

export default function StressTestPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="h-16 border-b border-outline bg-surface-container-lowest px-gutter-md lg:px-gutter-xl">
        <div className="max-w-6xl mx-auto h-full flex items-center justify-between gap-gutter-md">
          <Link href="/" className="flex items-center gap-gutter-sm">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary text-[20px]" aria-hidden="true">bolt</span>
            </div>
            <span className="font-headline text-headline-md text-on-surface tracking-tight">QuoteFlash Freight</span>
          </Link>
          <div className="flex items-center gap-gutter-md">
            <Link href="/desk" className="font-label text-label-lg text-on-surface-variant hover:text-on-surface">
              Open Desk
            </Link>
            <Link
              href="/sign-up"
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
            >
              Run Your Own RFQs
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-section">
        <section className="max-w-3xl flex flex-col gap-gutter-lg">
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
            Paste five messy RFQs. See your quotes in 60 seconds.
          </h1>
          <p className="font-body text-headline-md text-on-surface-variant">
            No sign-up. Your data stays yours.
          </p>
          <div>
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">bolt</span>
              Run Your Own RFQs
            </Link>
          </div>
        </section>

        <section aria-label="Live extraction demo" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-6 bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-outline">
              <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Messy Shipper Email
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">Input</span>
            </div>
            <div className="font-mono text-mono-sm text-on-surface leading-relaxed flex flex-col gap-gutter-sm">
              <p className="text-on-surface-variant">Subject: Need truck ASAP - Chicago to Dallas</p>
              <p>
                Hey Marcus, got a load moving out of our{" "}
                <mark className="bg-success-container text-on-success-container px-1 rounded-sm">Chicago dock (60609)</mark>{" "}
                heading down to <mark className="bg-success-container text-on-success-container px-1 rounded-sm">Dallas 75201</mark>.
              </p>
              <p>
                <mark className="bg-success-container text-on-success-container px-1 rounded-sm">22 pallets</mark>{" "}
                frozen chicken, <mark className="bg-primary-container text-on-primary-container px-1 rounded-sm">~42,500 lbs</mark>.{" "}
                Needs <mark className="bg-success-container text-on-success-container px-1 rounded-sm">-10F continuous</mark>.
              </p>
              <p>Driver assist on unload, lumpers covered by us.</p>
            </div>
          </div>

          <div className="lg:col-span-6 bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-outline">
              <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Locked Rate
              </span>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-success">
                <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                <span>Above floor, ready to send</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-mono text-mono-hero-mobile lg:text-mono-hero text-primary tabular-nums">$2,480</p>
              <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">920 mi • $2.70/mi</span>
            </div>

            <div className="border-t border-outline pt-gutter-md grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Carrier pay</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">$1,886</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Fuel (DOE)</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">$239</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Margin</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">14.3%</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Gross profit</span>
                <span className="font-mono text-mono-md text-success tabular-nums">$355</span>
              </div>
            </div>

            <p className="font-mono text-mono-sm text-on-surface-variant">
              Calculated by pricing rules. No AI-generated numbers.
            </p>
          </div>
        </section>

        <SavingsCalculator />
      </main>

      <footer className="border-t border-outline py-gutter-lg px-gutter-md lg:px-gutter-xl">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-on-surface-variant font-body text-body-sm">
          <span>QuoteFlash Freight — Quoting desk for spot freight brokers.</span>
          <span className="font-mono text-mono-sm">Zero data retention on stress test</span>
        </div>
      </footer>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRfqFromEmail } from "@/lib/rfq-actions";

const SAMPLE_EMAIL = `From: sarah.jenkins@midwestcold.com
Subject: Need truck ASAP - Chicago to Dallas

Hey Marcus, got a load moving out of our Chicago dock (60609) heading down to Dallas 75201.
22 pallets frozen chicken, ~42,500 lbs. Needs -10F continuous.
Driver assist on unload, lumpers covered by us.
Pickup tomorrow.
Need a rate back before 2pm if you have capacity.`;

export function NewRfqForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"paste" | "drop">("paste");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ number: number; gaps: string[] } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await createRfqFromEmail(text);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setResult({ number: res.number, gaps: res.gaps });
    setTimeout(() => router.push("/desk"), res.gaps.length ? 900 : 500);
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">New RFQ Intake</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Paste a shipper email to extract fields and flag blocking gaps.
          </p>
        </div>
        <div className="inline-flex p-1 rounded bg-surface-container border border-outline self-start" role="tablist" aria-label="RFQ input mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "paste"}
            onClick={() => setMode("paste")}
            className={
              mode === "paste"
                ? "px-gutter-md py-gutter-xs rounded-sm bg-surface-container-high text-on-surface font-label text-label-sm transition-colors duration-state-change"
                : "px-gutter-md py-gutter-xs rounded-sm text-on-surface-variant hover:text-on-surface font-label text-label-sm transition-colors duration-state-change"
            }
          >
            Paste Email
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "drop"}
            onClick={() => setMode("drop")}
            className={
              mode === "drop"
                ? "px-gutter-md py-gutter-xs rounded-sm bg-surface-container-high text-on-surface font-label text-label-sm transition-colors duration-state-change"
                : "px-gutter-md py-gutter-xs rounded-sm text-on-surface-variant hover:text-on-surface font-label text-label-sm transition-colors duration-state-change"
            }
          >
            Drop Spreadsheet
          </button>
        </div>
      </div>

      {mode === "paste" ? (
        <form
          onSubmit={handleSubmit}
          className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <label htmlFor="rfq-email-input" className="font-label text-label-sm text-on-surface-variant">
              Raw shipper email or message
            </label>
            <button
              type="button"
              onClick={() => setText(SAMPLE_EMAIL)}
              className="font-label text-label-sm text-primary hover:underline"
            >
              Load sample email
            </button>
          </div>
          <textarea
            id="rfq-email-input"
            rows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`From: sarah.jenkins@midwestcold.com
Subject: Need truck ASAP - Chicago to Dallas

Hey Marcus, got a load moving out of our Chicago dock (60609) heading down to Dallas 75201.
22 pallets frozen chicken, ~42,500 lbs. Needs -10F continuous.
Driver assist on unload, lumpers covered by us.
Need a rate back before 2pm if you have capacity.`}
            className="w-full p-gutter-md rounded bg-surface-container-lowest border border-outline text-on-surface font-mono text-mono-md placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary leading-relaxed"
          />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pt-gutter-xs">
            <p className="font-body text-body-sm text-on-surface-variant">
              Missing specs are flagged as blocking gaps before pricing.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60 shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">bolt</span>
              {loading ? "Extracting…" : "Extract & Queue"}
            </button>
          </div>
          {error && <p role="alert" className="font-body text-body-sm text-warning">{error}</p>}
          {result && (
            <p role="status" className="font-body text-body-sm text-success">
              RFQ-{result.number} queued
              {result.gaps.length
                ? ` — ${result.gaps.length} blocking gap${result.gaps.length > 1 ? "s" : ""}: ${result.gaps.join(", ")}`
                : " — all blocking fields extracted"}
              . Redirecting to the desk…
            </p>
          )}
        </form>
      ) : (
        <section className="bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="border-2 border-dashed border-outline-variant rounded-md bg-surface-container-lowest p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md min-h-[280px]">
            <div className="w-12 h-12 rounded bg-surface-container border border-outline flex items-center justify-center text-on-surface-variant">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">upload_file</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-title text-title-md text-on-surface">Drop .xlsx or .csv load list here</p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Spreadsheet intake arrives with the CSV importer milestone.
              </p>
            </div>
            <span className="px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface-variant border border-outline font-label text-label-lg cursor-not-allowed">
              Browse files · coming soon
            </span>
          </div>
        </section>
      )}
    </div>
  );
}

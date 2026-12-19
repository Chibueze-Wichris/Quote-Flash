"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { RfqFields } from "@/lib/contracts/rfq";

type RfqRecord = {
  id: string;
  number: number;
  status: string;
  shipper_name: string | null;
  origin_city: string | null;
  origin_state: string | null;
  origin_zip: string | null;
  dest_city: string | null;
  dest_state: string | null;
  dest_zip: string | null;
  equipment: string | null;
  pickup_date: string | null;
  weight_lbs: number | null;
  pallets: number | null;
  special_requirements: string | null;
  blocking_gaps: string[] | null;
  raw_text: string;
  created_at: string;
  extraction: { fields?: RfqFields; provider?: string } | null;
};

function FieldRow({
  label,
  display,
  confidence,
  source,
  missing,
  hint,
}: {
  label: string;
  display: string;
  confidence?: number;
  source?: string;
  missing?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-gutter-xs py-gutter-sm border-b border-outline last:border-b-0">
      <div className="flex items-center justify-between gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
        {missing ? (
          <span className="inline-flex items-center gap-gutter-xs text-warning">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
            <span className="font-label text-label-sm">Required to price</span>
          </span>
        ) : confidence !== undefined ? (
          <span
            className={`inline-flex items-center gap-gutter-xs ${confidence >= 0.85 ? "text-success" : "text-primary"}`}
            title={`Source: ${source ?? "email"}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${confidence >= 0.85 ? "bg-success" : "bg-primary"}`}
              aria-hidden="true"
            />
            <span className="font-mono text-mono-sm tabular-nums">{Math.round(confidence * 100)}%</span>
          </span>
        ) : null}
      </div>
      <span className={`font-body text-body-md ${missing ? "text-warning" : "text-on-surface"}`}>{display}</span>
      {hint && <span className="font-body text-body-sm text-on-surface-variant">{hint}</span>}
    </div>
  );
}

export default function QuoteDetailPage() {
  const params = useParams<{ id: string }>();
  const [rfq, setRfq] = useState<RfqRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    supabase
      .from("rfqs")
      .select("*")
      .eq("id", params.id)
      .maybeSingle()
      .then(({ data, error: queryError }) => {
        if (cancelled) return;
        if (queryError) setError(queryError.message);
        else if (!data) setError("not-found");
        else setRfq(data as RfqRecord);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (error === "not-found") {
    return (
      <div className="flex-1 p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-md items-start">
        <h1 className="font-headline text-headline-lg text-on-surface">RFQ not found</h1>
        <Link href="/desk" className="font-label text-label-lg text-primary hover:underline">
          Back to Desk Queue
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-gutter-xl max-w-6xl w-full mx-auto">
        <p role="alert" className="font-body text-body-md text-warning">Could not load the RFQ: {error}</p>
      </div>
    );
  }

  if (!rfq) {
    return (
      <div className="flex-1 p-gutter-xl max-w-6xl w-full mx-auto">
        <span className="font-mono text-mono-sm text-on-surface-variant">Loading RFQ…</span>
      </div>
    );
  }

  const fields = rfq.extraction?.fields;
  const gaps: string[] = rfq.blocking_gaps ?? [];
  const blocked = gaps.length > 0;

  const loc = (l: { city: string; state: string; zip: string | null } | null | undefined) =>
    l ? `${l.city}, ${l.state}${l.zip ? ` (${l.zip})` : ""}` : null;

  return (
    <div className="flex-1 p-gutter-md lg:p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <Link
              href="/desk"
              className="font-label text-label-sm text-on-surface-variant hover:text-on-surface flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              <span>Desk Queue</span>
            </Link>
            <span className="text-on-surface-variant">/</span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">RFQ-{rfq.number}</span>
          </div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {rfq.shipper_name ?? "Unnamed shipper"}
            {rfq.origin_city && rfq.dest_city ? (
              <span className="text-on-surface-variant">
                {" "}
                • {rfq.origin_city}, {rfq.origin_state} → {rfq.dest_city}, {rfq.dest_state}
              </span>
            ) : null}
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            {rfq.equipment ?? "Equipment unknown"}
            {rfq.weight_lbs ? ` • ${rfq.weight_lbs.toLocaleString()} lbs` : ""}
            {rfq.pallets ? ` • ${rfq.pallets} pallets` : ""}
            {rfq.pickup_date ? ` • Pickup ${rfq.pickup_date}` : ""}
          </p>
        </div>
        <span
          role="status"
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm border self-start ${
            blocked
              ? "bg-warning-container text-on-warning-container border-warning/30"
              : "bg-surface-container-high text-on-surface-variant border-outline"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${blocked ? "bg-warning" : "bg-on-surface-variant"}`}
            aria-hidden="true"
          />
          <span className="font-label text-label-sm">
            {blocked ? `${gaps.length} blocking gap${gaps.length > 1 ? "s" : ""}` : "All blocking fields extracted"}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section
          aria-label="Original shipper email"
          className="lg:col-span-5 bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center justify-between pb-gutter-sm border-b border-outline">
            <h2 className="font-title text-title-md text-on-surface">Original Email</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {new Date(rfq.created_at).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          </header>
          <pre className="font-mono text-mono-sm text-on-surface-variant leading-relaxed whitespace-pre-wrap break-words">
            {rfq.raw_text}
          </pre>
          <div className="pt-gutter-sm border-t border-outline flex flex-wrap items-center gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
              <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
              Verified (≥85%)
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
              <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
              Verify span
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
              <span className="w-2 h-2 rounded-full bg-warning" aria-hidden="true" />
              Missing / Blocking
            </span>
          </div>
        </section>

        <section
          aria-label="Extracted load specs"
          className="lg:col-span-7 bg-surface-container border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center justify-between pb-gutter-sm border-b border-outline">
            <h2 className="font-title text-title-md text-on-surface">Extracted Load Specs</h2>
            <span className="font-body text-body-sm text-on-surface-variant">
              {rfq.extraction?.provider ?? "unknown"} · {fields ? Object.keys(fields).length : 0} fields
            </span>
          </header>

          <div className="flex flex-col">
            <FieldRow
              label="Origin"
              display={
                loc(fields?.origin.value) ??
                [rfq.origin_city, rfq.origin_state].filter(Boolean).join(", ") ??
                "—"
              }
              confidence={fields?.origin.confidence}
              source={fields?.origin.source}
              missing={gaps.includes("origin")}
            />
            <FieldRow
              label="Destination"
              display={
                loc(fields?.destination.value) ??
                [rfq.dest_city, rfq.dest_state].filter(Boolean).join(", ") ??
                "—"
              }
              confidence={fields?.destination.confidence}
              source={fields?.destination.source}
              missing={gaps.includes("destination")}
            />
            <FieldRow
              label="Equipment"
              display={fields?.equipment.value ?? rfq.equipment ?? "—"}
              confidence={fields?.equipment.confidence}
              source={fields?.equipment.source}
              missing={gaps.includes("equipment")}
            />
            <FieldRow
              label="Pickup date"
              display={fields?.pickup_date.value ?? rfq.pickup_date ?? "—"}
              confidence={fields?.pickup_date.confidence}
              source={fields?.pickup_date.source}
              missing={gaps.includes("pickup_date")}
              hint={gaps.includes("pickup_date") ? "Couldn't read the pickup date from this email." : undefined}
            />
            <FieldRow
              label="Weight"
              display={
                fields?.weight_lbs.value
                  ? `${fields.weight_lbs.value.toLocaleString()} lbs`
                  : rfq.weight_lbs
                    ? `${rfq.weight_lbs.toLocaleString()} lbs`
                    : "—"
              }
              confidence={fields?.weight_lbs.confidence}
              source={fields?.weight_lbs.source}
            />
            <FieldRow
              label="Pallets"
              display={fields?.pallets.value ? `${fields.pallets.value}` : rfq.pallets ? `${rfq.pallets}` : "—"}
              confidence={fields?.pallets.confidence}
              source={fields?.pallets.source}
            />
            <FieldRow
              label="Special requirements"
              display={fields?.special_requirements.value ?? rfq.special_requirements ?? "—"}
              confidence={fields?.special_requirements.confidence}
              source={fields?.special_requirements.source}
            />
          </div>

          <div className="pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-sm text-on-surface-variant">
              Pricing engine + Missing Info Chaser land in M2/M3.
            </span>
            <span className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-surface-container-high text-on-surface-variant border border-outline font-label text-label-lg cursor-not-allowed">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>
              Calculate Quote
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

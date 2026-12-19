"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export type QueueRow = {
  id: string;
  number: number;
  status: string;
  shipper_name: string | null;
  origin_city: string | null;
  origin_state: string | null;
  dest_city: string | null;
  dest_state: string | null;
  equipment: string | null;
  pickup_date: string | null;
  blocking_gaps: string[];
  created_at: string;
  total_rate: number | null;
};

const STATUS_META: Record<string, { label: string; badge: string; dot: string }> = {
  draft: { label: "Extracting", badge: "bg-surface-container-high text-on-surface-variant border-outline", dot: "bg-on-surface-variant animate-pulse" },
  extracting: { label: "Extracting", badge: "bg-surface-container-high text-on-surface-variant border-outline", dot: "bg-on-surface-variant animate-pulse" },
  missing_info: { label: "Missing Info", badge: "bg-warning-container text-on-warning-container border-warning/30", dot: "bg-warning" },
  priced: { label: "Ready to Send", badge: "bg-success-container text-on-success-container border-success/25", dot: "bg-success" },
  needs_approval: { label: "Needs Approval", badge: "bg-primary-container text-on-primary-container border-primary/30", dot: "bg-primary" },
  ready: { label: "Ready to Send", badge: "bg-success-container text-on-success-container border-success/25", dot: "bg-success" },
  sent: { label: "Sent", badge: "bg-success-container text-on-success-container border-success/25", dot: "bg-success" },
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "ready", label: "Ready to Send" },
  { id: "approval", label: "Needs Approval" },
  { id: "missing", label: "Missing Info" },
  { id: "drafting", label: "Drafting" },
];

function matchesFilter(status: string, filter: string): boolean {
  if (filter === "all") return true;
  if (filter === "ready") return status === "ready" || status === "priced" || status === "sent";
  if (filter === "approval") return status === "needs_approval";
  if (filter === "missing") return status === "missing_info";
  if (filter === "drafting") return status === "draft" || status === "extracting";
  return true;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? STATUS_META.draft;
  return (
    <span role="status" className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm border ${meta.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      <span className="font-label text-label-sm">{meta.label}</span>
    </span>
  );
}

export function QueueList({ rows }: { rows: QueueRow[] }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  // Tick once a minute so relative times stay fresh without SSR/CSR mismatch.
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60000);
    return () => clearInterval(t);
  }, []);

  const visible = rows.filter((row) => {
    const haystack = [
      row.shipper_name ?? "",
      row.origin_city ?? "",
      row.origin_state ?? "",
      row.dest_city ?? "",
      row.dest_state ?? "",
      row.equipment ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return matchesFilter(row.status, filter) && (!query || haystack.includes(query.toLowerCase()));
  });

  if (rows.length === 0) {
    return (
      <section className="bg-surface-container border border-outline rounded-md p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md min-h-[260px]">
        <div className="w-10 h-10 rounded bg-surface-container-high border border-outline flex items-center justify-center text-on-surface-variant">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">inbox</span>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <p className="font-title text-title-md text-on-surface">No open RFQs. Paste your first email to start.</p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Incoming shipper emails and spreadsheets appear here automatically.
          </p>
        </div>
        <Link
          href="/new-rfq"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
        >
          <span data-design-text-token="label-lg">Paste First Email</span>
        </Link>
      </section>
    );
  }

  const counts = {
    all: rows.length,
    ready: rows.filter((r) => matchesFilter(r.status, "ready")).length,
    approval: rows.filter((r) => matchesFilter(r.status, "approval")).length,
    missing: rows.filter((r) => matchesFilter(r.status, "missing")).length,
    drafting: rows.filter((r) => matchesFilter(r.status, "drafting")).length,
  };

  return (
    <>
      <section aria-label="Queue filters" className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist" aria-label="Status filters">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={
                filter === f.id
                  ? "px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-sm"
                  : "px-gutter-md py-gutter-xs rounded-full bg-surface-container text-on-surface-variant border border-outline hover:text-on-surface font-label text-label-sm"
              }
            >
              {f.label} ({counts[f.id as keyof typeof counts]})
            </button>
          ))}
        </div>
        <div className="relative flex items-center w-full lg:w-72">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 pointer-events-none" aria-hidden="true">search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search shipper, lane, equipment..."
            aria-label="Search queue"
            className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline text-on-surface font-body text-body-sm placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      </section>

      <section aria-label="Quote requests" className="flex flex-col gap-gutter-sm">
        {visible.map((row) => (
          <Link
            key={row.id}
            href={`/quote/${row.id}`}
            className="bg-surface-container border border-outline rounded-md px-gutter-lg py-gutter-md grid grid-cols-1 md:grid-cols-12 items-center gap-gutter-md hover:bg-surface-container-high hover:border-outline-variant transition-colors duration-state-change"
          >
            <div className="md:col-span-3">
              <h2 className="font-title text-title-md text-on-surface">{row.shipper_name ?? "Unnamed shipper"}</h2>
              <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                RFQ-{row.number} · {timeAgo(row.created_at)}
              </p>
            </div>
            <div className="md:col-span-4">
              <p className="font-body text-body-md text-on-surface">
                {row.origin_city ?? "?"}, {row.origin_state ?? ""} → {row.dest_city ?? "?"}, {row.dest_state ?? ""}
              </p>
              <p className={`font-body text-body-sm ${row.blocking_gaps?.length ? "text-warning" : "text-on-surface-variant"}`}>
                {row.equipment ?? "Equipment unknown"}
                {row.pickup_date
                  ? ` · Pickup ${row.pickup_date}`
                  : row.blocking_gaps?.includes("pickup_date")
                    ? " · Pickup date missing"
                    : ""}
              </p>
            </div>
            <div className="md:col-span-3">
              <StatusBadge status={row.status} />
            </div>
            <div className="md:col-span-2 md:text-right">
              <span className={`font-mono text-mono-lg tabular-nums ${row.total_rate ? "text-on-surface" : "text-on-surface-variant"}`}>
                {row.total_rate ? `$${row.total_rate.toLocaleString("en-US")}` : "--"}
              </span>
            </div>
          </Link>
        ))}
        {visible.length === 0 && (
          <section className="bg-surface-container border border-outline rounded-md p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md min-h-[200px]">
            <p className="font-title text-title-md text-on-surface">Nothing matches this filter.</p>
            <p className="font-body text-body-sm text-on-surface-variant">Try another status or clear the search.</p>
          </section>
        )}
      </section>
    </>
  );
}

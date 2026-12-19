"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { QueueList, type QueueRow } from "@/components/desk/queue-list";

function QueueSkeleton() {
  return (
    <div className="flex flex-col gap-gutter-sm" aria-label="Loading quote requests" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bg-surface-container border border-outline rounded-md px-gutter-lg py-gutter-md grid grid-cols-12 items-center gap-gutter-md">
          <div className="col-span-3 flex flex-col gap-gutter-xs">
            <div className="h-4 w-36 rounded-sm bg-surface-container-high animate-pulse" />
            <div className="h-3 w-16 rounded-sm bg-surface-container-high animate-pulse" />
          </div>
          <div className="col-span-4 flex flex-col gap-gutter-xs">
            <div className="h-4 w-44 rounded-sm bg-surface-container-high animate-pulse" />
            <div className="h-3 w-32 rounded-sm bg-surface-container-high animate-pulse" />
          </div>
          <div className="col-span-3">
            <div className="h-6 w-28 rounded-sm bg-surface-container-high animate-pulse" />
          </div>
          <div className="col-span-2 flex justify-end">
            <div className="h-5 w-16 rounded-sm bg-surface-container-high animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

type RawRow = {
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
  blocking_gaps: string[] | null;
  created_at: string;
  quotes: { total_rate: number | null }[] | { total_rate: number | null } | null;
};

export default function DeskPage() {
  const [rows, setRows] = useState<QueueRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    setRows(null);
    setError(null);

    supabase
      .from("rfqs")
      .select(
        `id, number, status, shipper_name, origin_city, origin_state, dest_city,
         dest_state, equipment, pickup_date, blocking_gaps, created_at,
         quotes(total_rate)`
      )
      .order("created_at", { ascending: false })
      .then(({ data, error: queryError }) => {
        if (cancelled) return;
        if (queryError) {
          setError(queryError.message);
          setRows([]);
          return;
        }
        const mapped: QueueRow[] = ((data ?? []) as RawRow[]).map((r) => ({
          id: r.id,
          number: r.number,
          status: r.status,
          shipper_name: r.shipper_name,
          origin_city: r.origin_city,
          origin_state: r.origin_state,
          dest_city: r.dest_city,
          dest_state: r.dest_state,
          equipment: r.equipment,
          pickup_date: r.pickup_date,
          blocking_gaps: r.blocking_gaps ?? [],
          created_at: r.created_at,
          total_rate: Array.isArray(r.quotes)
            ? (r.quotes[0]?.total_rate ?? null)
            : (r.quotes as { total_rate: number } | null)?.total_rate ?? null,
        }));
        setRows(mapped);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return (
    <div className="flex-1 p-gutter-md lg:p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Desk Queue</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Live spot RFQs ranked by arrival time and approval status.
          </p>
        </div>
        <Link
          href="/new-rfq"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change self-start"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          New RFQ
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="bg-warning-container border border-warning/30 rounded-md p-gutter-lg flex flex-col gap-gutter-sm items-start"
        >
          <span className="font-title text-title-md text-on-warning-container">
            Couldn&apos;t load the queue
          </span>
          <span className="font-body text-body-md text-on-surface">{error}</span>
          <span className="font-body text-body-sm text-on-surface-variant">
            This is usually a temporary connection problem — your RFQs are safe.
          </span>
          <button
            type="button"
            onClick={() => setAttempt((a) => a + 1)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
            Try again
          </button>
        </div>
      )}
      {rows === null && !error && <QueueSkeleton />}
      {rows !== null && <QueueList rows={rows} />}
    </div>
  );
}

"use client";

import { useState } from "react";

export function SavingsCalculator() {
  const [rfqs, setRfqs] = useState(85);
  const [mins, setMins] = useState(14);

  const savedMinsPerQuote = Math.max(0, mins - 2);
  const hoursPerMonth = ((rfqs * 4.33 * savedMinsPerQuote) / 60).toFixed(1);

  return (
    <section
      aria-label="Speed to quote calculator"
      className="bg-surface-container border border-outline rounded-md p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center"
    >
      <div className="lg:col-span-5 flex flex-col gap-gutter-xs">
        <h2 className="font-headline text-headline-lg text-on-surface">Speed-to-Quote Calculator</h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Estimate monthly rep hours recovered when extraction and rule-based pricing take 60 seconds.
        </p>
      </div>

      <div className="lg:col-span-4 grid grid-cols-2 gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">RFQs per week</span>
          <input
            type="number"
            value={rfqs}
            min={1}
            onChange={(e) => setRfqs(parseInt(e.target.value, 10) || 0)}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline text-on-surface font-mono text-mono-md tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Avg mins / quote</span>
          <input
            type="number"
            value={mins}
            min={2}
            onChange={(e) => setMins(parseInt(e.target.value, 10) || 0)}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline text-on-surface font-mono text-mono-md tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
      </div>

      <div className="lg:col-span-3 lg:text-right flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-variant">Hours saved per month</span>
        <p className="font-mono text-mono-hero-mobile lg:text-mono-hero text-primary tabular-nums">
          {hoursPerMonth} hrs
        </p>
      </div>
    </section>
  );
}

/**
 * Busy-state UI primitives: spinner, indeterminate progress bar, and a
 * step list that carries the user through multi-stage actions.
 */

export function Spinner({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`material-symbols-outlined animate-spin inline-flex ${className}`}
      style={{ fontSize: size }}
      aria-hidden="true"
    >
      progress_activity
    </span>
  );
}

export function IndeterminateBar({
  tone = "primary",
  label,
}: {
  tone?: "primary" | "success" | "warning";
  label?: string;
}) {
  const color =
    tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-primary";
  return (
    <div
      className="h-1 w-full rounded-full bg-surface-container-high overflow-hidden"
      role="progressbar"
      aria-label={label ?? "Working"}
      aria-busy="true"
    >
      <div className={`h-full w-1/3 rounded-full ${color} qf-indeterminate`} />
    </div>
  );
}

export type StepState = "done" | "active" | "pending";

export function StepList({
  steps,
}: {
  steps: { label: string; state: StepState; detail?: string }[];
}) {
  return (
    <ol className="flex flex-col gap-gutter-md" aria-label="Progress">
      {steps.map((s) => (
        <li key={s.label} className="flex items-start gap-gutter-sm">
          <span className="mt-0.5 flex w-5 justify-center">
            {s.state === "done" && (
              <span className="material-symbols-outlined text-success text-[18px]" aria-hidden="true">
                check_circle
              </span>
            )}
            {s.state === "active" && <Spinner size={18} className="text-primary" />}
            {s.state === "pending" && (
              <span className="material-symbols-outlined text-[18px] opacity-40" aria-hidden="true">
                radio_button_unchecked
              </span>
            )}
          </span>
          <span className="flex flex-col gap-gutter-xs min-w-0">
            <span
              className={`font-body text-body-md ${
                s.state === "pending" ? "text-on-surface-variant opacity-70" : "text-on-surface"
              } ${s.state === "active" ? "font-medium" : ""}`}
            >
              {s.label}
            </span>
            {s.detail && (
              <span className="font-body text-body-sm text-on-surface-variant">{s.detail}</span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Elapsed-time status copy so a slow request never feels dead. */
export function statusForElapsed(seconds: number, base: string): string {
  if (seconds < 5) return base;
  if (seconds < 12) return `${base} — first calls can take a few seconds…`;
  return `${base} — slow connection detected, still trying…`;
}

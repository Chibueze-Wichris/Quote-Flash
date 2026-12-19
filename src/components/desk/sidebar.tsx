"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  icon: string;
  soon?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/desk", label: "Desk Queue", icon: "inbox" },
  { href: "/new-rfq", label: "New RFQ", icon: "add_circle" },
  { href: "/pricing-rules", label: "Pricing Rules", icon: "tune", soon: true },
  { href: "/lane-rates", label: "Lane Rates", icon: "route", soon: true },
  { href: "/customers", label: "Customers", icon: "business", soon: true },
  { href: "/settings", label: "Settings", icon: "settings", soon: true },
];

export function Sidebar({
  ruleVersion,
  floor,
}: {
  ruleVersion: number;
  floor: number;
}) {
  const pathname = usePathname();

  return (
    <aside className="w-16 lg:w-56 shrink-0 bg-surface-container-lowest border-r border-outline flex flex-col justify-between py-gutter-lg px-gutter-sm lg:px-gutter-md sticky top-0 h-screen">
      <div className="flex flex-col gap-gutter-lg">
        <Link href="/desk" className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-primary text-[20px]" aria-hidden="true">bolt</span>
          </div>
          <span className="hidden lg:inline font-headline text-headline-md text-on-surface tracking-tight">QuoteFlash</span>
        </Link>

        <nav aria-label="Main navigation" className="flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            if (item.soon) {
              return (
                <span
                  key={item.href}
                  aria-disabled="true"
                  title="Arrives in a later milestone"
                  className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-on-surface-variant/40 cursor-not-allowed select-none"
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">{item.icon}</span>
                  <span className="hidden lg:inline font-label text-label-lg">{item.label}</span>
                  <span className="hidden lg:inline ml-auto font-mono text-[10px] text-on-surface-variant/50">soon</span>
                </span>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded bg-surface-container text-on-surface border border-outline"
                    : "flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors duration-state-change"
                }
              >
                <span
                  className={`material-symbols-outlined text-[20px] shrink-0 ${active ? "text-primary" : ""}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="hidden lg:inline font-label text-label-lg">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:flex flex-col gap-gutter-xs px-gutter-sm pt-gutter-md border-t border-outline">
        <span className="font-mono text-mono-sm text-on-surface-variant">Rules v{ruleVersion}.0 active</span>
        <span className="font-body text-body-sm text-on-surface-variant">Floor: ${floor} min GP</span>
      </div>
    </aside>
  );
}

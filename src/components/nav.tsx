"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Overview" },
  { href: "/transfer", label: "Transfer" },
  { href: "/bills", label: "Bills" },
  { href: "/payees", label: "Payees" },
  { href: "/activity", label: "Activity" },
] as const;

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col">
      {items.map(({ href, label }) => {
        const active = href === "/" ? path === "/" || path.startsWith("/accounts") : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="shrink-0 rounded-lg px-3 py-2.5 text-muted hover:text-ink aria-[current=page]:bg-lotus-tint aria-[current=page]:font-medium aria-[current=page]:text-lotus-dark"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

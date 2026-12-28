"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Analytics", exact: true },
  { href: "/admin/accounts", label: "Accounts" },
  { href: "/admin/leads", label: "Lead generation" },
  { href: "/admin/partners", label: "Partner portal" },
  { href: "/admin/admins", label: "Admins" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-6">
      {TABS.map((t) => {
        const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`whitespace-nowrap border-b-2 px-3 pb-3 pt-1 text-sm transition-colors ${
              active ? "border-amber text-paper" : "border-transparent text-paper/60 hover:text-paper"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

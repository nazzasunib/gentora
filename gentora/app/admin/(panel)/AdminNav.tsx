"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function AdminNav({ items }: { items: { href: string; label: string; icon: React.ReactNode }[] }) {
  const path = usePathname();
  return (
    <nav className="no-scrollbar mt-4 flex gap-1 overflow-x-auto lg:mt-8 lg:flex-col" aria-label="Admin">
      {items.map((i) => {
        const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined}
            className={cn("flex shrink-0 items-center gap-2.5 rounded px-3 py-2 text-[14px] transition-colors", active ? "bg-white/10 text-white" : "text-muted hover:text-white")}>
            {i.icon} {i.label}
          </Link>
        );
      })}
    </nav>
  );
}

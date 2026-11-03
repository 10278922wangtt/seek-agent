"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, House, Languages, Layers, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";
import { SettingsDialog } from "@/components/settings-dialog";

const links = [
  { href: "/", label: "今日", icon: House },
  { href: "/plan", label: "十二周", icon: BookOpenText },
  { href: "/grammar", label: "语法", icon: Languages },
  { href: "/cards", label: "卡片", icon: Layers },
  { href: "/quiz", label: "小测", icon: ListChecks },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-3 px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg border border-primary/25 bg-card font-serif text-lg text-primary">
              四
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-base">四級手帖</span>
              <span className="text-[11px] tracking-[0.18em] text-muted-foreground">
                N4 · 十二周
              </span>
            </span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  isActive(pathname, link.href) && "bg-card text-foreground shadow-sm",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto md:ml-2">
            <SettingsDialog />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-28 md:pb-12">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur md:hidden">
        <ul className="grid grid-cols-5">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2 text-[11px] text-muted-foreground",
                    active && "text-primary",
                  )}
                >
                  <Icon className="size-4" />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

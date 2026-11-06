"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, House, Languages, Layers, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";
import { levelIds, levelMeta } from "@/lib/levels";
import { useProgress } from "@/lib/progress";
import { AccountDialog } from "@/components/account-dialog";
import { LoginScreen } from "@/components/login-screen";
import { SettingsDialog } from "@/components/settings-dialog";
import { LoadingSheet } from "@/components/loading-sheet";
import { InstallHelp, useInstalledApp } from "@/components/install-app";
import { useAccount } from "@/lib/accounts";

const links = [
  { href: "/", label: "今日", icon: House },
  { href: "/plan", label: "十二周", icon: BookOpenText },
  { href: "/grammar", label: "语法", icon: Languages },
  { href: "/cards", label: "卡片", icon: Layers },
  { href: "/quiz", label: "小测", icon: ListChecks },
];

const shellClass =
  "app-screen mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-hidden min-[520px]:my-4 min-[520px]:h-[calc(100dvh-2rem)] min-[520px]:rounded-[2rem] min-[520px]:shadow-[0_24px_80px_rgba(0,0,0,0.35)] min-[520px]:ring-8 min-[520px]:ring-[#121820]";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const account = useAccount();
  if (!account.ready) {
    return (
      <div className={shellClass}>
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <LoadingSheet />
        </main>
      </div>
    );
  }
  if (!account.current) {
    return (
      <div className={shellClass}>
        <LoginScreen accounts={account.accounts} legacyPending={account.legacyPending} />
      </div>
    );
  }
  return <StudyFrame accountName={account.current}>{children}</StudyFrame>;
}

function StudyFrame({ accountName, children }: { accountName: { id: string; name: string }; children: ReactNode }) {
  const pathname = usePathname();
  const { level, setLevel } = useProgress();
  const meta = levelMeta[level];
  const { installed, promptEvent, setPromptEvent } = useInstalledApp();
  const [helpOpen, setHelpOpen] = useState(false);

  function install() {
    if (!promptEvent) {
      setHelpOpen(true);
      return;
    }
    void promptEvent.prompt().then(
      () => setPromptEvent(null),
      () => setHelpOpen(true),
    );
  }

  return (
    <div className={shellClass}>
      <header className="shrink-0 border-b border-border/80 bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="flex h-14 items-center gap-2 px-3">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary/25 bg-card font-serif text-lg text-primary">
              {meta.mark}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-serif text-base">{meta.name}</span>
              <span className="text-[11px] tracking-[0.16em] text-muted-foreground">{meta.code}</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-1.5">
            <AccountDialog current={accountName} />
            <SettingsDialog installed={installed} onInstall={install} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 px-3 pb-3">
          {levelIds.map((id) => {
            const item = levelMeta[id];
            const selected = id === level;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                className={cn(
                  "h-10 rounded-xl text-sm",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-foreground ring-1 ring-foreground/10",
                )}
                onClick={() => setLevel(id)}
              >
                {item.switchLabel}
              </button>
            );
          })}
        </div>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-4">{children}</main>
      <nav className="shrink-0 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <ul className="grid h-16 grid-cols-5">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex h-full flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground",
                    active && "text-primary",
                  )}
                >
                  <Icon className="size-5" />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <InstallHelp open={helpOpen} onOpenChange={setHelpOpen} />
    </div>
  );
}

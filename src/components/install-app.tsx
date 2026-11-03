"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "n4-techo-install-dismissed";

function isStandalone() {
  const ios = (navigator as Navigator & { standalone?: boolean }).standalone;
  return window.matchMedia("(display-mode: standalone)").matches || Boolean(ios);
}

function subscribeInstalled(listener: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", listener);
  window.addEventListener("appinstalled", listener);
  return () => {
    media.removeEventListener("change", listener);
    window.removeEventListener("appinstalled", listener);
  };
}

const dismissListeners = new Set<() => void>();

function subscribeDismiss(listener: () => void) {
  dismissListeners.add(listener);
  return () => dismissListeners.delete(listener);
}

function isDismissed() {
  return localStorage.getItem(DISMISS_KEY) === "1";
}

function dismissInstall() {
  localStorage.setItem(DISMISS_KEY, "1");
  dismissListeners.forEach((listener) => listener());
}

export function useInstalledApp() {
  const installed = useSyncExternalStore(subscribeInstalled, isStandalone, () => false);
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  return { installed, promptEvent, setPromptEvent };
}

export function InstallButton({
  promptEvent,
  onNeedHelp,
  onPrompted,
}: {
  promptEvent: BeforeInstallPromptEvent | null;
  onNeedHelp: () => void;
  onPrompted: () => void;
}) {
  return (
    <Button
      type="button"
      variant="secondary"
      className="h-10 px-3"
      onClick={async () => {
        if (!promptEvent) {
          onNeedHelp();
          return;
        }
        try {
          await promptEvent.prompt();
          onPrompted();
        } catch {
          onNeedHelp();
        }
      }}
    >
      <Download />
      安装
    </Button>
  );
}

export function InstallHelp({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>安装到手机</DialogTitle>
          <DialogDescription>装好之后从图标打开，不再显示浏览器地址栏。</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm leading-6">
          <p>
            <span className="font-medium">iPhone：</span>
            用 Safari 打开，点底部的分享按钮，再选「添加到主屏幕」。
          </p>
          <p>
            <span className="font-medium">Android：</span>
            用 Chrome 打开，点右上角菜单，选「安装应用」或「添加到主屏幕」。
          </p>
          <p className="text-muted-foreground">学习进度保存在这台手机的这个应用里，换浏览器或清掉网站数据会重来。</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function InstallBanner({ onInstall }: { onInstall: () => void }) {
  const hidden = useSyncExternalStore(subscribeDismiss, isDismissed, () => true);

  if (hidden) return null;

  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl bg-primary px-3 py-3 text-primary-foreground">
      <p className="min-w-0 flex-1 text-sm leading-5">装到主屏幕，下次从图标直接打开。</p>
      <Button type="button" variant="secondary" className="h-10 shrink-0 px-3" onClick={onInstall}>
        安装
      </Button>
      <button
        type="button"
        className="shrink-0 px-1 text-xs text-primary-foreground/80"
        onClick={dismissInstall}
      >
        稍后
      </button>
    </div>
  );
}

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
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
          <p className="text-muted-foreground">
            每个账号的进度保存在这台手机的这个应用里。换浏览器、换账号，或清掉网站数据，都会看到另一份记录。
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

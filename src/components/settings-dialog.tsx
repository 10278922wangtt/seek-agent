"use client";

import { useState } from "react";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { levelMeta } from "@/lib/levels";
import { useProgress } from "@/lib/progress";

export function SettingsDialog({ installed, onInstall }: { installed: boolean; onInstall: () => void }) {
  const { ready, level, state, setStartedOn, setExamOn, reset } = useProgress();
  const meta = levelMeta[level];
  const [confirming, setConfirming] = useState(false);

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) setConfirming(false);
      }}
    >
      <DialogTrigger render={<Button variant="outline" className="h-10 px-3" />}>
        <Settings2 />
        设置
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>手帖设置</DialogTitle>
          <DialogDescription>
            {meta.code} 的开始日、考试日和完成记录只留在这个账号里。换到另一级、或换一个账号，都不会混到一起。
          </DialogDescription>
        </DialogHeader>
        <label className="grid gap-1.5 text-sm">
          开始日期
          <Input
            type="date"
            className="h-11 text-base"
            disabled={!ready}
            value={state.startedOn ?? ""}
            onChange={(event) => setStartedOn(event.target.value || null)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          考试日期
          <Input
            type="date"
            className="h-11 text-base"
            disabled={!ready}
            value={state.examOn ?? ""}
            onChange={(event) => setExamOn(event.target.value || null)}
          />
        </label>
        {installed ? null : (
          <Button type="button" variant="outline" className="h-11" onClick={onInstall}>
            安装到主屏幕
          </Button>
        )}
        {confirming ? (
          <div className="rounded-xl bg-destructive/10 p-3 text-sm">
            <p>只会清掉 {meta.code} 的天数、卡片和测验。另一级还在。</p>
            <div className="mt-3 flex gap-2">
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  reset();
                  setConfirming(false);
                }}
              >
                确认清除
              </Button>
              <Button type="button" variant="outline" onClick={() => setConfirming(false)}>
                留下
              </Button>
            </div>
          </div>
        ) : (
          <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
            清除这一级的进度
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

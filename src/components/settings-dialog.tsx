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
import { useProgress } from "@/lib/progress";

export function SettingsDialog() {
  const { ready, state, setStartedOn, setExamOn, reset } = useProgress();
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
            开始日、考试日和完成记录都只留在这台浏览器里。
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
        {confirming ? (
          <div className="rounded-xl bg-destructive/10 p-3 text-sm">
            <p>完成的天数、卡片和测验成绩会一并清掉。</p>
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
            清除全部进度
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

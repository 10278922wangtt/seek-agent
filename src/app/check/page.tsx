"use client";

import { N4CheckRunner } from "@/components/n4-check-runner";
import { LoadingSheet } from "@/components/loading-sheet";
import { useProgress } from "@/lib/progress";

export default function CheckPage() {
  const { ready, level } = useProgress();
  if (!ready) return <LoadingSheet />;
  if (level !== "n4") {
    return (
      <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <h1 className="font-serif text-2xl">这套检查是 N4 的</h1>
        <p className="mt-2 text-sm leading-6">
          十二周 N4 学完以后用。题目比 N4 的小测稍难一点，时间按 N4 考试。请先在顶部切回 N4 四級。
        </p>
      </div>
    );
  }
  return <N4CheckRunner />;
}

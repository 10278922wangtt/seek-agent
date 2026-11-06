"use client";

import { useEffect, useState } from "react";
import { studyTips } from "@/lib/study-tips";

export function LoadingSheet() {
  const [tip, setTip] = useState(studyTips[0]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const index = Math.floor(Math.random() * studyTips.length);
      setTip(studyTips[index] ?? studyTips[0]);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className="flex min-h-[60vh] flex-1 flex-col items-center justify-center px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="grid size-16 place-items-center rounded-2xl border border-primary/25 bg-card font-serif text-3xl text-primary shadow-sm">
        四
      </span>
      <p className="mt-5 font-serif text-2xl">四級手帖</p>
      <p className="mt-4 text-xs tracking-[0.18em] text-persimmon">记单词</p>
      <p className="mt-2 max-w-[17rem] text-balance text-sm leading-6 text-foreground/80">
        {tip}
      </p>
      <div className="mt-8 h-1.5 w-40 overflow-hidden rounded-full bg-foreground/10">
        <div className="boot-bar h-full w-1/2 rounded-full bg-primary" />
      </div>
    </div>
  );
}

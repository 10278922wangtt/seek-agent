"use client";

import Link from "next/link";
import { useState } from "react";
import { QuizRunner } from "@/components/quiz-runner";
import { ExamRunner } from "@/components/exam-runner";
import { ListeningRunner } from "@/components/listening-runner";
import { LoadingSheet } from "@/components/loading-sheet";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

type Mode = "exam" | "week" | "listening";

export default function QuizPage() {
  const { ready, nextDay, level } = useProgress();
  const [mode, setMode] = useState<Mode>("exam");
  if (!ready) return <LoadingSheet />;
  const week = nextDay?.week ?? 12;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <header className="shrink-0">
        <p className="text-xs tracking-[0.18em] text-persimmon">QUIZ</p>
        <h1 className="mt-1 font-serif text-3xl">小测</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          题型练习按文字、语法、读解出题。听力是先听小文章再答。每周小测跟着手帖那一周。换级别后，成绩分开留。
        </p>
        {level === "n4" ? (
          <Link href="/check" className="mt-2 inline-block text-sm text-primary">
            十二周学完后的三套检查
          </Link>
        ) : null}
      </header>
      <div className="grid shrink-0 grid-cols-3 gap-2">
        {(
          [
            ["exam", "题型"],
            ["week", "每周"],
            ["listening", "听力"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            className={cn(
              "h-10 rounded-xl text-sm",
              mode === id ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-foreground/10",
            )}
            onClick={() => setMode(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "listening" ? (
        <ListeningRunner key={level} />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {mode === "exam" ? <ExamRunner key={level} /> : <QuizRunner key={level} week={week} showPicker />}
        </div>
      )}
    </div>
  );
}

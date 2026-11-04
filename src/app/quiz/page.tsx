"use client";

import { QuizRunner } from "@/components/quiz-runner";
import { LoadingSheet } from "@/components/loading-sheet";
import { useProgress } from "@/lib/progress";

export default function QuizPage() {
  const { ready, nextDay, level } = useProgress();
  if (!ready) return <LoadingSheet label="正在准备小测…" />;
  const week = nextDay?.week ?? 12;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs tracking-[0.18em] text-persimmon">QUIZ</p>
        <h1 className="mt-1 font-serif text-3xl">每周小测</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          每套四到五题，做完会留下你最好的一次。默认打开你正在学的那一周。换级别后，成绩分开留。
        </p>
      </header>
      <QuizRunner key={level} week={week} showPicker />
    </div>
  );
}

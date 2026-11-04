"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { examSets } from "@/lib/exams";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { WithReading } from "@/components/with-reading";

const EXAM_KEY = "exam";

export function ExamRunner() {
  const { state, saveQuiz, level } = useProgress();
  const questions = examSets[level];
  const [step, setStep] = useState<"intro" | "ask" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const question = questions[index];
  const revealed = picked !== null;
  const best = state.quizBest[EXAM_KEY];

  function restart() {
    setStep("intro");
    setIndex(0);
    setPicked(null);
    setCorrectCount(0);
  }

  function choose(choice: number) {
    if (picked !== null || !question) return;
    setPicked(choice);
    if (choice === question.answer) setCorrectCount((count) => count + 1);
  }

  function next() {
    if (!question || picked === null) return;
    const isLast = index === questions.length - 1;
    if (isLast) {
      saveQuiz(EXAM_KEY, correctCount, questions.length);
      setStep("done");
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  }

  return (
    <div className="space-y-4">
      {step === "intro" ? (
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">
            {level === "n4" ? "N4" : "N3"} · {questions.length} 题
          </p>
          <h2 className="mt-1 font-serif text-2xl">文字、语法、读解</h2>
          <p className="mt-2 text-sm leading-6">
            按 JLPT 的出题方式写的。句子是这本手帖里的新句子。选完就看这道题为什么对、其他选项差在哪里。
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            官方过去问不整卷公开。例题在
            <a className="mx-1 underline underline-offset-4" href="https://www.jlpt.jp/" target="_blank" rel="noreferrer">
              JLPT 官网
            </a>
            的「問題例」。
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {best ? `这套目前最好的成绩是 ${best.correct}/${best.total}。` : "这套还没有成绩。"}
          </p>
          <Button className="mt-4 h-10 px-4" onClick={() => setStep("ask")}>
            开始
          </Button>
        </div>
      ) : null}

      {step === "ask" && question ? (
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-xs tracking-wide text-muted-foreground">
            {index + 1} / {questions.length} · {question.section}
          </p>
          <h2 className="mt-2 text-lg leading-7">
            <WithReading text={question.prompt} />
          </h2>
          <div className="mt-4 grid gap-2">
            {question.choices.map((choice, choiceIndex) => {
              const isAnswer = choiceIndex === question.answer;
              const isPicked = choiceIndex === picked;
              return (
                <button
                  key={choice}
                  type="button"
                  disabled={revealed}
                  onClick={() => choose(choiceIndex)}
                  className={cn(
                    "rounded-xl border border-border px-3 py-3 text-left text-sm leading-6 transition-colors hover:bg-muted disabled:cursor-default",
                    revealed && isAnswer && "border-moss bg-moss/10",
                    revealed && isPicked && !isAnswer && "border-destructive bg-destructive/10",
                  )}
                >
                  <WithReading text={choice} />
                </button>
              );
            })}
          </div>
          {revealed ? (
            <div className="mt-4 space-y-3">
              <p className="text-xs tracking-wide text-persimmon">答案解释</p>
              <p className="text-sm leading-6">
                <WithReading text={question.explain} />
              </p>
              <Button type="button" onClick={next}>
                {index === questions.length - 1 ? "看结果" : "下一题"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {step === "done" ? (
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">{level === "n4" ? "N4" : "N3"} 题型练习</p>
          <h2 className="mt-1 font-serif text-3xl">
            {correctCount} / {questions.length}
          </h2>
          <p className="mt-2 text-sm leading-6">
            {correctCount === questions.length
              ? "这套全对。把读解里的句子再出声读一遍。"
              : "错题看解释里的接续，回到对应的那一周，用正确句型再造一句。"}
          </p>
          <Button className="mt-4" variant="outline" onClick={restart}>
            再做一次
          </Button>
        </div>
      ) : null}
    </div>
  );
}

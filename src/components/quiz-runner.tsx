"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { curriculumOf } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { WithReading } from "@/components/with-reading";

export function QuizRunner({
  week,
  showPicker = false,
}: {
  week: number;
  showPicker?: boolean;
}) {
  const { state, saveQuiz, level } = useProgress();
  const { getWeek, weeks } = curriculumOf(level);
  const [currentWeek, setCurrentWeek] = useState(week);
  const plan = getWeek(currentWeek) ?? getWeek(week);
  const [step, setStep] = useState<"intro" | "ask" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  if (!plan) return null;

  const best = state.quizBest[String(plan.number)];
  const question = plan.quiz[index];
  const revealed = picked !== null;

  function restart(nextWeek = plan!.number) {
    setCurrentWeek(nextWeek);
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
    const isLast = index === plan!.quiz.length - 1;
    if (isLast) {
      const finalCorrect = correctCount;
      saveQuiz(plan!.number, finalCorrect, plan!.quiz.length);
      setStep("done");
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  }

  return (
    <div className="space-y-4">
      {showPicker ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {weeks.map((item) => (
            <Button
              key={item.number}
              type="button"
              size="sm"
              variant={item.number === plan.number ? "default" : "outline"}
              onClick={() => restart(item.number)}
            >
              第{item.number}周
            </Button>
          ))}
        </div>
      ) : null}

      {step === "intro" ? (
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">第{plan.number}周 · {plan.quiz.length} 题</p>
          <h2 className="mt-1 font-serif text-2xl">{plan.title}</h2>
          <p className="mt-2 text-sm leading-6">
            选完就看讲解。错了不要只记选项，回到语法页用正确句型再造一句。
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
            {index + 1} / {plan.quiz.length}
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
                {index === plan.quiz.length - 1 ? "看结果" : "下一题"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {step === "done" ? (
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">第{plan.number}周</p>
          <h2 className="mt-1 font-serif text-3xl">
            {correctCount} / {plan.quiz.length}
          </h2>
          <p className="mt-2 text-sm leading-6">
            {correctCount === plan.quiz.length
              ? "这套全对。把例句再出声读一遍，然后进入下一周。"
              : "错题回到本周语法，用正确的接续各造一句，再重做这一套。"}
          </p>
          <Button className="mt-4" variant="outline" onClick={() => restart(plan.number)}>
            再做一次
          </Button>
        </div>
      ) : null}
    </div>
  );
}

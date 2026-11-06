"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { WithReading } from "@/components/with-reading";
import {
  n4CheckSections,
  n4Checks,
  scoreN4Check,
  type CheckPaper,
  type CheckQuestion,
  type CheckScore,
} from "@/lib/n4-check";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

type Phase = "pick" | "section" | "bridge" | "result";

function clock(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function speak(text: string, onEnd: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    onEnd();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = 0.9;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.speak(utterance);
}

export function N4CheckRunner() {
  const { state, saveQuiz } = useProgress();
  const [phase, setPhase] = useState<Phase>("pick");
  const [paper, setPaper] = useState<CheckPaper | null>(null);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [left, setLeft] = useState(n4CheckSections[0].seconds);
  const [speaking, setSpeaking] = useState(false);
  const [score, setScore] = useState<CheckScore | null>(null);
  const closedRef = useRef(false);
  const latest = useRef({ paper, picks, sectionIndex, saveQuiz });

  const section = n4CheckSections[sectionIndex];
  const items = paper?.questions.filter((question) => question.section === section.id) ?? [];
  const question = items[cursor];

  useEffect(() => {
    latest.current = { paper, picks, sectionIndex, saveQuiz };
  }, [paper, picks, sectionIndex, saveQuiz]);

  function finishSection() {
    const current = latest.current;
    if (closedRef.current || !current.paper) return;
    closedRef.current = true;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    if (current.sectionIndex >= n4CheckSections.length - 1) {
      const nextScore = scoreN4Check(current.paper, current.picks);
      current.saveQuiz(`n4-check-${current.paper.id}`, nextScore.total, 180);
      setScore(nextScore);
      setPhase("result");
      return;
    }
    setPhase("bridge");
  }

  useEffect(() => {
    if (phase !== "section") return;
    closedRef.current = false;
    const seconds = n4CheckSections[sectionIndex].seconds;
    const deadline = Date.now() + seconds * 1000;
    const timer = window.setInterval(() => {
      const remain = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(remain);
      if (remain === 0) {
        window.clearInterval(timer);
        finishSection();
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [phase, sectionIndex]);

  useEffect(() => {
    return () => window.speechSynthesis?.cancel();
  }, []);

  function begin(next: CheckPaper) {
    window.speechSynthesis?.cancel();
    setPaper(next);
    setPicks({});
    setScore(null);
    setSectionIndex(0);
    setCursor(0);
    setSpeaking(false);
    setLeft(n4CheckSections[0].seconds);
    closedRef.current = false;
    setPhase("section");
  }

  function continueSection() {
    const next = sectionIndex + 1;
    setSectionIndex(next);
    setCursor(0);
    setSpeaking(false);
    setLeft(n4CheckSections[next].seconds);
    closedRef.current = false;
    setPhase("section");
  }

  function play(text: string) {
    if (speaking) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(text, () => setSpeaking(false));
  }

  if (phase === "pick" || !paper) {
    return (
      <div className="space-y-4">
        <header>
          <p className="text-xs tracking-[0.18em] text-persimmon">学完之后</p>
          <h1 className="mt-1 font-serif text-3xl">检查学习成果</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {n4Checks.length} 套题合在一起，覆盖 N4 的考试范围：文字词汇、语法形式、句子组合、文章语法、短文、中文、信息检索，以及听解的课题理解、要点、发话和即时应答。每套仍按 N4 时间：文字・語彙 25 分钟，文法・読解 55 分钟，聴解 35 分钟。做的时候不看对错，三部分都交卷后直接出分数。
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            分数按做对的比例换算成 180 分，不是官方的标准分。近年合格线是总分 90，语言知识加读解 38，听解 19。时间到了会自动交这一部分。提前做完可以自己交卷。
          </p>
        </header>
        {n4Checks.map((item) => {
          const best = state.quizBest[`n4-check-${item.id}`];
          return (
            <div key={item.id} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <h2 className="font-serif text-2xl">{item.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{item.questions.length} 题 · 三部分</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {best ? `这套最好的换算分是 ${best.correct}/180。` : "这套还没有成绩。"}
              </p>
              <Button className="mt-4 h-11" onClick={() => begin(item)}>
                开始这一套
              </Button>
            </div>
          );
        })}
      </div>
    );
  }

  if (phase === "bridge") {
    const next = n4CheckSections[sectionIndex + 1];
    return (
      <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <p className="text-sm text-muted-foreground">{paper.title}</p>
        <h2 className="mt-1 font-serif text-2xl">{section.label}结束了</h2>
        <p className="mt-2 text-sm leading-6">
          下一部分是{next.label}，{Math.round(next.seconds / 60)} 分钟。点开始以后才计时。
        </p>
        <Button className="mt-4 h-11" onClick={continueSection}>
          开始下一部分
        </Button>
      </div>
    );
  }

  if (phase === "result" && score) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">{paper.title}</p>
          <h2 className="mt-1 font-serif text-4xl">{score.total} / 180</h2>
          <p className="mt-2 text-lg">{score.passed ? "按近年的线，这套算通过。" : "按近年的线，这套还没通过。"}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{score.reason}</p>
          <div className="mt-4 space-y-1 text-sm leading-6">
            <p>
              语言知识・读解 {score.knowledge}/120（做对 {score.knowledgeCorrect}/{score.knowledgeTotal}）
            </p>
            <p>
              听解 {score.listening}/60（做对 {score.listeningCorrect}/{score.listeningTotal}）
            </p>
          </div>
          <Button className="mt-4" variant="outline" onClick={() => setPhase("pick")}>
            回全部题目
          </Button>
        </div>
        {paper.questions.map((item, index) => (
          <ResultCard key={item.id} index={index} item={item} picked={picks[item.id]} />
        ))}
      </div>
    );
  }

  if (!question) return null;
  const unanswered = items.filter((item) => picks[item.id] === undefined).length;

  return (
    <div className="space-y-4 pb-28">
      <div className="sticky top-0 z-10 -mx-4 border-b border-border/80 bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm">
            {paper.title} · {section.label}
          </p>
          <p className={cn("font-serif text-2xl", left < 60 && "text-destructive")}>{clock(left)}</p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          这一部分 {cursor + 1} / {items.length}
          {unanswered > 0 ? ` · 还有 ${unanswered} 题没选` : " · 都选了"}
        </p>
      </div>
      <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <p className="text-xs tracking-wide text-muted-foreground">{question.kind}</p>
        {question.passage ? <p className="mt-3 text-sm leading-7">{question.passage}</p> : null}
        {question.audio ? (
          <Button type="button" className="mt-3 h-11 w-full" onClick={() => play(question.audio ?? "")}>
            {speaking ? "停止" : "播放这一段"}
          </Button>
        ) : null}
        <h2 className="mt-3 text-lg leading-7">
          <WithReading text={question.prompt} />
        </h2>
        <div className="mt-4 grid gap-2">
          {question.choices.map((choice, choiceIndex) => {
            const selected = picks[question.id] === choiceIndex;
            return (
              <button
                key={choice}
                type="button"
                onClick={() => setPicks((current) => ({ ...current, [question.id]: choiceIndex }))}
                className={cn(
                  "rounded-xl border px-3 py-3 text-left text-sm leading-6",
                  selected ? "border-primary bg-primary/10" : "border-border hover:bg-muted",
                )}
              >
                {choice}
              </button>
            );
          })}
        </div>
      </div>
      <div className="sticky bottom-0 z-10 -mx-4 border-t border-border/80 bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="h-11" disabled={cursor === 0} onClick={() => setCursor((value) => value - 1)}>
            上一题
          </Button>
          {cursor < items.length - 1 ? (
            <Button type="button" className="h-11 flex-1" onClick={() => setCursor((value) => value + 1)}>
              下一题
            </Button>
          ) : (
            <Button type="button" className="h-11 flex-1" onClick={finishSection}>
              交卷
            </Button>
          )}
        </div>
        {cursor < items.length - 1 ? (
          <button type="button" className="mt-2 w-full text-sm text-muted-foreground" onClick={finishSection}>
            这一部分提前交卷
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ResultCard({ item, index, picked }: { item: CheckQuestion; index: number; picked: number | undefined }) {
  const correct = picked === item.answer;
  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <p className="text-xs text-muted-foreground">
        {index + 1}. {n4CheckSections.find((section) => section.id === item.section)?.label} · {item.kind}
      </p>
      {item.passage || item.audio ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.passage ?? item.audio}</p> : null}
      <p className="mt-2 text-sm leading-6">
        <WithReading text={item.prompt} />
      </p>
      <p className={cn("mt-2 text-sm", correct ? "text-moss" : "text-destructive")}>{correct ? "做对了" : "这题没对"}</p>
      <p className="mt-1 text-sm leading-6">你的选择：{picked === undefined ? "没选" : item.choices[picked]}</p>
      <p className="text-sm leading-6">答案：{item.choices[item.answer]}</p>
      <p className="mt-2 text-sm leading-6">
        <WithReading text={item.explain} />
      </p>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { WithReading } from "@/components/with-reading";
import { listeningSets, spokenJapanese, type ListeningPassage } from "@/lib/listening";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

const LISTENING_KEY = "listening";

type FlatItem = {
  passage: ListeningPassage;
  passageIndex: number;
  questionIndex: number;
};

function Furigana({ text }: { text: string }) {
  const nodes = [];
  const pattern = /([\u4e00-\u9fff々]+)\{([^}]+)\}/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) {
      nodes.push(<span key={key}>{text.slice(last, match.index)}</span>);
      key += 1;
    }
    nodes.push(
      <ruby key={key}>
        {match[1]}
        <rt className="text-[0.55em] font-sans tracking-normal text-muted-foreground">{match[2]}</rt>
      </ruby>,
    );
    key += 1;
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    nodes.push(<span key={key}>{text.slice(last)}</span>);
  }
  return <>{nodes}</>;
}

function speakPassage(text: string, onEnd: () => void) {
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

export function ListeningRunner() {
  const { state, saveQuiz, level } = useProgress();
  const passages = listeningSets[level];
  const items: FlatItem[] = passages.flatMap((passage, passageIndex) =>
    passage.questions.map((question, questionIndex) => ({ passage, passageIndex, questionIndex })),
  );
  const [step, setStep] = useState<"intro" | "ask" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [showText, setShowText] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const item = items[index];
  const question = item?.passage.questions[item.questionIndex];
  const revealed = picked !== null;
  const best = state.quizBest[LISTENING_KEY];
  const passageId = item?.passage.id;

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    };
  }, [passageId]);

  function restart() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setStep("intro");
    setIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setShowText(false);
  }

  function play() {
    if (!item) return;
    if (speaking) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakPassage(spokenJapanese(item.passage.jp), () => setSpeaking(false));
  }

  function choose(choice: number) {
    if (picked !== null || !question) return;
    setPicked(choice);
    if (choice === question.answer) setCorrectCount((count) => count + 1);
  }

  function finish() {
    saveQuiz(LISTENING_KEY, correctCount, items.length);
    setStep("done");
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function goTo(nextIndex: number) {
    const nextItem = items[nextIndex];
    if (!nextItem || nextItem.passage.id !== item?.passage.id) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
      setShowText(false);
    }
    setIndex(nextIndex);
    setPicked(null);
    scroller.current?.scrollTo({ top: 0 });
  }

  function next() {
    if (!question || picked === null) return;
    if (index === items.length - 1) {
      finish();
      return;
    }
    goTo(index + 1);
  }

  function nextPassage() {
    if (!item) return;
    const nextIndex = items.findIndex((entry, entryIndex) => entryIndex > index && entry.passage.id !== item.passage.id);
    if (nextIndex === -1) {
      finish();
      return;
    }
    goTo(nextIndex);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={scroller} className="min-h-0 flex-1 space-y-4 overflow-y-auto">
      {step === "intro" ? (
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">
            {level === "n4" ? "N4" : "N3"} · {passages.length} 篇 · {items.length} 题
          </p>
          <h2 className="mt-1 font-serif text-2xl">小文章听力</h2>
          <p className="mt-2 text-sm leading-6">
            每篇先听，再答题。有的篇更长。听的时候原文是收着的。可以反复听。想换一篇，点底部的「下一篇」。
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            朗读用的是这台浏览器的日语语音。没有声音时，先在系统里下载日语语音，或点「看原文」。
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            {best ? `这套目前最好的成绩是 ${best.correct}/${best.total}。` : "这套还没有成绩。"}
          </p>
          <Button className="mt-4 h-10 px-4" onClick={() => setStep("ask")}>
            开始
          </Button>
        </div>
      ) : null}

      {step === "ask" && item && question ? (
        <>
          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <p className="text-xs tracking-wide text-muted-foreground">
              第{item.passageIndex + 1}篇 / {passages.length} · {item.passage.title}
            </p>
            <div className="mt-3 flex gap-2">
              <Button type="button" className="h-11 flex-1" onClick={play}>
                {speaking ? "停止" : "播放短文"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 px-4"
                onClick={() => setShowText((value) => !value)}
              >
                {showText ? "收起原文" : "看原文"}
              </Button>
            </div>
            {showText ? (
              <div className="mt-4">
                <p className="font-serif text-lg leading-[2.35]">
                  <Furigana text={item.passage.jp} />
                </p>
                <p className="mt-1 text-xs leading-5 tracking-wide text-muted-foreground">{item.passage.reading}</p>
                <p className="mt-2 text-sm leading-6">{item.passage.zh}</p>
              </div>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">原文先藏着。听完再答下面的题。</p>
            )}
          </div>
          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <p className="text-xs tracking-wide text-muted-foreground">
              这篇第{item.questionIndex + 1}题 · 全套 {index + 1} / {items.length}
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
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      {step === "done" ? (
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">{level === "n4" ? "N4" : "N3"} 小文章听力</p>
          <h2 className="mt-1 font-serif text-3xl">
            {correctCount} / {items.length}
          </h2>
          <p className="mt-2 text-sm leading-6">
            {correctCount === items.length
              ? "这套全听对了。把三篇短文再各听一遍，对照原文。"
              : "错题打开原文，把解释里的那一句再听一遍。"}
          </p>
          <Button className="mt-4" variant="outline" onClick={restart}>
            再听一次
          </Button>
        </div>
      ) : null}
      </div>
      {step === "ask" && item ? (
        <div className="flex shrink-0 gap-2 border-t border-border/80 bg-background pt-3">
          {revealed && items[index + 1]?.passage.id === item.passage.id ? (
            <Button type="button" variant="outline" className="h-11 flex-1" onClick={next}>
              下一题
            </Button>
          ) : null}
          <Button type="button" className="h-11 flex-1" onClick={nextPassage}>
            {items.some((entry, entryIndex) => entryIndex > index && entry.passage.id !== item.passage.id)
              ? "下一篇"
              : "看结果"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

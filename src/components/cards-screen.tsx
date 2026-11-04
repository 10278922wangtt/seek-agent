"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LoadingSheet } from "@/components/loading-sheet";
import { SpeakButton } from "@/components/speak-button";
import { curriculumOf, type StudyCard } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

type Kind = "all" | "vocab" | "kanji";
type Queue = "learning" | "again" | "known" | "all";

function inQueue(mark: "known" | "again" | undefined, queue: Queue) {
  if (queue === "known") return mark === "known";
  if (queue === "again") return mark === "again";
  if (queue === "learning") return mark !== "known";
  return true;
}

function shuffle(list: StudyCard[]) {
  const next = [...list];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}

export function CardsScreen() {
  const { ready, state, markCard, level } = useProgress();
  const { studyCards, weeks } = curriculumOf(level);
  const [week, setWeek] = useState(0);
  const [kind, setKind] = useState<Kind>("all");
  const [queue, setQueue] = useState<Queue>("learning");
  const [cursor, setCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [deck, setDeck] = useState<{ key: string; order: string[] }>({ key: "", order: [] });
  const startX = useRef(0);
  const dragged = useRef(false);

  const pool = studyCards.filter((card) => {
    if (week !== 0 && card.week !== week) return false;
    if (kind !== "all" && card.kind !== kind) return false;
    return true;
  });

  const deckKey = `${pool.map((card) => card.id).join(".")}|${queue}`;
  if (ready && deck.key !== deckKey) {
    const order = shuffle(pool.filter((card) => inQueue(state.cardMarks[card.id], queue))).map(
      (card) => card.id,
    );
    setDeck({ key: deckKey, order });
    setCursor(0);
    setFlipped(false);
  }

  const order = deck.key === deckKey ? deck.order : [];

  function turn(delta: number) {
    setFlipped(false);
    setCursor((value) => {
      const current = Math.min(value, Math.max(order.length - 1, 0));
      return Math.min(Math.max(order.length - 1, 0), Math.max(0, current + delta));
    });
  }

  function grade(current: StudyCard, mark: "known" | "again") {
    markCard(current.id, mark);
    setFlipped(false);
    const leaves =
      (queue === "learning" && mark === "known") ||
      (queue === "again" && mark === "known") ||
      (queue === "known" && mark === "again");
    if (leaves) {
      setDeck((previous) => ({
        ...previous,
        order: previous.order.filter((id) => id !== current.id),
      }));
      return;
    }
    setCursor((value) => (value + 1 >= order.length ? 0 : value + 1));
  }

  if (!ready) return <LoadingSheet label="正在洗卡片…" />;

  const index = order.length === 0 ? 0 : Math.min(cursor, order.length - 1);
  const card = studyCards.find((item) => item.id === order[index]);
  const knownInView = order.length;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs tracking-[0.18em] text-persimmon">CARDS</p>
        <h1 className="mt-1 font-serif text-3xl">词汇和汉字</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          点卡片翻面。上一张、下一张只换词，不改「知道」或「再看」。这组还剩 {knownInView} 张。
        </p>
        <Link href="/bits" className="mt-2 inline-block text-sm text-primary">
          读音碎片
        </Link>
      </header>

      <div className="flex gap-2 overflow-x-auto">
        <FilterButton active={week === 0} onClick={() => setWeek(0)}>
          全部
        </FilterButton>
        {weeks.map((item) => (
          <FilterButton key={item.number} active={week === item.number} onClick={() => setWeek(item.number)}>
            第{item.number}周
          </FilterButton>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <FilterButton active={kind === "all"} onClick={() => setKind("all")}>
          词和字
        </FilterButton>
        <FilterButton active={kind === "vocab"} onClick={() => setKind("vocab")}>
          词汇
        </FilterButton>
        <FilterButton active={kind === "kanji"} onClick={() => setKind("kanji")}>
          汉字
        </FilterButton>
        <FilterButton active={queue === "learning"} onClick={() => setQueue("learning")}>
          还没记住
        </FilterButton>
        <FilterButton active={queue === "again"} onClick={() => setQueue("again")}>
          再看
        </FilterButton>
        <FilterButton active={queue === "known"} onClick={() => setQueue("known")}>
          知道
        </FilterButton>
      </div>

      {card ? (
        <div className="mx-auto max-w-md">
          <button
            type="button"
            className="block w-full touch-pan-y [perspective:1200px]"
            onPointerDown={(event) => {
              startX.current = event.clientX;
            }}
            onPointerUp={(event) => {
              const dx = event.clientX - startX.current;
              if (dx <= -36) {
                dragged.current = true;
                turn(1);
              } else if (dx >= 36) {
                dragged.current = true;
                turn(-1);
              }
            }}
            onClick={() => {
              if (dragged.current) {
                dragged.current = false;
                return;
              }
              setFlipped((value) => !value);
            }}
          >
            <span className="sr-only">{flipped ? "看正面" : "翻到背面"}</span>
            <span
              className={cn(
                "relative grid h-72 w-full transition-transform duration-500 [transform-style:preserve-3d]",
                flipped && "[transform:rotateY(180deg)]",
              )}
            >
              <span className="absolute inset-0 grid place-items-center rounded-3xl bg-card px-6 ring-1 ring-foreground/10 [backface-visibility:hidden]">
                <span className="font-serif text-6xl">{card.front}</span>
                <span className="absolute bottom-4 text-xs text-muted-foreground">
                  第{card.week}周 · {card.kind === "kanji" ? "汉字" : "词汇"} · 点击翻转
                </span>
              </span>
              <span className="absolute inset-0 flex flex-col justify-between rounded-3xl bg-primary px-6 py-5 text-primary-foreground [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span>
                  <span className="block font-serif text-4xl">{card.front}</span>
                  <span className="mt-2 block text-sm text-primary-foreground/80">{card.reading}</span>
                  <span className="mt-4 block space-y-1 text-sm leading-6">
                    {card.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </span>
              </span>
            </span>
          </button>
          <div className="mt-4 grid grid-cols-3 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={index === 0}
              onClick={() => turn(-1)}
            >
              上一张
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {index + 1} / {order.length}
            </p>
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={index >= order.length - 1}
              onClick={() => turn(1)}
            >
              下一张
            </Button>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <SpeakButton text={card.speak} />
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="h-11 px-4" onClick={() => grade(card, "again")}>
                再看
              </Button>
              <Button type="button" className="h-11 px-4" onClick={() => grade(card, "known")}>
                知道
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
          <p className="font-serif text-2xl">这组已经空了</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            换一周，或把队列改成「全部」，已经记住的卡片还在。
          </p>
        </div>
      )}
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button type="button" size="sm" variant={active ? "default" : "outline"} onClick={onClick}>
      {children}
    </Button>
  );
}

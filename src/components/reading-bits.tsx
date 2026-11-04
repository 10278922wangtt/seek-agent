"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { readingBits } from "@/lib/reading-bits";

export function ReadingBits() {
  const [index, setIndex] = useState(0);
  const startX = useRef(0);
  const dragged = useRef(false);
  const card = readingBits[index];
  const total = readingBits.length;

  function go(next: number) {
    setIndex(Math.min(total - 1, Math.max(0, next)));
  }

  return (
    <div className="space-y-4">
      <header>
        <p className="text-xs tracking-[0.18em] text-persimmon">BITS</p>
        <h1 className="mt-1 font-serif text-3xl">读音碎片</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          四十张小图，一张只记一件事。左右滑动，或点两边切换。
        </p>
      </header>
      <button
        type="button"
        className="block w-full"
        aria-label={`${card.title}，${card.caption}`}
        onPointerDown={(event) => {
          startX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          const dx = event.clientX - startX.current;
          if (dx <= -36) {
            dragged.current = true;
            go(index + 1);
          } else if (dx >= 36) {
            dragged.current = true;
            go(index - 1);
          }
        }}
        onClick={(event) => {
          if (dragged.current) {
            dragged.current = false;
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          const x = event.clientX - rect.left;
          if (x < rect.width * 0.28) go(index - 1);
          else if (x > rect.width * 0.72) go(index + 1);
        }}
      >
        {/* Pre-rendered study cards. The file is already the right size. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/reading-cards/${card.file}`}
          alt=""
          width={480}
          height={640}
          className="block h-auto w-full max-w-full rounded-2xl ring-1 ring-foreground/10"
          draggable={false}
        />
      </button>
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="outline" className="h-11 px-4" onClick={() => go(index - 1)}>
          上一张
        </Button>
        <p className="text-sm text-muted-foreground">
          {index + 1} / {total}
        </p>
        <Button type="button" className="h-11 px-4" onClick={() => go(index + 1)}>
          下一张
        </Button>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { JpBlock } from "@/components/jp-block";
import { curriculumOf } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";

export function GrammarScreen() {
  const { level } = useProgress();
  const { weeks } = curriculumOf(level);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const groups = useMemo(() => {
    return weeks
      .map((week) => ({
        week,
        grammar: week.grammar.filter((grammar) => {
          if (!needle) return true;
          const blob = [
            grammar.pattern,
            grammar.name,
            grammar.meaning,
            grammar.formation,
            grammar.caution,
            ...grammar.examples.flatMap((example) => [example.jp, example.reading, example.zh]),
          ]
            .join("\n")
            .toLowerCase();
          return blob.includes(needle);
        }),
      }))
      .filter((group) => group.grammar.length > 0);
  }, [needle, weeks]);

  const openIds = needle ? groups.flatMap((group) => group.grammar.map((grammar) => grammar.id)) : [];

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs tracking-[0.18em] text-persimmon">GRAMMAR</p>
        <h1 className="mt-1 font-serif text-3xl">语法索引</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          按句型、中文意思或例句搜索。每个语法都回到它所属的那一周，方便连着词汇一起复习。
        </p>
      </header>
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="搜索，例如 てしまう、看起来、被动"
        aria-label="搜索语法"
      />
      {groups.length === 0 ? (
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
          <p className="font-serif text-2xl">没有对上的语法</p>
          <p className="mt-2 text-sm text-muted-foreground">换一个词，比如「打算」「尊敬」「すぎる」。</p>
        </div>
      ) : (
        <Accordion key={needle || "all"} multiple defaultValue={openIds}>
          {groups.map((group) => (
            <div key={group.week.number} className="mb-4">
              <div className="mb-1 flex items-baseline justify-between">
                <h2 className="font-serif text-lg">第{group.week.number}周 · {group.week.title}</h2>
                <Link href={`/plan/${group.week.number}`} className="text-xs text-primary">
                  打开这一周
                </Link>
              </div>
              {group.grammar.map((grammar) => (
                <AccordionItem key={grammar.id} value={grammar.id}>
                  <AccordionTrigger>
                    <span>
                      <span className="font-serif text-base">{grammar.pattern}</span>
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                        {grammar.name}
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pr-1">
                      <p className="leading-6">{grammar.meaning}</p>
                      <p className="rounded-xl bg-muted/70 px-3 py-3 leading-6">{grammar.formation}</p>
                      <p className="leading-6 text-persimmon">{grammar.caution}</p>
                      {grammar.examples.map((example) => (
                        <JpBlock key={example.jp} {...example} />
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </div>
          ))}
        </Accordion>
      )}
    </div>
  );
}

"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JpBlock } from "@/components/jp-block";
import { QuizRunner } from "@/components/quiz-runner";
import { curriculumOf } from "@/lib/curriculum";
import { formatMonthDay, suggestedDate } from "@/lib/dates";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export function WeekScreen({ week }: { week: number }) {
  const { state, toggleDay, level } = useProgress();
  const { getWeek, weeks } = curriculumOf(level);
  const plan = getWeek(week);

  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!id) return;
    const node = document.getElementById(id);
    node?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [week]);

  if (!plan) return null;

  const done = plan.days.filter((day) => state.completedDays.includes(day.id)).length;
  const previous = weeks.find((item) => item.number === week - 1);
  const next = weeks.find((item) => item.number === week + 1);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs tracking-[0.18em] text-persimmon">WEEK {plan.number}</p>
        <h1 className="mt-1 font-serif text-3xl leading-tight">{plan.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{plan.theme}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="secondary">
            {done}/6 天
          </Badge>
          <Badge variant="outline">{plan.grammar.length} 个语法</Badge>
          <Badge variant="outline">{plan.vocab.length} 个词</Badge>
          <Badge variant="outline">{plan.kanji.length} 个汉字</Badge>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-6">{plan.goal}</p>
      </header>

      <Tabs defaultValue="days">
        <div className="overflow-x-auto">
          <TabsList className="h-11! w-max">
            <TabsTrigger value="days">六天</TabsTrigger>
            <TabsTrigger value="grammar">语法</TabsTrigger>
            <TabsTrigger value="words">词和字</TabsTrigger>
            <TabsTrigger value="read">朗读</TabsTrigger>
            <TabsTrigger value="quiz">小测</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="days" className="mt-4 space-y-3">
          <p className="rounded-2xl bg-muted/80 px-4 py-3 text-sm leading-6">
            听力：{plan.listening}
          </p>
          {plan.days.map((day, index) => {
            const complete = state.completedDays.includes(day.id);
            const globalIndex = (plan.number - 1) * 6 + index;
            const date = state.startedOn ? suggestedDate(state.startedOn, globalIndex) : null;
            return (
              <article
                key={day.id}
                id={day.id}
                className={cn(
                  "scroll-mt-24 rounded-2xl bg-card p-4 ring-1 ring-foreground/10",
                  complete && "bg-moss/5",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {day.label}
                      {date ? ` · 建议 ${formatMonthDay(date)}` : ""} · {day.minutes} 分钟
                    </p>
                    <h2 className="mt-1 font-serif text-xl">{day.title}</h2>
                  </div>
                  <Button
                    type="button"
                    variant={complete ? "secondary" : "default"}
                    onClick={() => toggleDay(day.id)}
                  >
                    {complete ? <Check /> : null}
                    {complete ? "这一页做完了" : "标记做完"}
                  </Button>
                </div>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
                  {day.tasks.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ol>
              </article>
            );
          })}
        </TabsContent>

        <TabsContent value="grammar" className="mt-4 space-y-4">
          {plan.grammar.map((grammar) => (
            <article key={grammar.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
              <p className="font-serif text-xl text-primary">{grammar.pattern}</p>
              <h2 className="mt-1 text-base">{grammar.name}</h2>
              <p className="mt-3 text-sm leading-6">{grammar.meaning}</p>
              <p className="mt-3 rounded-xl bg-muted/80 px-3 py-3 text-sm leading-6">{grammar.formation}</p>
              <p className="mt-3 text-sm leading-6 text-persimmon">{grammar.caution}</p>
              <div className="mt-3 space-y-2">
                {grammar.examples.map((example) => (
                  <JpBlock key={example.jp} {...example} />
                ))}
              </div>
            </article>
          ))}
        </TabsContent>

        <TabsContent value="words" className="mt-4 space-y-5">
          <ul className="divide-y divide-border rounded-2xl bg-card px-4 ring-1 ring-foreground/10">
            {plan.vocab.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="font-serif text-lg">{item.word}</p>
                  <p className="text-xs text-muted-foreground">{item.reading}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">{item.meaning}</p>
                  <p className="text-xs text-muted-foreground">{item.pos}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-3">
            {plan.kanji.map((item) => (
              <article key={item.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <div className="flex items-start justify-between">
                  <p className="font-serif text-5xl">{item.char}</p>
                  <div className="text-right text-xs leading-5 text-muted-foreground">
                    <p>音 {item.on}</p>
                    <p>训 {item.kun}</p>
                  </div>
                </div>
                <p className="mt-2 text-sm">{item.meaning}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {item.compounds.map((compound) => (
                    <li key={compound.jp}>
                      {compound.jp}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {compound.reading} · {compound.zh}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="read" className="mt-4 space-y-4">
          <article className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <p className="text-xs text-muted-foreground">{plan.dialogue.scene}</p>
            <h2 className="mt-1 font-serif text-2xl">{plan.dialogue.title}</h2>
            <div className="mt-4 space-y-3">
              {plan.dialogue.lines.map((line) => (
                <div key={line.jp}>
                  <p className="mb-1 text-xs tracking-wide text-primary">{line.speaker}</p>
                  <JpBlock jp={line.jp} reading={line.reading} zh={line.zh} />
                </div>
              ))}
            </div>
          </article>
          <article className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <h2 className="font-serif text-2xl">{plan.reading.title}</h2>
            <div className="mt-3">
              <JpBlock jp={plan.reading.jp} reading={plan.reading.reading} zh={plan.reading.zh} />
            </div>
          </article>
        </TabsContent>

        <TabsContent value="quiz" className="mt-4">
          <QuizRunner key={level} week={plan.number} />
        </TabsContent>
      </Tabs>

      <div className="flex justify-between gap-3 text-sm">
        {previous ? (
          <Link href={`/plan/${previous.number}`} className="text-primary">
            上一周 · {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/plan/${next.number}`} className="text-primary">
            下一周 · {next.title}
          </Link>
        ) : (
          <Link href="/quiz" className="text-primary">
            去做总复习小测
          </Link>
        )}
      </div>
    </div>
  );
}

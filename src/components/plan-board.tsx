"use client";

import Link from "next/link";
import { curriculumOf } from "@/lib/curriculum";
import { suggestedDate, formatMonthDay } from "@/lib/dates";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export function PlanBoard() {
  const { state, level } = useProgress();
  const { weeks } = curriculumOf(level);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs tracking-[0.18em] text-persimmon">PLAN</p>
        <h1 className="mt-1 font-serif text-3xl">十二周，一天一页</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          每周前五天学新内容，第六天合上笔记做小测。第七天休息。点进一周，可以看到语法、词汇、汉字、对话和当天要做的事。
        </p>
      </header>
      <ol className="space-y-3">
        {weeks.map((week) => {
          const done = week.days.filter((day) => state.completedDays.includes(day.id)).length;
          return (
            <li key={week.number}>
              <Link
                href={`/plan/${week.number}`}
                className="grid gap-2 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:bg-accent"
              >
                <div>
                  <p className="font-serif text-xl text-primary">第{week.number}周</p>
                  <p className="text-xs text-muted-foreground">{done}/6 天</p>
                </div>
                <div>
                  <p className="font-medium">{week.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{week.theme}</p>
                  <div className="mt-2 flex gap-1.5">
                    {week.days.map((day, index) => {
                      const date = state.startedOn
                        ? suggestedDate(state.startedOn, (week.number - 1) * 6 + index)
                        : null;
                      const complete = state.completedDays.includes(day.id);
                      return (
                        <span
                          key={day.id}
                          title={date ? `${day.label} · 建议 ${formatMonthDay(date)}` : day.label}
                          className={cn(
                            "size-2.5 rounded-full bg-border",
                            complete && "bg-moss",
                          )}
                        />
                      );
                    })}
                  </div>
                </div>
                <p className="text-sm text-primary">进入</p>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

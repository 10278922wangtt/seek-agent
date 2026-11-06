"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { LoadingSheet } from "@/components/loading-sheet";
import { curriculumOf, dayHref } from "@/lib/curriculum";
import { daysBetween, formatMonthDay } from "@/lib/dates";
import { levelMeta } from "@/lib/levels";
import { useProgress } from "@/lib/progress";

export function Dashboard() {
  const router = useRouter();
  const {
    ready,
    level,
    state,
    today,
    doneCount,
    totalDays,
    streak,
    nextDay,
    targetDay,
    targetCount,
    knownCards,
    quizAverage,
    startToday,
  } = useProgress();

  if (!ready) return <LoadingSheet />;

  const meta = levelMeta[level];
  const { weeks } = curriculumOf(level);

  const percent = Math.round((doneCount / totalDays) * 100);
  const examDays = state.examOn ? daysBetween(today, state.examOn) : null;
  const pace = paceText({
    started: Boolean(state.startedOn),
    doneCount,
    totalDays,
    targetCount,
    targetLabel: targetDay ? `第${targetDay.week}周 · ${targetDay.label}` : "",
  });

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-primary px-5 py-6 text-primary-foreground">
        <p className="text-xs tracking-[0.22em] text-primary-foreground/70">今日の一頁</p>
        <div className="mt-3 max-w-xl">
          {nextDay ? (
            <>
              <h1 className="font-serif text-3xl leading-tight">
                第{nextDay.week}周 · {nextDay.label}
              </h1>
              <p className="mt-2 text-base text-primary-foreground/85">{nextDay.title}</p>
              <p className="mt-1 text-sm text-primary-foreground/70">大约 {nextDay.minutes} 分钟</p>
            </>
          ) : (
            <>
              <h1 className="font-serif text-3xl leading-tight">十二周都走完了</h1>
              <p className="mt-2 text-base text-primary-foreground/85">{meta.doneNext}</p>
            </>
          )}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {nextDay ? (
            <Button
              className="h-10 bg-white px-4 text-primary hover:bg-white/90"
              onClick={() => {
                startToday();
                router.push(dayHref(nextDay.id));
              }}
            >
              打开这一页
              <ArrowRight />
            </Button>
          ) : level === "n4" ? (
            <Button className="h-10 bg-white px-4 text-primary hover:bg-white/90" render={<Link href="/check" />}>
              检查学习成果
            </Button>
          ) : (
            <Button className="h-10 bg-white px-4 text-primary hover:bg-white/90" render={<Link href="/quiz" />}>
              再做一套小测
            </Button>
          )}
          {!state.startedOn ? (
            <Button
              variant="outline"
              className="h-10 border-white/30 bg-transparent px-4 text-white hover:bg-white/10"
              onClick={startToday}
            >
              从今天开始计进度
            </Button>
          ) : null}
        </div>
        <span className="pointer-events-none absolute top-4 right-3 font-serif text-4xl text-white/15 [writing-mode:vertical-rl]">
          {meta.short}
        </span>
      </section>

      <div className="grid grid-cols-3 gap-2">
        <Card size="sm">
          <CardHeader>
            <CardTitle>已完成</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl leading-none">{doneCount}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">共 {totalDays} 天</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>连续</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl leading-none">{streak}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">天</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>{examDays === null ? "考试" : "距考试"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-2xl leading-none">
              {examDays === null ? "未定" : examDays > 0 ? examDays : examDays === 0 ? "今天" : "已过"}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {examDays !== null && examDays > 0 ? "天" : state.examOn ? formatMonthDay(state.examOn) : "可在设置里写"}
            </p>
          </CardContent>
        </Card>
      </div>
      <Progress value={percent} className="px-1">
        <ProgressLabel className="text-xs">总进度</ProgressLabel>
        <ProgressValue />
      </Progress>

      <Card>
        <CardContent className="flex flex-col gap-3">
          <div>
            <p className="text-sm text-muted-foreground">每周六天，第七天休息</p>
            <p className="mt-1 text-base">{pace}</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary">记住 {knownCards} 张卡片</Badge>
            <Badge variant="outline">
              小测 {quizAverage === null ? "还没做" : `平均 ${quizAverage}%`}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {level === "n4" ? (
        <Card>
          <CardHeader>
            <CardTitle>学完检查</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>
              {doneCount >= totalDays
                ? "十二周走完了。这几套题合在一起覆盖 N4 的考试范围，并按考试时间计时。"
                : `十二周还剩 ${totalDays - doneCount} 天。检查可以现在试，走完再做更合适。`}
            </p>
            <Button className="h-11" render={<Link href="/check" />}>
              去做学完检查
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-serif text-2xl">十二周路线</h2>
          <Link href="/plan" className="text-sm text-primary">
            看全部安排
          </Link>
        </div>
        <ol className="grid grid-cols-2 gap-3">
          {weeks.map((week) => {
            const finished = week.days.filter((day) => state.completedDays.includes(day.id)).length;
            return (
              <li key={week.number}>
                <Link
                  href={`/plan/${week.number}`}
                  className="block h-full rounded-2xl bg-card p-3 ring-1 ring-foreground/10 transition-colors hover:bg-accent"
                >
                  <p className="font-serif text-persimmon">第{week.number}周</p>
                  <p className="mt-1 text-sm leading-5">{week.title}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {finished}/6 天
                  </p>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-3">
        <Card>
          <CardHeader>
            <CardTitle>这本手帖交给谁</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            {meta.audience.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>分数怎么分配时间</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>{meta.score}</p>
            <p>{meta.vocabNote}</p>
            <p>
              真题在
              <a className="mx-1 underline underline-offset-4" href="https://www.jlpt.jp/" target="_blank" rel="noreferrer">
                JLPT 官方网站
              </a>
              的「問題例」里。做完把错句送回对应的周。
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function paceText({
  started,
  doneCount,
  totalDays,
  targetCount,
  targetLabel,
}: {
  started: boolean;
  doneCount: number;
  totalDays: number;
  targetCount: number;
  targetLabel: string;
}) {
  if (!started) return "定下开始日之后，手帖会按每周六天标出建议走到哪一页。";
  if (doneCount >= totalDays) return "计划页都完成了。去做学完检查，按 N4 的时间看分数。";
  if (doneCount === targetCount) return `今天的建议页已经完成。下一页是往后的进度。`;
  if (doneCount + 1 === targetCount) return `按每周六天，今天建议完成「${targetLabel}」。`;
  if (doneCount < targetCount) return `按每周六天，今天建议走到「${targetLabel}」。你已完成 ${doneCount} 天。`;
  return `你已经走到建议进度前面，完成了 ${doneCount} 天。`;
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { LoadingSheet } from "@/components/loading-sheet";
import { dayHref, weeks } from "@/lib/curriculum";
import { daysBetween, formatMonthDay } from "@/lib/dates";
import { useProgress } from "@/lib/progress";

export function Dashboard() {
  const router = useRouter();
  const {
    ready,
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
      <section className="relative overflow-hidden rounded-3xl bg-primary px-5 py-6 text-primary-foreground sm:px-8 sm:py-8">
        <p className="text-xs tracking-[0.22em] text-primary-foreground/70">今日の一頁</p>
        <div className="mt-3 max-w-xl">
          {nextDay ? (
            <>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl">
                第{nextDay.week}周 · {nextDay.label}
              </h1>
              <p className="mt-2 text-base text-primary-foreground/85">{nextDay.title}</p>
              <p className="mt-1 text-sm text-primary-foreground/70">大约 {nextDay.minutes} 分钟</p>
            </>
          ) : (
            <>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl">十二周都走完了</h1>
              <p className="mt-2 text-base text-primary-foreground/85">
                接下来做一套 N4 真题，把错题送回对应的那一周。
              </p>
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
          ) : (
            <Button
              className="h-10 bg-white px-4 text-primary hover:bg-white/90"
              render={<Link href="/quiz" />}
            >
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
        <span className="pointer-events-none absolute top-4 right-4 font-serif text-5xl text-white/15 [writing-mode:vertical-rl] sm:text-6xl">
          四級
        </span>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>已完成</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-3xl">
              {doneCount}
              <span className="text-base text-muted-foreground"> / {totalDays} 天</span>
            </p>
            <Progress value={percent} className="mt-3">
              <ProgressLabel className="sr-only">总进度</ProgressLabel>
              <ProgressValue />
            </Progress>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>连续学习</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-3xl">
              {streak}
              <span className="text-base text-muted-foreground"> 天</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">完成一天，或做完一套小测，就算今天学过。</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{examDays === null ? "考试日" : "距考试"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-3xl">
              {examDays === null ? "未定" : examDays > 0 ? `${examDays} 天` : examDays === 0 ? "就是今天" : "已过"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {state.examOn ? formatMonthDay(state.examOn) : "在设置里写上考试日期。"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-serif text-2xl">十二周路线</h2>
          <Link href="/plan" className="text-sm text-primary">
            看全部安排
          </Link>
        </div>
        <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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

      <section className="grid gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>这本手帖交给谁</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>你已经能读平假名和片假名，会ます形、て形、过去式，助词は、を、に、で、へ基本不混。</p>
            <p>每天只做一页，大约 45 到 60 分钟。语法看接续，句子出声读三遍，第六天做小测。</p>
            <p>词汇按周记。N4 总词量大约一千五，含 N5。这里收的是每课要会用的核心词，卡片用来反复认。</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>分数怎么分配时间</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>满分 180。近年合格线是 90 分。语言知识加读解满分 120，分段基准大约 38。听解满分 60，分段基准大约 19。当年准考证上的基准为准。</p>
            <p>所以这十二周把语法和读解放在前面，听和朗读每天都留一段，不攒到最后一周。</p>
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
  if (doneCount >= totalDays) return "计划页都完成了。用真题检查分段基准，而不是再加新语法。";
  if (doneCount === targetCount) return `今天的建议页已经完成。下一页是往后的进度。`;
  if (doneCount + 1 === targetCount) return `按每周六天，今天建议完成「${targetLabel}」。`;
  if (doneCount < targetCount) return `按每周六天，今天建议走到「${targetLabel}」。你已完成 ${doneCount} 天。`;
  return `你已经走到建议进度前面，完成了 ${doneCount} 天。`;
}

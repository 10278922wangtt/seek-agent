import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LoadingSheet } from "@/components/loading-sheet";
import { WeekScreen } from "@/components/week-screen";
import { getWeek, weeks } from "@/lib/curriculum";

export function generateStaticParams() {
  return weeks.map((week) => ({ week: String(week.number) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ week: string }>;
}): Promise<Metadata> {
  const { week } = await params;
  const plan = getWeek(Number(week));
  if (!plan) return { title: "四級手帖" };
  return { title: `第${plan.number}周 · ${plan.title} · 四級手帖` };
}

async function WeekContent({ params }: { params: Promise<{ week: string }> }) {
  const { week } = await params;
  const plan = getWeek(Number(week));
  if (!plan) notFound();
  return <WeekScreen week={plan.number} />;
}

export default function WeekPage({
  params,
}: {
  params: Promise<{ week: string }>;
}) {
  return (
    <Suspense fallback={<LoadingSheet label="正在打开这一周…" />}>
      <WeekContent params={params} />
    </Suspense>
  );
}

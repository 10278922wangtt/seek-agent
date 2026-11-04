import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LoadingSheet } from "@/components/loading-sheet";
import { WeekScreen } from "@/components/week-screen";

export function generateStaticParams() {
  return Array.from({ length: 12 }, (_, index) => ({ week: String(index + 1) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ week: string }>;
}): Promise<Metadata> {
  const { week } = await params;
  const number = Number(week);
  if (!Number.isInteger(number) || number < 1 || number > 12) return { title: "日语手帖" };
  return { title: `第${number}周 · 日语手帖` };
}

async function WeekContent({ params }: { params: Promise<{ week: string }> }) {
  const { week } = await params;
  const number = Number(week);
  if (!Number.isInteger(number) || number < 1 || number > 12) notFound();
  return <WeekScreen week={number} />;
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

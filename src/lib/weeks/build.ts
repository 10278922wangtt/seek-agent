import type { StudyDay } from "../types";

const labels = ["第一天", "第二天", "第三天", "第四天", "第五天", "第六天"] as const;

export function studyDays(
  week: number,
  rows: { title: string; minutes: number; tasks: string[] }[],
  idPrefix = "",
): StudyDay[] {
  return rows.map((row, index) => ({
    id: `${idPrefix}${week}-${index + 1}`,
    label: labels[index] ?? `第${index + 1}天`,
    title: row.title,
    minutes: row.minutes,
    tasks: row.tasks,
  }));
}

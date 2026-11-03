export function localISO(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseISO(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function daysBetween(from: string, to: string) {
  const start = parseISO(from).getTime();
  const end = parseISO(to).getTime();
  return Math.round((end - start) / 86_400_000);
}

export function addDays(iso: string, amount: number) {
  const date = parseISO(iso);
  date.setDate(date.getDate() + amount);
  return localISO(date);
}

export function formatMonthDay(iso: string) {
  const date = parseISO(iso);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

export function computeStreak(dates: string[], today: string) {
  if (!today) return 0;
  const done = new Set(dates);
  let cursor = today;
  if (!done.has(cursor)) {
    cursor = addDays(today, -1);
    if (!done.has(cursor)) return 0;
  }
  let count = 0;
  while (done.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/** Index of the study day suggested for `today`, using six study days and one rest day. */
export function suggestedIndex(startedOn: string, today: string, total: number) {
  const span = daysBetween(startedOn, today);
  if (span < 0) return 0;
  let index = -1;
  for (let offset = 0; offset <= span; offset += 1) {
    if (offset % 7 < 6) index += 1;
  }
  return Math.min(Math.max(index, 0), Math.max(total - 1, 0));
}

export function suggestedDate(startedOn: string, dayIndex: number) {
  const week = Math.floor(dayIndex / 6);
  const offset = dayIndex % 6;
  return addDays(startedOn, week * 7 + offset);
}

import type { WeekPlan } from "./types";
import { week01 } from "./weeks/week01";
import { week02 } from "./weeks/week02";
import { week03 } from "./weeks/week03";
import { week04 } from "./weeks/week04";
import { week05 } from "./weeks/week05";
import { week06 } from "./weeks/week06";
import { week07 } from "./weeks/week07";
import { week08 } from "./weeks/week08";
import { week09 } from "./weeks/week09";
import { week10 } from "./weeks/week10";
import { week11 } from "./weeks/week11";
import { week12 } from "./weeks/week12";

export const weeks: WeekPlan[] = [
  week01,
  week02,
  week03,
  week04,
  week05,
  week06,
  week07,
  week08,
  week09,
  week10,
  week11,
  week12,
];

export const allDays = weeks.flatMap((week) =>
  week.days.map((day, index) => ({
    ...day,
    week: week.number,
    weekTitle: week.title,
    index,
  })),
);

export const TOTAL_DAYS = allDays.length;

export type StudyCard = {
  id: string;
  week: number;
  kind: "vocab" | "kanji";
  front: string;
  reading: string;
  lines: string[];
  speak: string;
};

export const studyCards: StudyCard[] = weeks.flatMap((week) => [
  ...week.vocab.map((item) => ({
    id: item.id,
    week: week.number,
    kind: "vocab" as const,
    front: item.word,
    reading: item.reading,
    lines: [item.meaning, item.pos],
    speak: item.word,
  })),
  ...week.kanji.map((item) => ({
    id: item.id,
    week: week.number,
    kind: "kanji" as const,
    front: item.char,
    reading: `音 ${item.on}　训 ${item.kun}`,
    lines: [
      item.meaning,
      ...item.compounds.map((compound) => `${compound.jp}（${compound.reading}）${compound.zh}`),
    ],
    speak: item.char,
  })),
]);

export function getWeek(number: number) {
  return weeks.find((week) => week.number === number);
}

export function dayHref(dayId: string) {
  const week = Number(dayId.split("-")[0]);
  return `/plan/${week}#${dayId}`;
}

function validate(list: WeekPlan[]) {
  if (list.length !== 12) {
    throw new Error("N4 plan needs 12 weeks");
  }
  const ids = new Set<string>();
  for (const week of list) {
    if (week.days.length !== 6) {
      throw new Error(`Week ${week.number} should have 6 days`);
    }
    if (week.grammar.length < 3 || week.quiz.length < 4) {
      throw new Error(`Week ${week.number} is missing grammar or quiz`);
    }
    for (const question of week.quiz) {
      if (question.answer < 0 || question.answer >= question.choices.length) {
        throw new Error(`Quiz ${question.id} has a bad answer`);
      }
    }
    for (const id of [
      ...week.grammar.map((item) => item.id),
      ...week.vocab.map((item) => item.id),
      ...week.kanji.map((item) => item.id),
      ...week.quiz.map((item) => item.id),
      ...week.days.map((item) => item.id),
    ]) {
      if (ids.has(id)) {
        throw new Error(`Duplicate id ${id}`);
      }
      ids.add(id);
    }
  }
}

validate(weeks);

import type { LevelId } from "./levels";
import type { WeekPlan } from "./types";
import { n3week01 } from "./n3/week01";
import { n3week02 } from "./n3/week02";
import { n3week03 } from "./n3/week03";
import { n3week04 } from "./n3/week04";
import { n3week05 } from "./n3/week05";
import { n3week06 } from "./n3/week06";
import { n3week07 } from "./n3/week07";
import { n3week08 } from "./n3/week08";
import { n3week09 } from "./n3/week09";
import { n3week10 } from "./n3/week10";
import { n3week11 } from "./n3/week11";
import { n3week12 } from "./n3/week12";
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

export type StudyCard = {
  id: string;
  week: number;
  kind: "vocab" | "kanji";
  front: string;
  reading: string;
  lines: string[];
  speak: string;
};

export type Curriculum = {
  weeks: WeekPlan[];
  allDays: {
    id: string;
    label: string;
    title: string;
    minutes: number;
    tasks: string[];
    week: number;
    weekTitle: string;
    index: number;
  }[];
  studyCards: StudyCard[];
  totalDays: number;
  getWeek: (number: number) => WeekPlan | undefined;
};

const n4Weeks: WeekPlan[] = [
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

const n3Weeks: WeekPlan[] = [
  n3week01,
  n3week02,
  n3week03,
  n3week04,
  n3week05,
  n3week06,
  n3week07,
  n3week08,
  n3week09,
  n3week10,
  n3week11,
  n3week12,
];

function validate(list: WeekPlan[], label: string) {
  if (list.length !== 12) {
    throw new Error(`${label} plan needs 12 weeks`);
  }
  const ids = new Set<string>();
  for (const week of list) {
    if (week.days.length !== 6) {
      throw new Error(`${label} week ${week.number} should have 6 days`);
    }
    if (week.grammar.length < 3 || week.quiz.length < 4) {
      throw new Error(`${label} week ${week.number} is missing grammar or quiz`);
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

function build(list: WeekPlan[]): Curriculum {
  const weeks = list;
  const allDays = weeks.flatMap((week) =>
    week.days.map((day, index) => ({
      ...day,
      week: week.number,
      weekTitle: week.title,
      index,
    })),
  );
  const studyCards: StudyCard[] = weeks.flatMap((week) => [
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
  return {
    weeks,
    allDays,
    studyCards,
    totalDays: allDays.length,
    getWeek: (number: number) => weeks.find((week) => week.number === number),
  };
}

validate(n4Weeks, "N4");
validate(n3Weeks, "N3");

const curricula: Record<LevelId, Curriculum> = {
  n4: build(n4Weeks),
  n3: build(n3Weeks),
};

export function curriculumOf(level: LevelId) {
  return curricula[level];
}

export function dayHref(dayId: string) {
  const week = dayId
    .split("-")
    .map((part) => Number(part))
    .find((part) => Number.isInteger(part) && part >= 1 && part <= 12);
  return `/plan/${week ?? 1}#${dayId}`;
}

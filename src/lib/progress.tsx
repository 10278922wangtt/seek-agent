"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { allDays, TOTAL_DAYS } from "./curriculum";
import { computeStreak, localISO, suggestedIndex } from "./dates";

const STORAGE_KEY = "n4-techo-v1";

export type CardMark = "known" | "again";

export type QuizScore = {
  correct: number;
  total: number;
  at: string;
};

export type ProgressState = {
  startedOn: string | null;
  examOn: string | null;
  completedDays: string[];
  cardMarks: Record<string, CardMark>;
  quizBest: Record<string, QuizScore>;
  studyDates: string[];
};

type ProgressContextValue = {
  ready: boolean;
  state: ProgressState;
  today: string;
  doneCount: number;
  totalDays: number;
  streak: number;
  nextDay: (typeof allDays)[number] | null;
  targetDay: (typeof allDays)[number] | null;
  targetCount: number;
  knownCards: number;
  quizAverage: number | null;
  startToday: () => void;
  setStartedOn: (value: string | null) => void;
  setExamOn: (value: string | null) => void;
  toggleDay: (id: string) => void;
  markCard: (id: string, mark: CardMark) => void;
  saveQuiz: (week: number, correct: number, total: number) => void;
  reset: () => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function emptyState(): ProgressState {
  return {
    startedOn: null,
    examOn: null,
    completedDays: [],
    cardMarks: {},
    quizBest: {},
    studyDates: [],
  };
}

const serverState = emptyState();
let memory: ProgressState | null = null;
const listeners = new Set<() => void>();

function asStringList(value: unknown) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

function normalize(raw: unknown): ProgressState {
  if (!raw || typeof raw !== "object") return emptyState();
  const value = raw as Partial<ProgressState>;
  return {
    startedOn: typeof value.startedOn === "string" ? value.startedOn : null,
    examOn: typeof value.examOn === "string" ? value.examOn : null,
    completedDays: asStringList(value.completedDays),
    cardMarks:
      value.cardMarks && typeof value.cardMarks === "object" ? value.cardMarks : {},
    quizBest: value.quizBest && typeof value.quizBest === "object" ? value.quizBest : {},
    studyDates: asStringList(value.studyDates),
  };
}

function readStored(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalize(JSON.parse(raw)) : emptyState();
  } catch {
    return emptyState();
  }
}

function getSnapshot() {
  memory ??= readStored();
  return memory;
}

function getServerSnapshot() {
  return serverState;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit(next: ProgressState) {
  memory = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

function update(recipe: (current: ProgressState) => ProgressState) {
  emit(recipe(getSnapshot()));
}

function subscribeHydration() {
  return () => {};
}

let cachedToday = "";

function getTodaySnapshot() {
  const next = localISO();
  if (next !== cachedToday) cachedToday = next;
  return cachedToday;
}

function getServerToday() {
  return "";
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const today = useSyncExternalStore(subscribeHydration, getTodaySnapshot, getServerToday);

  const value = useMemo<ProgressContextValue>(() => {
    const done = new Set(state.completedDays);
    const nextDay = allDays.find((day) => !done.has(day.id)) ?? null;
    const doneCount = allDays.filter((day) => done.has(day.id)).length;
    const target =
      today && state.startedOn
        ? (allDays[suggestedIndex(state.startedOn, today, TOTAL_DAYS)] ?? null)
        : null;
    const knownCards = Object.values(state.cardMarks).filter((mark) => mark === "known").length;
    const scores = Object.values(state.quizBest);
    const quizAverage =
      scores.length === 0
        ? null
        : Math.round(
            (scores.reduce((sum, score) => sum + score.correct / score.total, 0) / scores.length) *
              100,
          );
    const withToday = (dates: string[]) => (dates.includes(today) ? dates : [...dates, today]);

    return {
      ready,
      state,
      today,
      doneCount,
      totalDays: TOTAL_DAYS,
      streak: computeStreak(state.studyDates, today),
      nextDay,
      targetDay: target,
      targetCount: target ? allDays.indexOf(target) + 1 : 0,
      knownCards,
      quizAverage,
      startToday: () =>
        update((current) => ({ ...current, startedOn: current.startedOn ?? today })),
      setStartedOn: (startedOn) => update((current) => ({ ...current, startedOn })),
      setExamOn: (examOn) => update((current) => ({ ...current, examOn })),
      toggleDay: (id) =>
        update((current) => {
          const has = current.completedDays.includes(id);
          return {
            ...current,
            startedOn: current.startedOn ?? today,
            completedDays: has
              ? current.completedDays.filter((item) => item !== id)
              : [...current.completedDays, id],
            studyDates: has ? current.studyDates : withToday(current.studyDates),
          };
        }),
      markCard: (id, mark) =>
        update((current) => ({
          ...current,
          cardMarks: { ...current.cardMarks, [id]: mark },
        })),
      saveQuiz: (week, correct, total) =>
        update((current) => {
          const key = String(week);
          const previous = current.quizBest[key];
          const incoming = { correct, total, at: today };
          const incomingRate = total === 0 ? 0 : correct / total;
          const previousRate = previous && previous.total ? previous.correct / previous.total : -1;
          const quizBest =
            !previous || incomingRate > previousRate
              ? { ...current.quizBest, [key]: incoming }
              : current.quizBest;
          return { ...current, quizBest, studyDates: withToday(current.studyDates) };
        }),
      reset: () => emit(emptyState()),
    };
  }, [ready, state, today]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return value;
}

"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getSessionId, notebookStorageKey, subscribeAccounts } from "./accounts";
import { curriculumOf, type Curriculum } from "./curriculum";
import { computeStreak, localISO, suggestedIndex } from "./dates";
import { isLevelId, type LevelId } from "./levels";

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

type Notebook = {
  level: LevelId;
  tracks: Record<LevelId, ProgressState>;
};

type DayView = Curriculum["allDays"][number];

type ProgressContextValue = {
  ready: boolean;
  level: LevelId;
  state: ProgressState;
  today: string;
  doneCount: number;
  totalDays: number;
  streak: number;
  nextDay: DayView | null;
  targetDay: DayView | null;
  targetCount: number;
  knownCards: number;
  quizAverage: number | null;
  setLevel: (level: LevelId) => void;
  startToday: () => void;
  setStartedOn: (value: string | null) => void;
  setExamOn: (value: string | null) => void;
  toggleDay: (id: string) => void;
  markCard: (id: string, mark: CardMark) => void;
  saveQuiz: (id: number | string, correct: number, total: number) => void;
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

function emptyNotebook(): Notebook {
  return {
    level: "n4",
    tracks: { n4: emptyState(), n3: emptyState() },
  };
}

const serverNotebook = emptyNotebook();
let memory: Notebook | null = null;
const listeners = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function asStringList(value: unknown) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

function normalize(raw: unknown): ProgressState {
  if (!isRecord(raw)) return emptyState();
  return {
    startedOn: typeof raw.startedOn === "string" ? raw.startedOn : null,
    examOn: typeof raw.examOn === "string" ? raw.examOn : null,
    completedDays: asStringList(raw.completedDays),
    cardMarks: isRecord(raw.cardMarks) ? (raw.cardMarks as ProgressState["cardMarks"]) : {},
    quizBest: isRecord(raw.quizBest) ? (raw.quizBest as ProgressState["quizBest"]) : {},
    studyDates: asStringList(raw.studyDates),
  };
}

function normalizeNotebook(raw: unknown): Notebook {
  if (!isRecord(raw)) return emptyNotebook();
  if (!("tracks" in raw) && ("startedOn" in raw || "completedDays" in raw)) {
    return { level: "n4", tracks: { n4: normalize(raw), n3: emptyState() } };
  }
  const tracks = isRecord(raw.tracks) ? raw.tracks : {};
  return {
    level: isLevelId(raw.level) ? raw.level : "n4",
    tracks: {
      n4: normalize(tracks.n4),
      n3: normalize(tracks.n3),
    },
  };
}

function readStored(): Notebook {
  const accountId = getSessionId();
  if (!accountId) return emptyNotebook();
  try {
    const raw = localStorage.getItem(notebookStorageKey(accountId));
    return raw ? normalizeNotebook(JSON.parse(raw)) : emptyNotebook();
  } catch {
    return emptyNotebook();
  }
}

let accountBound = false;

function bindAccount() {
  if (accountBound || typeof window === "undefined") return;
  accountBound = true;
  subscribeAccounts(() => {
    memory = readStored();
    listeners.forEach((listener) => listener());
  });
}

function getSnapshot() {
  bindAccount();
  memory ??= readStored();
  return memory;
}

function getServerSnapshot() {
  return serverNotebook;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit(next: Notebook) {
  memory = next;
  const accountId = getSessionId();
  if (accountId) localStorage.setItem(notebookStorageKey(accountId), JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

function updateTrack(recipe: (current: ProgressState) => ProgressState) {
  const notebook = getSnapshot();
  emit({
    ...notebook,
    tracks: {
      ...notebook.tracks,
      [notebook.level]: recipe(notebook.tracks[notebook.level]),
    },
  });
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
  const notebook = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const today = useSyncExternalStore(subscribeHydration, getTodaySnapshot, getServerToday);

  const value = useMemo<ProgressContextValue>(() => {
    const level = notebook.level;
    const state = notebook.tracks[level];
    const { allDays, totalDays } = curriculumOf(level);
    const done = new Set(state.completedDays);
    const nextDay = allDays.find((day) => !done.has(day.id)) ?? null;
    const doneCount = allDays.filter((day) => done.has(day.id)).length;
    const target =
      today && state.startedOn
        ? (allDays[suggestedIndex(state.startedOn, today, totalDays)] ?? null)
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
      level,
      state,
      today,
      doneCount,
      totalDays,
      streak: computeStreak(state.studyDates, today),
      nextDay,
      targetDay: target,
      targetCount: target ? allDays.indexOf(target) + 1 : 0,
      knownCards,
      quizAverage,
      setLevel: (nextLevel) => {
        const current = getSnapshot();
        if (current.level === nextLevel) return;
        emit({ ...current, level: nextLevel });
      },
      startToday: () =>
        updateTrack((current) => ({ ...current, startedOn: current.startedOn ?? today })),
      setStartedOn: (startedOn) => updateTrack((current) => ({ ...current, startedOn })),
      setExamOn: (examOn) => updateTrack((current) => ({ ...current, examOn })),
      toggleDay: (id) =>
        updateTrack((current) => {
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
        updateTrack((current) => ({
          ...current,
          cardMarks: { ...current.cardMarks, [id]: mark },
        })),
      saveQuiz: (id, correct, total) =>
        updateTrack((current) => {
          const key = String(id);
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
      reset: () => {
        const current = getSnapshot();
        emit({
          ...current,
          tracks: { ...current.tracks, [current.level]: emptyState() },
        });
      },
    };
  }, [notebook, ready, today]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return value;
}

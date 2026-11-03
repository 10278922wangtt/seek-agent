export type Example = {
  jp: string;
  reading: string;
  zh: string;
};

export type GrammarPoint = {
  id: string;
  pattern: string;
  name: string;
  meaning: string;
  formation: string;
  caution: string;
  examples: Example[];
};

export type VocabItem = {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  pos: string;
};

export type KanjiItem = {
  id: string;
  char: string;
  on: string;
  kun: string;
  meaning: string;
  compounds: Example[];
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
  explain: string;
};

export type StudyDay = {
  id: string;
  label: string;
  title: string;
  minutes: number;
  tasks: string[];
};

export type DialogueLine = {
  speaker: string;
  jp: string;
  reading: string;
  zh: string;
};

export type WeekPlan = {
  number: number;
  title: string;
  theme: string;
  goal: string;
  listening: string;
  grammar: GrammarPoint[];
  vocab: VocabItem[];
  kanji: KanjiItem[];
  dialogue: {
    title: string;
    scene: string;
    lines: DialogueLine[];
  };
  reading: {
    title: string;
    jp: string;
    reading: string;
    zh: string;
  };
  days: StudyDay[];
  quiz: QuizQuestion[];
};

export const levelIds = ["n4", "n3"] as const;

export type LevelId = (typeof levelIds)[number];

export type LevelMeta = {
  id: LevelId;
  code: "N4" | "N3";
  mark: string;
  name: string;
  short: string;
  switchLabel: string;
  audience: string[];
  score: string;
  doneNext: string;
  vocabNote: string;
};

export const levelMeta: Record<LevelId, LevelMeta> = {
  n4: {
    id: "n4",
    code: "N4",
    mark: "四",
    name: "四級手帖",
    short: "四級",
    switchLabel: "N4 四級",
    audience: [
      "你已经能读平假名和片假名，会ます形、て形、过去式，助词は、を、に、で、へ基本不混。",
      "每天只做一页，大约 45 到 60 分钟。语法看接续，句子出声读三遍，第六天做小测。",
      "词汇按周记。N4 常被说成大约一千五百词，含 N5。这里收的是每课要会用的核心词，卡片用来反复认。",
    ],
    score:
      "满分 180。近年合格线是 90 分。语言知识加读解满分 120，分段基准大约 38。听解满分 60，分段基准大约 19。当年准考证上的基准为准。",
    doneNext: "去做学完检查。几套题合在一起覆盖 N4 的考试范围，做完直接看分数。",
    vocabNote: "所以这十二周把语法和读解放在前面，听和朗读每天都留一段，不攒到最后一周。",
  },
  n3: {
    id: "n3",
    code: "N3",
    mark: "三",
    name: "三級手帖",
    short: "三級",
    switchLabel: "N3 三級",
    audience: [
      "你已经能用 N4 的てしまう、可能形、条件形、被动和基本敬语。这十二周往上接使役、说明、转折和长文。",
      "每天仍是一页，大约 50 到 70 分钟。句子比 N4 长，先找主谓，再看句尾的语法。",
      "N3 常被说成大约三千七百词、六百多个汉字，都含已经学过的级别。这里每课只收要会用的新增词和字。",
    ],
    score:
      "满分 180。近年合格线是 95 分。语言知识加读解满分 120，分段基准大约 19。听解满分 60，分段基准大约 19。当年准考证上的基准为准。",
    doneNext: "接下来做一套 N3 真题。读解先看问题再回头找句子，听解只放一遍。",
    vocabNote: "读解比 N4 长，所以每两天就有一段不看译文的阅读。听和朗读仍然每天都留，不放到最后一周。",
  },
};

export function isLevelId(value: unknown): value is LevelId {
  return value === "n4" || value === "n3";
}

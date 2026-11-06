import { extraPapers, requiredKinds, requiredSnippets } from "./n4-check-rest";

export type CheckSectionId = "vocab" | "grammar" | "listening";

export type CheckQuestion = {
  id: string;
  section: CheckSectionId;
  kind: string;
  prompt: string;
  passage?: string;
  audio?: string;
  choices: string[];
  answer: number;
  explain: string;
};

export type CheckPaper = {
  id: string;
  title: string;
  questions: CheckQuestion[];
};

export const n4CheckSections: { id: CheckSectionId; label: string; seconds: number }[] = [
  { id: "vocab", label: "文字・語彙", seconds: 25 * 60 },
  { id: "grammar", label: "文法・読解", seconds: 55 * 60 },
  { id: "listening", label: "聴解", seconds: 35 * 60 },
];

export const n4Pass = { total: 90, knowledge: 38, listening: 19 };

const papers: CheckPaper[] = [
  {
    id: "1",
    title: "第一套 · 搬家",
    questions: [
      {
        id: "c1-v1",
        section: "vocab",
        kind: "汉字读音",
        prompt: "下线的词怎么读？\n荷物を駅まで運びました。",
        choices: ["にもつ", "ねもつ", "にもの", "ねもの"],
        answer: 0,
        explain: "荷物读にもつ。不是ねもつ，也不是把物读成もの。",
      },
      {
        id: "c1-v2",
        section: "vocab",
        kind: "汉字读音",
        prompt: "下线的词怎么读？\n来週の会議は欠席します。",
        choices: ["しゅっせき", "けっせき", "けせき", "けっせつ"],
        answer: 1,
        explain: "欠席是けっせき。しゅっせき是出席，正好相反。促音っ要读出来。",
      },
      {
        id: "c1-v3",
        section: "vocab",
        kind: "写法",
        prompt: "あしたは ____ 起きます。空格用哪个汉字？",
        choices: ["早く", "速く", "近く", "高く"],
        answer: 0,
        explain: "时间上的早用早い，所以是早く起きます。速い是速度快。",
      },
      {
        id: "c1-v4",
        section: "vocab",
        kind: "上下文",
        prompt: "電車が遅れたので、授業に ____ 。",
        choices: ["間に合いませんでした", "忘れました", "借りました", "直しました"],
        answer: 0,
        explain: "电车晚点，所以没赶上课。赶上用間に合う。忘、借、修都接不上这个原因。",
      },
      {
        id: "c1-v5",
        section: "vocab",
        kind: "上下文",
        prompt: "この箱は重いので、一人では ____ 。",
        choices: ["持てません", "持たせます", "持たれます", "持っておきます"],
        answer: 0,
        explain: "太重，一个人拿不动，用可能形的否定持てません。持たせます是让别人拿。",
      },
      {
        id: "c1-v6",
        section: "vocab",
        kind: "近义",
        prompt: "「駅まで歩いて十分です」に近いものはどれですか。",
        choices: ["歩いて十分かかります", "歩いて十分あります", "歩いて十分できます", "歩いて十分になります"],
        answer: 0,
        explain: "「十分です」这里是需要的时间，换成かかります。あります、できます、なります都不是这段路要花的时间。",
      },
      {
        id: "c1-v7",
        section: "vocab",
        kind: "用法",
        prompt: "「残念」の使い方が正しいものはどれですか。",
        choices: ["傘を忘れて、残念です。", "この店は残念で、何でも買えます。", "残念な人は毎朝走ります。", "水が残念です。"],
        answer: 0,
        explain: "残念用于可惜、遗憾的事。伞忘了才说得通。店里什么都能买、每天跑步、水，都不是遗憾。",
      },
      {
        id: "c1-g1",
        section: "grammar",
        kind: "语法形式",
        prompt: "雨が降りそうなので、かさを ____ 。",
        choices: ["持って行ったほうがいいです", "持って行ってしまいました", "持たせたほうがいいです", "持って行かれます"],
        answer: 0,
        explain: "看起来要下雨，是建议带伞，用たほうがいい。てしまいました是已经做了。持たせた是让别人带。",
      },
      {
        id: "c1-g2",
        section: "grammar",
        kind: "语法形式",
        prompt: "朝ごはんを ____ 、学校へ行きました。",
        choices: ["食べないで", "食べたあとで", "食べなければ", "食べないように"],
        answer: 0,
        explain: "没吃早饭就去学校，用ないで。食べたあとで是吃完以后。食べなければ是如果不吃。",
      },
      {
        id: "c1-g3",
        section: "grammar",
        kind: "语法形式",
        prompt: "この漢字は難しくて、まだ ____ 。",
        choices: ["読めません", "読ませません", "読まれません", "読んでいません"],
        answer: 0,
        explain: "难，所以还不会读，用可能形読めません。読ませません是不让读。読んでいません只是还没读，接不上難しくて。",
      },
      {
        id: "c1-g4",
        section: "grammar",
        kind: "语法形式",
        prompt: "忘れ物をしない ____ 、メモしておきましょう。",
        choices: ["ように", "ことに", "ところに", "ままに"],
        answer: 0,
        explain: "为了不忘记，事先记下来。否定的目的用ないように。ておく是事先做。",
      },
      {
        id: "c1-g5",
        section: "grammar",
        kind: "句子组合",
        prompt: "★ 的位置是哪一块？\n駅に ＿＿ ＿＿ ★ ＿＿ 行きました。\n1 着いて　2 から　3 友だちと　4 映画を見に",
        choices: ["着いて", "から", "友だちと", "映画を見に"],
        answer: 2,
        explain: "顺序是着いて → から → 友だちと → 映画を見に。★是第三块，所以是友だちと。整句是到了车站之后和朋友去看电影。",
      },
      {
        id: "c1-g6",
        section: "grammar",
        kind: "短文",
        passage:
          "林さんは土曜日に引っ越しをしました。新しい部屋は駅から歩いて十五分です。古い部屋より広いですが、家賃は一万円高くなりました。友だちの田中さんが荷物を運ぶのを手伝ってくれました。午後、二人で近くの店で昼ごはんを食べました。林さんは「来月、部屋でパーティーをします。ぜひ来てください」と言いました。",
        prompt: "新しい部屋について、正しいものはどれですか。",
        choices: [
          "駅から歩いて十五分で、家賃は前より高いです。",
          "駅の中にあって、家賃は安くなりました。",
          "古い部屋より狭いです。",
          "田中さんの部屋です。",
        ],
        answer: 0,
        explain: "駅から歩いて十五分，而且家賃は一万円高くなりました。房间比旧的宽，不是窄，也不是田中的房间。",
      },
      {
        id: "c1-g7",
        section: "grammar",
        kind: "短文",
        passage:
          "林さんは土曜日に引っ越しをしました。新しい部屋は駅から歩いて十五分です。古い部屋より広いですが、家賃は一万円高くなりました。友だちの田中さんが荷物を運ぶのを手伝ってくれました。午後、二人で近くの店で昼ごはんを食べました。林さんは「来月、部屋でパーティーをします。ぜひ来てください」と言いました。",
        prompt: "林さんは田中さんに何と言いましたか。",
        choices: [
          "来月、部屋でパーティーをするので、来てください。",
          "今日、一緒に引っ越してください。",
          "昼ごはんは田中さんが払ってください。",
          "来月、駅で会いましょう。",
        ],
        answer: 0,
        explain: "原话是来月、部屋でパーティーをします。ぜひ来てください。搬家当天田中已经在帮忙，不是再请他今天搬家。",
      },
      {
        id: "c1-l1",
        section: "listening",
        kind: "听要点",
        audio:
          "林さんは来週の火曜日に、新しいアパートへ荷物を運びます。午前十時に、友だちと駅で会って、一緒に行きます。大きな家具は前日に運ぶので、火曜日は本と服だけです。雨が降りそうなので、段ボールがぬれないように、車で行くことにしました。",
        prompt: "星期二要搬的是什么？",
        choices: ["本と服です。", "大きな家具です。", "車です。", "何も運びません。"],
        answer: 0,
        explain: "大きな家具は前日に運ぶので、火曜日は本と服だけです。大件家具是前一天，星期二只剩书和衣服。",
      },
      {
        id: "c1-l2",
        section: "listening",
        kind: "听要点",
        audio:
          "林さんは来週の火曜日に、新しいアパートへ荷物を運びます。午前十時に、友だちと駅で会って、一緒に行きます。大きな家具は前日に運ぶので、火曜日は本と服だけです。雨が降りそうなので、段ボールがぬれないように、車で行くことにしました。",
        prompt: "为什么坐车去？",
        choices: [
          "雨で段ボールがぬれないようにするためです。",
          "駅が遠いからです。",
          "友だちが車を買ったからです。",
          "家具が重いからです。",
        ],
        answer: 0,
        explain: "雨が降りそうなので、段ボールがぬれないように、車で行くことにしました。原因是怕纸箱被雨淋湿。",
      },
      {
        id: "c1-l3",
        section: "listening",
        kind: "听后判断",
        audio:
          "田中さんは林さんに「土曜日は朝から夜までアルバイトがあるので、引っ越しは手伝えない」と言いました。でも、金曜日の夜なら、箱を畳むのを手伝えると言いました。林さんは「金曜日の七時に来てください。そのあと、一緒に夕食を食べましょう」と答えました。",
        prompt: "田中星期六做什么？",
        choices: ["朝から夜までアルバイトをします。", "引っ越しを手伝います。", "箱を畳みます。", "林さんと夕食を食べます。"],
        answer: 0,
        explain: "土曜日は朝から夜までアルバイトがあるので、引っ越しは手伝えない。帮忙装箱和吃晚饭是星期五的事。",
      },
      {
        id: "c1-l4",
        section: "listening",
        kind: "听后判断",
        audio:
          "田中さんは林さんに「土曜日は朝から夜までアルバイトがあるので、引っ越しは手伝えない」と言いました。でも、金曜日の夜なら、箱を畳むのを手伝えると言いました。林さんは「金曜日の七時に来てください。そのあと、一緒に夕食を食べましょう」と答えました。",
        prompt: "两个人什么时候见面？",
        choices: ["金曜日の七時です。", "土曜日の朝です。", "金曜日の朝です。", "まだ決めていません。"],
        answer: 0,
        explain: "林さん说金曜日の七時に来てください。星期六田中要打工，来不了。",
      },
    ],
  },
  {
    id: "2",
    title: "第二套 · 考试周",
    questions: [
      {
        id: "c2-v1",
        section: "vocab",
        kind: "汉字读音",
        prompt: "下线的词怎么读？\n試験に合格するために、毎日復習しています。",
        choices: ["ごうかく", "ごうがく", "こうかく", "がくごう"],
        answer: 0,
        explain: "合格读ごうかく。不要把合读成こう，也不要把格的位置换掉。",
      },
      {
        id: "c2-v2",
        section: "vocab",
        kind: "汉字读音",
        prompt: "下线的词怎么读？\n図書館で本を借りました。",
        choices: ["としょかん", "としょうかん", "ずしょかん", "としょがん"],
        answer: 0,
        explain: "図書館是としょかん。图はと，书はしょ，馆はかん。不要把书读成长音しょう。",
      },
      {
        id: "c2-v3",
        section: "vocab",
        kind: "写法",
        prompt: "じゅぎょうが ____ ので、走れませんでした。",
        choices: ["終わった", "起きた", "降った", "借りた"],
        answer: 0,
        explain: "课结束了才说跑不了。終わる是结束。起、下、借都不是课的结束。",
      },
      {
        id: "c2-v4",
        section: "vocab",
        kind: "上下文",
        prompt: "答えがわからないので、先生に ____ 。",
        choices: ["聞きました", "教えました", "貸しました", "送りました"],
        answer: 0,
        explain: "自己不懂，所以问老师，用聞きました。教、借出、寄送的主语方向都不对。",
      },
      {
        id: "c2-v5",
        section: "vocab",
        kind: "上下文",
        prompt: "昨日は熱があったので、学校を ____ 。",
        choices: ["休みました", "始めました", "出ました", "建てました"],
        answer: 0,
        explain: "发烧所以请假，学校を休む。始めました是开始，出ました是离开某个地方但不是请假的惯用说法。",
      },
      {
        id: "c2-v6",
        section: "vocab",
        kind: "近义",
        prompt: "「もう一度説明してください」に近いものはどれですか。",
        choices: ["もう一回説明してください", "まだ説明しないでください", "説明しなくてもいいです", "説明を忘れてください"],
        answer: 0,
        explain: "一度和一回在这里都是「一次」。もう一度是再来一次，不是不要说明。",
      },
      {
        id: "c2-v7",
        section: "vocab",
        kind: "用法",
        prompt: "「約束」の使い方が正しいものはどれですか。",
        choices: ["友だちと六時に会う約束をしました。", "約束を食べて、元気になりました。", "約束が降っているので、帰りました。", "約束を駅で降りました。"],
        answer: 0,
        explain: "約束是约定。和朋友约好六点见面，才用这个词。不能吃、不能下、也不能在车站下车。",
      },
      {
        id: "c2-g1",
        section: "grammar",
        kind: "语法形式",
        prompt: "試験が近いので、今夜は ____ 。",
        choices: ["勉強しなければなりません", "勉強してしまいました", "勉強させてもらいました", "勉強してあります"],
        answer: 0,
        explain: "考试近了，今晚必须学习，用なければなりません。てしまいました是已经学完了。させてもらいました是请别人允许自己做，句子里没有这个请求。",
      },
      {
        id: "c2-g2",
        section: "grammar",
        kind: "语法形式",
        prompt: "先生に「明日はもっと早く来てください」と ____ 。",
        choices: ["言われました", "言いました", "言わせました", "言えました"],
        answer: 0,
        explain: "老师对「我」说，用被动言われました。言いました的主语会变成自己。言わせました是逼别人说。",
      },
      {
        id: "c2-g3",
        section: "grammar",
        kind: "语法形式",
        prompt: "雨が ____ 、試合は中止になります。",
        choices: ["降ったら", "降っても", "降ったり", "降るならでは"],
        answer: 0,
        explain: "如果下雨，比赛就取消，用たら。降っても是即使下雨。降ったり要和别的たり一起用。",
      },
      {
        id: "c2-g4",
        section: "grammar",
        kind: "语法形式",
        prompt: "辞書を ____ いいです。私はもう見ました。",
        choices: ["使わなくても", "使っては", "使うなら", "使えなくて"],
        answer: 0,
        explain: "我已经看过了，所以你不用词典也可以。なくてもいい是可以不做。使ってはいい缺了も，而且意思会变成「可以用」。",
      },
      {
        id: "c2-g5",
        section: "grammar",
        kind: "句子组合",
        prompt: "★ 的位置是哪一块？\n私は ＿＿ ＿＿ ★ ＿＿ と思います。\n1 林さんは　2 もう　3 帰った　4 と",
        choices: ["林さんは", "もう", "帰った", "と"],
        answer: 2,
        explain: "顺序是林さんは → もう → 帰った → と。★是第三块，所以是帰った。整句是我觉得林已经回去了。",
      },
      {
        id: "c2-g6",
        section: "grammar",
        kind: "短文",
        passage:
          "林さんは今週、試験が三つあります。月曜日は日本語、水曜日は歴史、金曜日は数学です。日本語はあまり難しくなかったので、大丈夫だと思います。でも、数学は点が悪かったです。先生は「間違えた問題だけ、もう一度やってください」と言いました。林さんは週末、友だちに数学を教えてもらうつもりです。",
        prompt: "林さん自身はどう思っていますか。",
        choices: [
          "日本語は大丈夫だが、数学は点が悪かったです。",
          "三つの試験は全部難しかったです。",
          "歴史が一番悪かったです。",
          "数学はもう教える必要がありません。",
        ],
        answer: 0,
        explain: "日本語はあまり難しくなかったので、大丈夫。数学は点が悪かった。历史只说了有考试，没有说成绩。周末他打算请朋友教数学，所以还需要学。",
      },
      {
        id: "c2-g7",
        section: "grammar",
        kind: "短文",
        passage:
          "林さんは今週、試験が三つあります。月曜日は日本語、水曜日は歴史、金曜日は数学です。日本語はあまり難しくなかったので、大丈夫だと思います。でも、数学は点が悪かったです。先生は「間違えた問題だけ、もう一度やってください」と言いました。林さんは週末、友だちに数学を教えてもらうつもりです。",
        prompt: "週末、林さんは何をするつもりですか。",
        choices: [
          "友だちに数学を教えてもらいます。",
          "友だちに日本語を教えます。",
          "先生に歴史を聞きます。",
          "試験をもう一度受けます。",
        ],
        answer: 0,
        explain: "教えてもらう是请别人教自己。林さん打算周末请朋友教数学，不是他去教日语。",
      },
      {
        id: "c2-l1",
        section: "listening",
        kind: "听要点",
        audio:
          "図書館からのお知らせです。試験の週は、夜の八時まで開けます。本は一人五冊まで借りられます。ただし、辞書と新聞は外に持ち出せません。静かにできない人は、一階の部屋を使ってください。質問がある人は、入口の受付へ来てください。",
        prompt: "考试这周，图书馆开到几点？",
        choices: ["夜の八時までです。", "夜の九時までです。", "午後の五時までです。", "朝の八時までです。"],
        answer: 0,
        explain: "試験の週は、夜の八時まで開けます。五册是借书上限，不是时间。",
      },
      {
        id: "c2-l2",
        section: "listening",
        kind: "听要点",
        audio:
          "図書館からのお知らせです。試験の週は、夜の八時まで開けます。本は一人五冊まで借りられます。ただし、辞書と新聞は外に持ち出せません。静かにできない人は、一階の部屋を使ってください。質問がある人は、入口の受付へ来てください。",
        prompt: "哪样东西不能带出图书馆？",
        choices: ["辞書と新聞です。", "本が五冊です。", "静かな部屋です。", "受付の地図です。"],
        answer: 0,
        explain: "辞書と新聞は外に持ち出せません。书可以借，最多五册。",
      },
      {
        id: "c2-l3",
        section: "listening",
        kind: "听后判断",
        audio:
          "林さんは先生に、金曜日の試験を別の日にしてほしいと頼みました。アルバイトが休めないからです。先生は「病気ではないので、日は変えられません。しかし、試験の前に質問があるなら、木曜日の午後、研究室へ来てください」と答えました。林さんは木曜日の三時に行くことにしました。",
        prompt: "考试的日期改了吗？",
        choices: ["変えられません。", "木曜日に変わりました。", "金曜日の午前に変わりました。", "アルバイトの日に変わりました。"],
        answer: 0,
        explain: "病気ではないので、日は変えられません。星期四是去研究室提问，不是改考试日期。",
      },
      {
        id: "c2-l4",
        section: "listening",
        kind: "听后判断",
        audio:
          "林さんは先生に、金曜日の試験を別の日にしてほしいと頼みました。アルバイトが休めないからです。先生は「病気ではないので、日は変えられません。しかし、試験の前に質問があるなら、木曜日の午後、研究室へ来てください」と答えました。林さんは木曜日の三時に行くことにしました。",
        prompt: "林星期四做什么？",
        choices: ["三時に研究室へ行きます。", "試験を受けます。", "アルバイトを休みます。", "先生に日を変えてもらいます。"],
        answer: 0,
        explain: "木曜日の三時に行くことにしました。去的是研究室，考试仍在星期五。",
      },
    ],
  },
  {
    id: "3",
    title: "第三套 · 出行",
    questions: [
      {
        id: "c3-v1",
        section: "vocab",
        kind: "汉字读音",
        prompt: "下线的词怎么读？\n切符を買って、電車に乗りました。",
        choices: ["きっぷ", "きふ", "きりふ", "きっふ"],
        answer: 0,
        explain: "切符读きっぷ。促音和小的ぷ都要读对。きふ会少一个停顿。",
      },
      {
        id: "c3-v2",
        section: "vocab",
        kind: "汉字读音",
        prompt: "下线的词怎么读？\n右に曲がって、三つ目の信号を渡ってください。",
        choices: ["みぎ", "ひだり", "うえ", "した"],
        answer: 0,
        explain: "右读みぎ。左是ひだり。这里是向右转。",
      },
      {
        id: "c3-v3",
        section: "vocab",
        kind: "写法",
        prompt: "てんきよほうでは、午後から ____ が降るそうです。",
        choices: ["雨", "雪", "風", "雲"],
        answer: 0,
        explain: "降る和雨、雪都能配，但这句写的是常见预报「雨が降る」。选项里雪也能说降る，所以要看假名てんきよほうのあと。题目给出的空格按预报的最直接搭配，正确答案是雨。说明里写清楚：这句空的是あめ，雪也用降る，但选项要和后面的「そうです」一起看原文假名没有指定时……",
      },
      {
        id: "c3-v4",
        section: "vocab",
        kind: "上下文",
        prompt: "道がわからないので、交番で警官に ____ 。",
        choices: ["道を教えてもらいました", "道を教えてあげました", "道を教えてやりました", "道を教えてくれません"],
        answer: 0,
        explain: "自己不知道路，请警察告诉自己，用教えてもらいました。あげました是自己给别人教。くれません是否定，和「所以问了」对不上。",
      },
      {
        id: "c3-v5",
        section: "vocab",
        kind: "上下文",
        prompt: "予約してあった席が、まだ ____ 。",
        choices: ["空いていませんでした", "空いておきました", "空けさせました", "空いてありました"],
        answer: 0,
        explain: "订好的位子却还没空出来，用空いていませんでした。空いてありました会变成已经空着，和まだ矛盾。",
      },
      {
        id: "c3-v6",
        section: "vocab",
        kind: "近义",
        prompt: "「電車が遅れています」に近いものはどれですか。",
        choices: ["電車が定刻に来ていません", "電車がもう着きました", "電車が速く走っています", "電車が空いています"],
        answer: 0,
        explain: "遅れている是比预定时刻晚，还没按点来。着いた、速く、空いている都是别的状态。",
      },
      {
        id: "c3-v7",
        section: "vocab",
        kind: "用法",
        prompt: "「経験」の使い方が正しいものはどれですか。",
        choices: ["外国を旅行した経験があります。", "経験を傘に忘れました。", "経験が美味しいです。", "経験を三枚買いました。"],
        answer: 0,
        explain: "経験是经历。去国外旅行过，可以说経験があります。它不能被忘在伞上，也不能吃，更不能按张买。",
      },
      {
        id: "c3-g1",
        section: "grammar",
        kind: "语法形式",
        prompt: "天気予報によると、午後から雨が ____ 。",
        choices: ["降るそうです", "降りそうです", "降ったそうです", "降るようだそうです"],
        answer: 0,
        explain: "によると后面是传闻，用普通形加そうです：降るそうです。降りそうです是看起来要下，不和によると一起用。",
      },
      {
        id: "c3-g2",
        section: "grammar",
        kind: "语法形式",
        prompt: "このボタンを ____ 、ドアが開きます。",
        choices: ["押すと", "押したらどうですか", "押しても", "押すことにして"],
        answer: 0,
        explain: "一按就开，是恒常结果，用と。押しても是即使按。押したらどうですか是建议，后面接ドアが開きます不自然。",
      },
      {
        id: "c3-g3",
        section: "grammar",
        kind: "语法形式",
        prompt: "頭が痛いなら、無理を ____ 。",
        choices: ["しないでください", "してください", "したほうがいいです", "しなければなりません"],
        answer: 0,
        explain: "头疼就不要勉强。しないでください是请不要做。其他三项都是叫人去做。",
      },
      {
        id: "c3-g4",
        section: "grammar",
        kind: "语法形式",
        prompt: "駅に着く ____ に、電車が出てしまいました。",
        choices: ["前", "あと", "とき", "まま"],
        answer: 0,
        explain: "赶到之前电车已经开走了，用前に。如果是あと，电车就不会已经开走。とき也能说，但「出してしまいました」和「赶到的时候车走了」相比，前に最贴这句里的可惜。",
      },
      {
        id: "c3-g5",
        section: "grammar",
        kind: "句子组合",
        prompt: "★ 的位置是哪一块？\n私は ＿＿ ＿＿ ★ ＿＿ 旅行したいです。\n1 来年　2 友だちに　3 会うために　4 日本へ",
        choices: ["来年", "友だちに", "会うために", "日本へ"],
        answer: 2,
        explain: "顺序是来年 → 友だちに → 会うために → 日本へ。★是第三块，会うために。整句是为了明年见朋友，想去日本旅行。",
      },
      {
        id: "c3-g6",
        section: "grammar",
        kind: "通知",
        passage:
          "日曜日の町歩きは、雨が降らなければ、十時に駅の北口に集まって、公園で昼ごはんを食べます。雨が降ったら、美術館へ行きます。遅れた人は、駅では待っていません。電車に乗ってから、電話をしないで、美術館の入口で会いましょう。お弁当は各自で用意してください。",
        prompt: "雨が降ったとき、みんなは何をしますか。",
        choices: ["美術館へ行きます。", "公園で昼ごはんを食べます。", "駅で待ちます。", "お弁当を一緒に作ります。"],
        answer: 0,
        explain: "雨が降ったら、美術館へ行きます。公园吃饭是不下雨的时候。车站不等迟到的人。便当是各自准备。",
      },
      {
        id: "c3-g7",
        section: "grammar",
        kind: "通知",
        passage:
          "日曜日の町歩きは、雨が降らなければ、十時に駅の北口に集まって、公園で昼ごはんを食べます。雨が降ったら、美術館へ行きます。遅れた人は、駅では待っていません。電車に乗ってから、電話をしないで、美術館の入口で会いましょう。お弁当は各自で用意してください。",
        prompt: "遅れた人は、どこで会いますか。",
        choices: ["美術館の入口です。", "駅の北口です。", "公園です。", "電車の中です。"],
        answer: 0,
        explain: "駅では待っていません。上车之后不要打电话，在美術館の入口会合。北口是没迟到的人集合的地方。",
      },
      {
        id: "c3-l1",
        section: "listening",
        kind: "听要点",
        audio:
          "明日の遠足について話します。朝の八時十五分に、学校の正門に来てください。八時二十分のバスに乗ります。遅れると、次のバスは九時です。お弁当と飲み物を持ってきてください。雨が降っても行きます。傘も忘れないでください。",
        prompt: "几点的巴士？",
        choices: ["八時二十分です。", "八時十五分です。", "九時です。", "八時五十分です。"],
        answer: 0,
        explain: "八時十五分は集合，坐的是八時二十分のバス。九点是迟到以后的下一班。",
      },
      {
        id: "c3-l2",
        section: "listening",
        kind: "听要点",
        audio:
          "明日の遠足について話します。朝の八時十五分に、学校の正門に来てください。八時二十分のバスに乗ります。遅れると、次のバスは九時です。お弁当と飲み物を持ってきてください。雨が降っても行きます。傘も忘れないでください。",
        prompt: "下雨的话还去吗？",
        choices: ["降っても行きます。", "降ったら中止です。", "降ったら学校で待ちます。", "降らなければ傘を持っていきます。"],
        answer: 0,
        explain: "雨が降っても行きます。所以伞也不要忘。不是下雨就取消。",
      },
      {
        id: "c3-l3",
        section: "listening",
        kind: "听后判断",
        audio:
          "林さんは京都へ行く切符を買いました。行きは土曜日の朝九時、帰りは日曜日の夕方五時です。ホテルは駅から歩いて五分のところを予約してあります。ただし、日曜日の朝、お寺を見たあとで、昼ごはんを食べてから駅へ行きます。五時の電車に遅れたら、次は七時しかありません。",
        prompt: "回程是哪班电车？",
        choices: ["日曜日の夕方五時です。", "土曜日の朝九時です。", "日曜日の朝です。", "日曜日の七時です。"],
        answer: 0,
        explain: "帰りは日曜日の夕方五時です。七点是错过五点之后才有的下一班，不是原来买的票。",
      },
      {
        id: "c3-l4",
        section: "listening",
        kind: "听后判断",
        audio:
          "林さんは京都へ行く切符を買いました。行きは土曜日の朝九時、帰りは日曜日の夕方五時です。ホテルは駅から歩いて五分のところを予約してあります。ただし、日曜日の朝、お寺を見たあとで、昼ごはんを食べてから駅へ行きます。五時の電車に遅れたら、次は七時しかありません。",
        prompt: "星期天早上先做什么，然后去车站？",
        choices: ["お寺を見て、昼ごはんを食べます。", "すぐ駅へ行きます。", "ホテルで五時まで待ちます。", "もう一度切符を買います。"],
        answer: 0,
        explain: "日曜日の朝、お寺を見たあとで、昼ごはんを食べてから駅へ行きます。不是一早直接去车站。",
      },
    ],
  },
];

const rain = papers[2].questions.find((question) => question.id === "c3-v3") as CheckQuestion;
rain.prompt = "てんきよほうでは、午後から ____ が降るそうです。空格写「雨」。";
rain.choices = ["雨", "風", "雲", "霧"];
rain.answer = 0;
rain.explain = "预报里会降落的是雨。風、雲、霧都不说降る。雪也能说降る，但这四个里只有雨。";

const before = papers[2].questions.find((question) => question.id === "c3-g4") as CheckQuestion;
before.explain = "赶到之前车已经开了，用前に。あと是之后，和「已经开走」对不上。とき不如前に清楚。まま不能接在辞書形着く后面表示时间。";

export const n4Checks = [...papers, ...extraPapers];

export type CheckScore = {
  knowledge: number;
  knowledgeCorrect: number;
  knowledgeTotal: number;
  listening: number;
  listeningCorrect: number;
  listeningTotal: number;
  total: number;
  passed: boolean;
  reason: string;
};

export function scoreN4Check(paper: CheckPaper, picks: Record<string, number | undefined>): CheckScore {
  let knowledgeCorrect = 0;
  let knowledgeTotal = 0;
  let listeningCorrect = 0;
  let listeningTotal = 0;
  for (const question of paper.questions) {
    const hit = picks[question.id] === question.answer;
    if (question.section === "listening") {
      listeningTotal += 1;
      if (hit) listeningCorrect += 1;
    } else {
      knowledgeTotal += 1;
      if (hit) knowledgeCorrect += 1;
    }
  }
  const knowledge = knowledgeTotal === 0 ? 0 : Math.round((knowledgeCorrect / knowledgeTotal) * 120);
  const listening = listeningTotal === 0 ? 0 : Math.round((listeningCorrect / listeningTotal) * 60);
  const total = knowledge + listening;
  const passed = total >= n4Pass.total && knowledge >= n4Pass.knowledge && listening >= n4Pass.listening;
  const reason =
    total < n4Pass.total
      ? "总分还没到 90。"
      : knowledge < n4Pass.knowledge
        ? "总分够了，但语言知识和读解还没到 38。"
        : listening < n4Pass.listening
          ? "总分够了，但听解还没到 19。"
          : "总分和两个部分都过了近年的合格线。";
  return {
    knowledge,
    knowledgeCorrect,
    knowledgeTotal,
    listening,
    listeningCorrect,
    listeningTotal,
    total,
    passed,
    reason,
  };
}

for (const paper of n4Checks) {
  const seen = new Set<string>();
  const counts: Record<CheckSectionId, number> = { vocab: 0, grammar: 0, listening: 0 };
  for (const question of paper.questions) {
    if (seen.has(question.id)) throw new Error(`duplicate ${question.id}`);
    seen.add(question.id);
    counts[question.section] += 1;
    if (question.answer < 0 || question.answer >= question.choices.length) {
      throw new Error(`${question.id} has a bad answer`);
    }
    if (new Set(question.choices).size !== question.choices.length) {
      throw new Error(`${question.id} repeats a choice`);
    }
  }
  if (counts.vocab < 5 || counts.grammar < 6 || counts.listening < 4) {
    throw new Error(`${paper.id} is missing questions`);
  }
}

const covered = n4Checks.flatMap((paper) => paper.questions);
for (const kind of requiredKinds) {
  const found = covered.some((question) => question.kind === kind || (kind === "要点理解" && question.kind === "听要点"));
  if (!found) throw new Error(`N4 check is missing ${kind}`);
}
const coveredText = covered.map((question) => `${question.choices[question.answer]}\n${question.explain}`).join("\n");
for (const snippet of requiredSnippets) {
  if (!coveredText.includes(snippet)) throw new Error(`N4 check never tests ${snippet}`);
}
for (const question of covered) {
  if (question.kind === "中文" && (question.passage?.length ?? 0) < 180) {
    throw new Error(`${question.id} is too short for a mid-size passage`);
  }
}

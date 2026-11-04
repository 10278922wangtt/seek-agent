import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const cards = [
  {
    file: "01-音读和训读.png",
    title: "音读和训读",
    kicker: "两种读音",
    headline: "音读 · 训读",
    caption: "二字词用音读。字后面有假名，用训读。",
    items: [
      { key: "音读", word: "試験", read: "しけん", hint: "シ + ケン" },
      { key: "训读", word: "試す", read: "ためす", hint: "ため・す" },
    ],
  },
  {
    file: "02-单独说和组词.png",
    title: "单独说和组词",
    kicker: "同一个字",
    headline: "各管各的词",
    caption: "单独成词用训读，二字词用音读。",
    items: [
      { key: "みせ", word: "店", read: "みせ" },
      { key: "てん", word: "店員", read: "てんいん" },
      { key: "みち", word: "道", read: "みち" },
      { key: "どう", word: "道具", read: "どうぐ" },
    ],
  },
  {
    file: "03-促音.png",
    title: "促音",
    kicker: "接头",
    headline: "写成っ",
    caption: "ツ・ク碰到カサタハ行的清音，结尾写成っ。",
    items: [
      { key: "シュツ+セキ", word: "出席", read: "しゅっせき" },
      { key: "ケツ+セキ", word: "欠席", read: "けっせき" },
      { key: "ケツ+シン", word: "決心", read: "けっしん" },
      { key: "ゼツ+タイ", word: "絶対", read: "ぜったい" },
    ],
  },
  {
    file: "04-促音留下来.png",
    title: "促音留下来",
    kicker: "接头",
    headline: "ツ留下来",
    caption: "下一个音是浊音，或是ラ行，ツ不写成っ。",
    items: [
      { key: "トツ+ゼン", word: "突然", read: "とつぜん" },
      { key: "シツ+レイ", word: "失礼", read: "しつれい" },
    ],
  },
  {
    file: "05-连浊.png",
    title: "连浊",
    kicker: "接头",
    headline: "第二个字变浊",
    caption: "和语用训读。二字汉语词仍用音读。",
    items: [
      { key: "ひ→び", word: "花火", read: "はなび" },
      { key: "こと→ごと", word: "仕事", read: "しごと" },
      { key: "ところ→どころ", word: "台所", read: "だいどころ" },
      { key: "音读ジ", word: "食事", read: "しょくじ" },
    ],
  },
  {
    file: "06-半浊音.png",
    title: "半浊音",
    kicker: "接头",
    headline: "ん + ハ → パ",
    caption: "配的音读是はい。心配读しんぱい。",
    items: [
      { key: "はい", word: "配", read: "はい" },
      { key: "ぱい", word: "心配", read: "しんぱい" },
    ],
  },
  pair("07-画.png", "画", [
    ["が", "映画", "えいが"],
    ["かく", "計画", "けいかく"],
  ], "画有两个音读。"),
  pair("08-図.png", "図", [
    ["ず", "地図", "ちず"],
    ["と", "図書館", "としょかん"],
  ], "図有两个音读。"),
  pair("09-便.png", "便", [
    ["べん", "便利", "べんり"],
    ["びん", "飛行機便", "ひこうきびん"],
  ], "便有两个音读。"),
  pair("10-楽.png", "楽", [
    ["がく", "音楽", "おんがく"],
    ["らく", "楽な", "らくな"],
    ["训读", "楽しい", "たのしい"],
  ], "楽しい走训读，不走がく。"),
  pair("11-納.png", "納", [
    ["なつ", "納得", "なっとく"],
    ["のう", "納入", "のうにゅう"],
    ["训读", "納める", "おさめる"],
  ], "納得的纳读なつ。"),
  pair("12-名.png", "名", [
    ["めい", "有名", "ゆうめい"],
    ["みょう", "名字", "みょうじ"],
    ["训读", "名前", "なまえ"],
  ], "名前走训读な。"),
  pair("13-明.png", "明", [
    ["めい", "説明", "せつめい"],
    ["整词", "明日", "あした"],
  ], "明日也可以读みょうにち。"),
  pair("14-命.png", "命", [
    ["めい", "命令", "めいれい"],
    ["めい", "生命", "せいめい"],
    ["みょう", "寿命", "じゅみょう"],
  ], "命令和生命都读めい。"),
  pair("15-対.png", "対", [
    ["たい", "反対", "はんたい"],
    ["たい", "絶対", "ぜったい"],
    ["つい", "一対", "いっつい"],
  ], "反対、絶対读たい。"),
  pair("16-気.png", "気", [
    ["き", "天気", "てんき"],
    ["き", "元気", "げんき"],
    ["け", "気配", "けはい"],
  ], "天气和元気读き。"),
  pair("17-地.png", "地", [
    ["ち", "地下", "ちか"],
    ["ち", "地図", "ちず"],
    ["じ", "地震", "じしん"],
  ], "地図的ち仍是这个音。"),
  pair("18-遅.png", "遅", [
    ["おくれる", "遅れる", "おくれる"],
    ["おそい", "遅い", "おそい"],
    ["ち", "遅刻", "ちこく"],
  ], "两个训读，音读是ち。"),
  {
    file: "19-整词读音.png",
    title: "整词读音",
    kicker: "不拆开",
    headline: "整词的读音",
    caption: "这些词不把两个字的音读加起来。",
    items: [
      { key: "きょう", word: "今日", read: "きょう" },
      { key: "きのう", word: "昨日", read: "きのう" },
      { key: "あした", word: "明日", read: "あした" },
      { key: "おとな", word: "大人", read: "おとな" },
    ],
  },
  {
    file: "20-一日.png",
    title: "一日两个读音",
    kicker: "同一个词",
    headline: "一日",
    caption: "每月第一天，和「一天」，读音不同。",
    items: [
      { key: "一号", word: "一日", read: "ついたち" },
      { key: "一天", word: "一日", read: "いちにち" },
    ],
  },
  set("21-同音-し.png", "し", [
    ["仕", "仕事", "しごと"],
    ["使", "使用", "しよう"],
    ["始", "開始", "かいし"],
    ["試", "試験", "しけん"],
  ], "四个字的音读都是し。"),
  set("22-同音-けい.png", "けい", [
    ["計", "計画", "けいかく"],
    ["傾", "傾向", "けいこう"],
    ["敬", "尊敬", "そんけい"],
  ], "音读都是けい。"),
  set("23-同音-かん.png", "かん", [
    ["完", "完成", "かんせい"],
    ["感", "感謝", "かんしゃ"],
    ["慣", "習慣", "しゅうかん"],
  ], "音读都是かん。"),
  set("24-同音-き.png", "き", [
    ["気", "天気", "てんき"],
    ["危", "危険", "きけん"],
    ["機", "機会", "きかい"],
  ], "这三张词都读き。気配才读け。"),
  set("25-同音-ち.png", "ち", [
    ["地", "地下", "ちか"],
    ["置", "放置", "ほうち"],
    ["遅", "遅刻", "ちこく"],
  ], "音读都是ち。"),
  set("26-同音-めい.png", "めい", [
    ["名", "有名", "ゆうめい"],
    ["命", "命令", "めいれい"],
    ["明", "説明", "せつめい"],
  ], "音读都是めい。"),
  set("27-同音-か.png", "か", [
    ["可", "可能", "かのう"],
    ["果", "効果", "こうか"],
  ], "花和花火读はな，不读か。"),
  set("28-同音-かく.png", "かく", [
    ["確", "確認", "かくにん"],
    ["較", "比較", "ひかく"],
    ["画", "計画", "けいかく"],
  ], "画在映画里读が。"),
  set("29-同音-が.png", "が", [
    ["画", "映画", "えいが"],
    ["我", "我慢", "がまん"],
  ], "音读都是が。"),
  set("30-同音-あん.png", "あん", [
    ["安", "安心", "あんしん"],
    ["案", "案内", "あんない"],
  ], "音读都是あん。"),
  set("31-同音-きょう.png", "きょう", [
    ["教", "教室", "きょうしつ"],
    ["響", "影響", "えいきょう"],
  ], "音读都是きょう。"),
  set("32-同音-けつ.png", "けつ", [
    ["決", "決心", "けっしん"],
    ["欠", "欠席", "けっせき"],
  ], "音读都是けつ，写出来常带っ。"),
  set("33-同音-しゅう.png", "しゅう", [
    ["終", "終電", "しゅうでん"],
    ["習", "練習", "れんしゅう"],
  ], "音读都是しゅう。"),
  set("34-同音-せき.png", "せき", [
    ["席", "出席", "しゅっせき"],
    ["責", "責任", "せきにん"],
  ], "座席也读せき。むしろ先不用。"),
  set("35-同音-てん.png", "てん", [
    ["天", "天気", "てんき"],
    ["店", "店員", "てんいん"],
  ], "店单独说读みせ。"),
  set("36-同音-どう.png", "どう", [
    ["動", "運動", "うんどう"],
    ["道", "道具", "どうぐ"],
  ], "道单独说读みち。"),
  set("37-同音-へん.png", "へん", [
    ["変", "大変", "たいへん"],
    ["返", "返事", "へんじ"],
  ], "音读都是へん。"),
  set("38-同音-ほう.png", "ほう", [
    ["報", "報告", "ほうこく"],
    ["訪", "訪問", "ほうもん"],
  ], "音读都是ほう。"),
  set("39-同音-てい.png", "てい", [
    ["定", "安定", "あんてい"],
    ["低", "最低", "さいてい"],
  ], "音读都是てい。"),
  set("40-同音-と.png", "と", [
    ["途", "途中", "とちゅう"],
    ["図", "図書館", "としょかん"],
  ], "地図里的図读ず。"),
];

function pair(file, kanji, rows, caption) {
  return {
    file,
    title: kanji,
    kicker: "两个读音",
    headline: kanji,
    caption,
    items: rows.map(([key, word, read]) => ({ key, word, read })),
  };
}

function set(file, sound, rows, caption) {
  return {
    file,
    title: sound,
    kicker: "同音",
    headline: sound,
    caption,
    items: rows.map(([key, word, read]) => ({ key, word, read })),
  };
}

function html(card, index) {
  const n = card.items.length;
  const cells = card.items
    .map((item) => {
      const long = item.word.length >= 4 ? " long" : "";
      return `<div class="cell"><div class="key">${item.key}</div><div class="word${long}">${item.word}</div><div class="read">${item.read}</div></div>`;
    })
    .join("");
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 480px; height: 640px; overflow: hidden; }
  body {
    background: #f4efe6;
    color: #2c261f;
    font-family: "WenQuanYi Micro Hei", "Droid Sans Fallback", sans-serif;
  }
  .card {
    width: 480px;
    height: 640px;
    padding: 26px 22px 22px;
    display: flex;
    flex-direction: column;
  }
  .bar { height: 6px; width: 72px; background: #314e7a; border-radius: 99px; }
  .top { display: flex; justify-content: space-between; align-items: baseline; margin-top: 16px; }
  .kicker { color: #b5523a; font-size: 14px; letter-spacing: 0.18em; }
  .index { color: #8d7f70; font-size: 14px; }
  h1 { margin: 8px 0 0; color: #314e7a; font-size: 46px; font-weight: 600; line-height: 1.15; }
  .grid { margin-top: 18px; display: grid; gap: 10px; flex: 1; }
  .n2 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr; }
  .n3 { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr 1fr; }
  .n4 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
  .cell {
    background: #fffdf8;
    border-radius: 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 8px;
  }
  .n3 .cell { flex-direction: row; justify-content: flex-start; gap: 16px; padding: 0 22px; }
  .key { color: #b5523a; font-size: 18px; line-height: 1.2; }
  .n3 .key { width: 132px; text-align: left; font-size: 22px; flex: none; }
  .word { margin-top: 4px; font-size: 32px; line-height: 1.2; }
  .word.long { font-size: 24px; }
  .n3 .word { margin-top: 0; font-size: 28px; }
  .read { margin-top: 4px; color: #5c5148; font-size: 16px; }
  .n3 .read { margin-top: 0; margin-left: auto; font-size: 18px; }
  .foot {
    margin-top: 14px;
    color: #5c5148;
    font-size: 16px;
    line-height: 1.45;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="bar"></div>
    <div class="top"><div class="kicker">${card.kicker}</div><div class="index">${index} / ${cards.length}</div></div>
    <h1>${card.headline}</h1>
    <div class="grid n${n}">${cells}</div>
    <div class="foot">${card.caption}</div>
  </div>
</body>
</html>`;
}

const port = 9344;
const chrome = spawn(
  "google-chrome",
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    `--remote-debugging-port=${port}`,
    "--user-data-dir=/tmp/chrome-reading-cards",
    "about:blank",
  ],
  { stdio: "ignore" },
);

try {
  let version;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
      break;
    } catch {
      await delay(200);
    }
  }
  if (!version) throw new Error("chrome did not start");

  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve);
    ws.addEventListener("error", reject);
  });
  let id = 0;
  const pending = new Map();
  function send(method, params = {}, sessionId) {
    const messageId = ++id;
    const payload = { id: messageId, method, params };
    if (sessionId) payload.sessionId = sessionId;
    ws.send(JSON.stringify(payload));
    return new Promise((resolve, reject) => pending.set(messageId, { resolve, reject }));
  }
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
    }
  });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send(
    "Emulation.setDeviceMetricsOverride",
    { width: 480, height: 640, deviceScaleFactor: 1, mobile: true },
    sessionId,
  );

  const docsDir = "docs/汉字卡片";
  const publicDir = "public/reading-cards";
  mkdirSync(docsDir, { recursive: true });
  mkdirSync(publicDir, { recursive: true });

  for (let index = 0; index < cards.length; index += 1) {
    const card = cards[index];
    const page = html(card, String(index + 1).padStart(2, "0"));
    await send(
      "Page.navigate",
      { url: `data:text/html;charset=utf-8,${encodeURIComponent(page)}` },
      sessionId,
    );
    await delay(80);
    await send(
      "Runtime.evaluate",
      { expression: "document.fonts.ready", awaitPromise: true },
      sessionId,
    );
    const shot = await send(
      "Page.captureScreenshot",
      { format: "png", clip: { x: 0, y: 0, width: 480, height: 640, scale: 2 } },
      sessionId,
    );
    const bytes = Buffer.from(shot.data, "base64");
    const docsPath = `${docsDir}/${card.file}`;
    writeFileSync(docsPath, bytes);
    copyFileSync(docsPath, `${publicDir}/${card.file}`);
    process.stdout.write(`${card.file} ${bytes.length}\n`);
  }
  ws.close();

  const manifest = cards.map(({ file, title, caption }) => ({ file, title, caption }));
  writeFileSync(
    "src/lib/reading-bits.ts",
    `export type ReadingBit = {\n  file: string;\n  title: string;\n  caption: string;\n};\n\nexport const readingBits: ReadingBit[] = ${JSON.stringify(manifest, null, 2)};\n`,
  );
} finally {
  chrome.kill("SIGTERM");
}

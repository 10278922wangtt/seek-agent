import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const cards = [
  card("怎么问", "问数量", "先选量词，再把数字换成何。", [
    ["いくつ", "几个", "いくつ"],
    ["いくら", "多少钱", "いくら"],
    ["何人", "几个人", "なんにん"],
    ["何枚", "几张", "なんまい"],
  ]),
  card("つ一二三四", "通用", "小东西、说不出量词时用。", [
    ["一つ", "一个", "ひとつ"],
    ["二つ", "两个", "ふたつ"],
    ["三つ", "三个", "みっつ"],
    ["四つ", "四个", "よっつ"],
  ]),
  card("つ五到八", "通用", "五到八也是固定读音。", [
    ["五つ", "五个", "いつつ"],
    ["六つ", "六个", "むっつ"],
    ["七つ", "七个", "ななつ"],
    ["八つ", "八个", "やっつ"],
  ]),
  card("つ九和十", "通用", "十一个起改说十一個。", [
    ["九つ", "九个", "ここのつ"],
    ["十", "十个", "とお"],
    ["十一個", "十一个", "じゅういっこ"],
  ], "十个是とお。十一個读じゅういっこ。"),
  card("人", "人数", "一人、二人不按いちにん、ににん说。", [
    ["一人", "一个人", "ひとり"],
    ["二人", "两个人", "ふたり"],
    ["四人", "四个人", "よにん"],
    ["何人", "几个人", "なんにん"],
  ]),
  card("枚", "平的", "纸、票、盘子、衬衫、照片。", [
    ["一枚", "一张", "いちまい"],
    ["二枚", "两张", "にまい"],
    ["何枚", "几张", "なんまい"],
  ]),
  card("本", "细长", "笔、瓶子、伞。六本ろっぽん，八本はっぽん。", [
    ["一本", "一根", "いっぽん"],
    ["三本", "三根", "さんぼん"],
    ["十本", "十根", "じゅっぽん"],
    ["何本", "几根", "なんぼん"],
  ]),
  card("冊", "书", "一、八、十要变音。", [
    ["一冊", "一本", "いっさつ"],
    ["八冊", "八本", "はっさつ"],
    ["十冊", "十本", "じゅっさつ"],
    ["何冊", "几本", "なんさつ"],
  ]),
  card("匹", "小动物", "六匹ろっぴき，八匹はっぴき，十匹じゅっぴき。", [
    ["一匹", "一只", "いっぴき"],
    ["二匹", "两只", "にひき"],
    ["三匹", "三只", "さんびき"],
    ["何匹", "几只", "なんびき"],
  ]),
  card("杯", "杯碗", "六杯ろっぱい，八杯はっぱい，十杯じゅっぱい。", [
    ["一杯", "一杯", "いっぱい"],
    ["二杯", "两杯", "にはい"],
    ["三杯", "三杯", "さんばい"],
    ["何杯", "几杯", "なんばい"],
  ]),
  card("回・階", "次数、楼", "三楼的階读がい。问几楼仍说なんかい。", [
    ["一回", "一次", "いっかい"],
    ["三階", "三楼", "さんがい"],
    ["何回", "几次", "なんかい"],
    ["何階", "几楼", "なんかい"],
  ]),
  card("個", "小件", "二個にこ，三個さんこ，中间不改音。", [
    ["一個", "一个", "いっこ"],
    ["六個", "六个", "ろっこ"],
    ["八個", "八个", "はっこ"],
    ["十個", "十个", "じゅっこ"],
  ]),
  card("分", "分钟", "足够的十分读じゅうぶん，是另一个词。", [
    ["一分", "一分钟", "いっぷん"],
    ["二分", "两分钟", "にふん"],
    ["三分", "三分钟", "さんぷん"],
    ["十分", "十分钟", "じゅっぷん"],
  ]),
  card("日一二三四", "日期", "带四的日期，四读よっ。", [
    ["一日", "一号", "ついたち"],
    ["二日", "二号", "ふつか"],
    ["三日", "三号", "みっか"],
    ["四日", "四号", "よっか"],
  ]),
  card("日五六七", "日期", "六日、七日不按むっ、ななつ来推。", [
    ["五日", "五号", "いつか"],
    ["六日", "六号", "むいか"],
    ["七日", "七号", "なのか"],
  ]),
  card("日八到二十", "日期", "二十日是はつか。十四日是じゅうよっか。", [
    ["八日", "八号", "ようか"],
    ["九日", "九号", "ここのか"],
    ["十日", "十号", "とおか"],
    ["二十日", "二十号", "はつか"],
  ]),
  card("时刻", "钟点", "四点よじ，七点しちじ，九点くじ。", [
    ["四時", "四点", "よじ"],
    ["七時", "七点", "しちじ"],
    ["九時", "九点", "くじ"],
    ["何時", "几点", "なんじ"],
  ]),
  card("岁", "年龄", "二十岁是はたち。问法なんさい。", [
    ["一歳", "一岁", "いっさい"],
    ["八歳", "八岁", "はっさい"],
    ["十歳", "十岁", "じゅっさい"],
    ["二十歳", "二十岁", "はたち"],
  ]),
  card("百", "钱", "一百说ひゃく，前面不加いち。问价钱用いくら。", [
    ["百", "一百", "ひゃく"],
    ["三百", "三百", "さんびゃく"],
    ["六百", "六百", "ろっぴゃく"],
    ["八百", "八百", "はっぴゃく"],
  ]),
  card("千", "钱", "一千说せん。三千的千变成ぜん。", [
    ["千", "一千", "せん"],
    ["三千", "三千", "さんぜん"],
    ["八千", "八千", "はっせん"],
    ["一万", "一万", "いちまん"],
  ]),
  card("多少", "程度", "多、少、少し在第九周的汉字里。", [
    ["多い", "多", "おおい"],
    ["少ない", "少", "すくない"],
    ["少し", "一点儿", "すこし"],
    ["たくさん", "很多", "たくさん"],
  ]),
  card("全部", "范围", "あまり后面接否定：あまり高くない。", [
    ["全部", "全部", "ぜんぶ"],
    ["半分", "一半", "はんぶん"],
    ["ほとんど", "几乎都", "ほとんど"],
    ["あまり", "不太", "あまり"],
  ]),
  card("大约", "大约", "三時間ぐらい、約三時間、三時間ほど。", [
    ["ぐらい", "接在后面", "ぐらい"],
    ["約", "放在前面", "やく"],
    ["ほど", "接在后面", "ほど"],
  ]),
  card("台", "机器、车", "一台不说いっだい。", [
    ["一台", "一台", "いちだい"],
    ["何台", "几台", "なんだい"],
  ]),
];

function card(slug, kicker, caption, rows, foot = caption) {
  return {
    slug,
    kicker,
    headline: slug,
    title: slug,
    caption: foot,
    items: rows.map(([word, mean, read]) => ({ word, mean, read })),
  };
}

function html(item, index) {
  const n = item.items.length;
  const cells = item.items
    .map((entry) => {
      const long = entry.word.length >= 5 ? " long" : "";
      return `<div class="cell"><div class="word${long}">${entry.word}</div><div class="mean">${entry.mean}</div><div class="read">${entry.read}</div></div>`;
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
    width: 480px; height: 640px; padding: 26px 22px 22px;
    display: flex; flex-direction: column;
  }
  .bar { height: 6px; width: 72px; background: #314e7a; border-radius: 99px; }
  .top { display: flex; justify-content: space-between; align-items: baseline; margin-top: 16px; }
  .kicker { color: #b5523a; font-size: 14px; letter-spacing: 0.12em; }
  .index { color: #8d7f70; font-size: 14px; }
  h1 { margin: 6px 0 0; color: #314e7a; font-size: 40px; font-weight: 600; line-height: 1.15; }
  .grid { margin-top: 16px; display: grid; gap: 10px; flex: 1; }
  .n2 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr; }
  .n3 { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr 1fr; }
  .n4 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
  .cell {
    background: #fffdf8; border-radius: 18px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 8px;
  }
  .n3 .cell { flex-direction: row; justify-content: flex-start; gap: 14px; padding: 0 22px; }
  .word { font-size: 32px; line-height: 1.2; }
  .word.long { font-size: 22px; }
  .n3 .word { width: 168px; text-align: left; flex: none; font-size: 26px; }
  .n3 .word.long { font-size: 20px; }
  .mean { margin-top: 6px; color: #b5523a; font-size: 18px; white-space: nowrap; }
  .n3 .mean { margin-top: 0; font-size: 18px; }
  .read { margin-top: 4px; color: #5c5148; font-size: 16px; white-space: nowrap; }
  .n3 .read { margin-top: 0; margin-left: auto; font-size: 16px; }
  .foot { margin-top: 14px; color: #5c5148; font-size: 16px; line-height: 1.45; }
</style>
</head>
<body>
  <div class="card">
    <div class="bar"></div>
    <div class="top"><div class="kicker">${item.kicker}</div><div class="index">${index} / ${cards.length}</div></div>
    <h1>${item.headline}</h1>
    <div class="grid n${n}">${cells}</div>
    <div class="foot">${item.caption}</div>
  </div>
</body>
</html>`;
}

const numbered = cards.map((item, index) => ({
  ...item,
  file: `${String(index + 1).padStart(2, "0")}-${item.slug}.png`,
}));

const port = 9346;
const chrome = spawn(
  "google-chrome",
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    `--remote-debugging-port=${port}`,
    "--user-data-dir=/tmp/chrome-quantity",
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
  const docsDir = "docs/数量卡片";
  const publicDir = "public/quantity-cards";
  mkdirSync(docsDir, { recursive: true });
  mkdirSync(publicDir, { recursive: true });
  for (let index = 0; index < numbered.length; index += 1) {
    const item = numbered[index];
    const page = html(item, String(index + 1).padStart(2, "0"));
    await send(
      "Page.navigate",
      { url: `data:text/html;charset=utf-8,${encodeURIComponent(page)}` },
      sessionId,
    );
    await delay(50);
    await send("Runtime.evaluate", { expression: "document.fonts.ready", awaitPromise: true }, sessionId);
    const shot = await send(
      "Page.captureScreenshot",
      { format: "png", clip: { x: 0, y: 0, width: 480, height: 640, scale: 2 } },
      sessionId,
    );
    const bytes = Buffer.from(shot.data, "base64");
    const docsPath = `${docsDir}/${item.file}`;
    writeFileSync(docsPath, bytes);
    copyFileSync(docsPath, `${publicDir}/${item.file}`);
    process.stdout.write(`${item.file} ${bytes.length}\n`);
  }
  ws.close();
  const manifest = numbered.map(({ file, title, caption }) => ({ file, title, caption }));
  writeFileSync(
    "src/lib/quantity-bits.ts",
    `export type QuantityBit = {\n  file: string;\n  title: string;\n  caption: string;\n};\n\nexport const quantityBits: QuantityBit[] = ${JSON.stringify(manifest, null, 2)};\n`,
  );
} finally {
  chrome.kill("SIGTERM");
}

import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const cards = [
  card("あう", "手帖外常混", "见面和「对上」写成同一个音。", [
    ["会う", "见面", "あう"],
    ["合う", "合适、对上", "あう"],
  ]),
  card("あく", "自动词", "门自己开了，和空出来，都读あく。", [
    ["開く", "开了", "あく"],
    ["空く", "空出来", "あく"],
  ], "人打开门是開ける，读あける。人少了的空く读すく。"),
  card("あつい", "三个意思", "假名都是あつい，意思看汉字。", [
    ["暑い", "天热", "あつい"],
    ["熱い", "烫", "あつい"],
    ["厚い", "厚", "あつい"],
  ]),
  card("あめ", "雨和糖", "假名都是あめ。", [
    ["雨", "雨", "あめ"],
    ["飴", "糖", "あめ"],
  ]),
  card("いじょう", "以上和异常", "假名都是いじょう。", [
    ["以上", "以上", "いじょう"],
    ["異常", "异常", "いじょう"],
  ]),
  card("かえる", "一类和二类", "辞书形一样。て形不一样。", [
    ["帰る", "回去", "かえる"],
    ["変える", "改变", "かえる"],
  ], "回去是帰って。改变是変えて。"),
  card("かがく", "科学和化学", "只差第二个字。", [
    ["科学", "科学", "かがく"],
    ["化学", "化学", "かがく"],
  ]),
  card("かみ", "三个かみ", "假名都是かみ，意思看汉字。", [
    ["紙", "纸", "かみ"],
    ["髪", "头发", "かみ"],
    ["神", "神", "かみ"],
  ]),
  card("きかい", "手帖里", "N4 的机器，N3 的机会。", [
    ["機械", "机器", "きかい"],
    ["機会", "机会", "きかい"],
  ]),
  card("きかん", "期间和机关", "假名都是きかん。", [
    ["期間", "期间", "きかん"],
    ["機関", "机关、引擎", "きかん"],
  ]),
  card("きく", "听和奏效", "假名都是きく。", [
    ["聞く", "听、问", "きく"],
    ["効く", "有效", "きく"],
  ]),
  card("きる", "一类和二类", "辞书形一样。て形不一样。", [
    ["切る", "切开", "きる"],
    ["着る", "穿上", "きる"],
  ], "切开是切って。穿上是着て。"),
  card("こうか", "效果和价钱", "假名都是こうか。", [
    ["効果", "效果", "こうか"],
    ["高価", "贵", "こうか"],
  ]),
  card("こうじょう", "工厂和提高", "假名都是こうじょう。", [
    ["工場", "工厂", "こうじょう"],
    ["向上", "提高", "こうじょう"],
  ]),
  card("しりつ", "私立和市立", "听的时候要看是哪一个字。", [
    ["私立", "私立", "しりつ"],
    ["市立", "市立", "しりつ"],
  ]),
  card("じしん", "手帖里", "自信在第五周。地震在第三周的句子里。", [
    ["自信", "自信", "じしん"],
    ["地震", "地震", "じしん"],
    ["自身", "自己本人", "じしん"],
  ]),
  card("せいさく", "手帖里", "政策在汉字卡上。制作是做出来。", [
    ["政策", "政策", "せいさく"],
    ["制作", "制作", "せいさく"],
  ]),
  card("てんき", "手帖里", "天气，和转机。", [
    ["天気", "天气", "てんき"],
    ["転機", "转机", "てんき"],
  ]),
  card("とる", "拿和拍照", "假名都是とる。", [
    ["取る", "拿、取得", "とる"],
    ["撮る", "拍照", "とる"],
  ]),
  card("なおす", "改和治", "假名都是なおす。", [
    ["直す", "改正", "なおす"],
    ["治す", "治好", "なおす"],
  ]),
  card("はし", "桥和筷子", "假名都是はし。", [
    ["橋", "桥", "はし"],
    ["箸", "筷子", "はし"],
  ]),
  card("はな", "花和鼻子", "花在手帖第一批词里。", [
    ["花", "花", "はな"],
    ["鼻", "鼻子", "はな"],
  ]),
  card("はやい", "早和快", "时间用早。速度用速。", [
    ["早い", "时间早", "はやい"],
    ["速い", "速度快", "はやい"],
  ]),
  card("みる", "看和诊疗", "假名都是みる。", [
    ["見る", "看", "みる"],
    ["診る", "诊疗", "みる"],
  ]),
];

function card(reading, kicker, caption, rows, foot = caption) {
  return {
    file: `${reading}.png`,
    title: reading,
    kicker,
    headline: reading,
    caption: foot,
    items: rows.map(([word, mean, read]) => ({ word, mean, read })),
  };
}

function html(item, index) {
  const n = item.items.length;
  const cells = item.items
    .map((entry) => {
      const long = entry.word.length >= 4 ? " long" : "";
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
    width: 480px;
    height: 640px;
    padding: 26px 22px 22px;
    display: flex;
    flex-direction: column;
  }
  .bar { height: 6px; width: 72px; background: #314e7a; border-radius: 99px; }
  .top { display: flex; justify-content: space-between; align-items: baseline; margin-top: 16px; }
  .kicker { color: #b5523a; font-size: 14px; letter-spacing: 0.12em; }
  .index { color: #8d7f70; font-size: 14px; }
  h1 { margin: 6px 0 0; color: #314e7a; font-size: 54px; font-weight: 600; line-height: 1.05; }
  .grid { margin-top: 16px; display: grid; gap: 10px; flex: 1; }
  .n2 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr; }
  .n3 { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr 1fr; }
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
  .n3 .cell { flex-direction: row; justify-content: flex-start; gap: 18px; padding: 0 28px; }
  .word { font-size: 40px; line-height: 1.15; }
  .word.long { font-size: 32px; }
  .n3 .word { width: 132px; text-align: left; flex: none; font-size: 36px; }
  .mean { margin-top: 8px; color: #b5523a; font-size: 20px; }
  .n3 .mean { margin-top: 0; font-size: 22px; }
  .read { margin-top: 6px; color: #5c5148; font-size: 18px; }
  .n3 .read { margin-top: 0; margin-left: auto; font-size: 20px; }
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
  file: `${String(index + 1).padStart(2, "0")}-${item.file}`,
}));

const port = 9345;
const chrome = spawn(
  "google-chrome",
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    `--remote-debugging-port=${port}`,
    "--user-data-dir=/tmp/chrome-same-sound",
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
  const docsDir = "docs/同音卡片";
  const publicDir = "public/same-cards";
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
    await delay(60);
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
    "src/lib/same-sound-bits.ts",
    `export type SameSoundBit = {\n  file: string;\n  title: string;\n  caption: string;\n};\n\nexport const sameSoundBits: SameSoundBit[] = ${JSON.stringify(manifest, null, 2)};\n`,
  );
} finally {
  chrome.kill("SIGTERM");
}

import Link from "next/link";

const STEPS = [
  {
    title: "1. 申请 DeepSeek API Key",
    body: "打开 DeepSeek 开放平台，创建 API Key。密钥只放在服务端环境变量 DEEPSEEK_API_KEY，不要写进前端代码或提交到 Git。",
  },
  {
    title: "2. 本地启动",
    body: "在项目根目录执行 npm install，再 npm run dev。浏览器打开终端打印的地址（默认端口 3847）。没有密钥时会自动进入演示模式。",
  },
  {
    title: "3. 绑定真实密钥",
    body: "本地可 export DEEPSEEK_API_KEY=你的密钥 后重启。发布版在 Grok Build / Cursor 的 Secrets 里绑定同名变量。可选 DEEPSEEK_MODEL（默认 deepseek-flash）与 DEEPSEEK_BASE_URL。",
  },
  {
    title: "4. 对话与观察工具",
    body: "在首页提问。助手气泡下方可展开「工具轨迹」，看到模型请求了哪个函数、参数与返回值。这就是 Agent 与普通聊天的区别。",
  },
  {
    title: "5. 命令行试用",
    body: 'npm run agent -- "现在几点"。同样支持演示模式与真实模式，适合快速验证密钥是否生效。',
  },
];

const FLOW = [
  "用户消息进入 POST /api/chat",
  "runAgent 组装 system + 历史 messages",
  "调用 DeepSeek chat.completions（带 tools）",
  "若有 tool_calls：本地执行 → role=tool 回填 → 再请求模型",
  "直到模型给出最终文本，返回 reply + traces",
];

export default function GuidePage() {
  return (
    <main className="relative mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/" className="font-mono text-xs tracking-[0.18em] text-sea uppercase">
        ← 返回对话
      </Link>
      <h1 className="font-display mt-6 text-4xl tracking-tight text-ink sm:text-5xl">
        操作说明
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">
        本项目是一个最小可用的 DeepSeek Agent：用 OpenAI 兼容 SDK 连上 DeepSeek，并在服务端完成工具调用循环。
      </p>

      <section className="mt-10 space-y-5">
        {STEPS.map((step) => (
          <article
            key={step.title}
            className="rounded-[24px] border border-[var(--line)] bg-white/60 px-5 py-4 backdrop-blur"
          >
            <h2 className="font-display text-2xl text-ink">{step.title}</h2>
            <p className="mt-2 leading-7 text-ink-soft">{step.body}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 rounded-[24px] border border-[var(--line)] bg-paper-deep/70 px-5 py-5">
        <h2 className="font-display text-2xl text-ink">请求怎么走</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-ink-soft">
          {FLOW.map((item) => (
            <li key={item} className="leading-7">
              {item}
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10 rounded-[24px] border border-[var(--line)] bg-white/60 px-5 py-5">
        <h2 className="font-display text-2xl text-ink">内置工具</h2>
        <ul className="mt-4 space-y-2 text-ink-soft">
          <li>
            <code className="font-mono text-sea">get_current_time</code> — 当前时间
          </li>
          <li>
            <code className="font-mono text-sea">calculator</code> — 安全四则运算
          </li>
          <li>
            <code className="font-mono text-sea">save_note / read_note</code> — 进程内短笔记
          </li>
          <li>
            <code className="font-mono text-sea">knowledge_search</code> — 内置 DeepSeek/Agent 说明检索
          </li>
        </ul>
      </section>

      <p className="mt-10 text-sm text-ink-soft">
        更完整的代码级说明见仓库根目录 README.md 与 docs/如何连接 DeepSeek.md。
      </p>
    </main>
  );
}

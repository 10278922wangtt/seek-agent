"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Bot, Sparkles, Wrench } from "lucide-react";

type Role = "user" | "assistant";

type ToolTrace = {
  id: string;
  name: string;
  arguments: string;
  result: unknown;
};

type UiMessage = {
  id: string;
  role: Role;
  content: string;
  traces?: ToolTrace[];
  meta?: string;
};

type StatusPayload = {
  mode: "live" | "demo";
  model: string;
};

const SUGGESTIONS = [
  "现在几点？",
  "计算 (128 + 64) / 8",
  "DeepSeek 的 API 怎么连？",
  "帮我记下 key=todo 内容=今晚读操作说明",
];

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ChatApp() {
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "我是 DeepSeek Agent。你可以问时间、做计算、检索 DeepSeek/Agent 说明，或让我把短笔记存到内存里。未配置密钥时会跑演示模式。",
    },
  ]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<StatusPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/chat")
      .then((r) => r.json())
      .then((data: StatusPayload) => setStatus(data))
      .catch(() => setStatus({ mode: "demo", model: "unknown" }));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  const modeLabel = useMemo(() => {
    if (!status) return "检测中…";
    return status.mode === "live"
      ? `真实模式 · ${status.model}`
      : "演示模式 · 未绑定 DEEPSEEK_API_KEY";
  }, [status]);

  function send(text: string) {
    const content = text.trim();
    if (!content || pending) return;

    const nextMessages: UiMessage[] = [
      ...messages,
      { id: uid(), role: "user", content },
    ];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setPending(true);

    void (async () => {
      try {
        const history = nextMessages
          .filter((m) => m.id !== "welcome")
          .map(({ role, content: c }) => ({ role, content: c }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "请求失败");
        }
        setStatus({ mode: data.mode, model: data.model });
        setMessages((prev) => [
          ...prev,
          {
            id: uid(),
            role: "assistant",
            content: data.reply as string,
            traces: (data.traces as ToolTrace[]) || [],
            meta: `${data.mode} · ${data.model} · ${data.turns} 轮`,
          },
        ]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "发送失败");
      } finally {
        setPending(false);
      }
    })();
  }

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pb-8 pt-10 sm:px-6">
      <header className="rise-in mb-8">
        <p className="mb-3 font-mono text-xs tracking-[0.22em] text-sea uppercase">
          DeepSeek Agent
        </p>
        <h1 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
          会调用工具的
          <span className="text-sea"> DeepSeek </span>
          对话代理
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
          服务端用 OpenAI 兼容协议连接 DeepSeek，自动跑 tool-call 循环。左侧看回答，下方展开工具轨迹。
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/50 px-3 py-1.5 text-sm text-ink-soft backdrop-blur">
          <span
            className={`h-2 w-2 rounded-full ${
              status?.mode === "live" ? "bg-sea-bright" : "bg-sand"
            }`}
          />
          {modeLabel}
        </div>
      </header>

      <section className="rise-in flex min-h-0 flex-1 flex-col rounded-[28px] border border-[var(--line)] bg-white/55 shadow-[0_30px_80px_rgba(20,34,28,0.08)] backdrop-blur-md">
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.map((message) => (
            <article
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-sea text-paper">
                  <Bot size={18} />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-3xl px-4 py-3 text-[15px] leading-7 whitespace-pre-wrap ${
                  message.role === "user"
                    ? "bg-ink text-paper"
                    : "bg-paper-deep/80 text-ink"
                }`}
              >
                {message.content}
                {message.meta && (
                  <p className="mt-2 font-mono text-[11px] tracking-wide text-ink-soft/80">
                    {message.meta}
                  </p>
                )}
                {!!message.traces?.length && (
                  <details className="mt-3 rounded-2xl border border-[var(--line)] bg-white/60 px-3 py-2">
                    <summary className="cursor-pointer list-none font-mono text-xs text-sea">
                      <span className="inline-flex items-center gap-1.5">
                        <Wrench size={13} /> 工具轨迹（{message.traces.length}）
                      </span>
                    </summary>
                    <ul className="mt-2 space-y-2">
                      {message.traces.map((trace) => (
                        <li
                          key={trace.id}
                          className="rounded-xl bg-paper px-3 py-2 font-mono text-[11px] leading-5 text-ink-soft"
                        >
                          <div className="text-ink">{trace.name}</div>
                          <div>args: {trace.arguments}</div>
                          <div>result: {JSON.stringify(trace.result)}</div>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            </article>
          ))}

          {pending && (
            <div className="flex items-center gap-3 text-ink-soft">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sea/10 text-sea">
                <Sparkles size={16} />
              </div>
              <div className="flex gap-1.5 rounded-full bg-paper-deep/80 px-3 py-2">
                <span className="typing-dot h-2 w-2 rounded-full bg-sea" />
                <span className="typing-dot h-2 w-2 rounded-full bg-sea" />
                <span className="typing-dot h-2 w-2 rounded-full bg-sea" />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-[var(--line)] px-4 py-4 sm:px-6">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => send(item)}
                disabled={pending}
                className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1.5 text-left text-xs text-ink-soft transition hover:border-sea/40 hover:text-sea disabled:opacity-50"
              >
                {item}
              </button>
            ))}
          </div>

          {error && (
            <p className="mb-3 rounded-2xl bg-danger/10 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}

          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={2}
              placeholder="输入问题，Enter 发送，Shift+Enter 换行"
              className="min-h-[72px] flex-1 resize-none rounded-3xl border border-[var(--line)] bg-white/80 px-4 py-3 text-[15px] text-ink outline-none ring-sea/30 placeholder:text-ink-soft/60 focus:ring-2"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sea text-paper transition hover:bg-sea-bright disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="发送"
            >
              <ArrowUp size={20} />
            </button>
          </form>
        </div>
      </section>

      <p className="mt-6 text-center text-sm text-ink-soft">
        详细原理与操作步骤见仓库 README 与{" "}
        <a className="text-sea underline-offset-2 hover:underline" href="/guide">
          /guide
        </a>
        。
      </p>
    </div>
  );
}

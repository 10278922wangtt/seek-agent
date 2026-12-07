const SUGGESTIONS = [
  "现在几点？",
  "计算 (128 + 64) / 8",
  "DeepSeek 的 API 怎么连？",
  "帮我记下 key=todo 内容=今晚读操作说明",
];

const messagesEl = document.getElementById("chat-messages");
const suggestionsEl = document.getElementById("suggestions");
const form = document.getElementById("chat-form");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send-btn");
const errorEl = document.getElementById("error");
const statusLabel = document.getElementById("status-label");
const statusDot = document.getElementById("status-dot");

/** @type {{ id: string; role: 'user'|'assistant'; content: string; traces?: any[]; meta?: string }[]} */
let messages = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "我是 DeepSeek Agent。你可以问时间、做计算、检索 DeepSeek/Agent 说明，或让我把短笔记存到内存里。未配置密钥时会跑演示模式。",
  },
];

let pending = false;

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function setStatus(data) {
  const live = data?.mode === "live";
  statusDot.classList.toggle("live", live);
  statusLabel.textContent = live
    ? `真实模式 · ${data.model}`
    : "演示模式 · 未绑定 DEEPSEEK_API_KEY";
}

function showError(text) {
  if (!text) {
    errorEl.hidden = true;
    errorEl.textContent = "";
    return;
  }
  errorEl.hidden = false;
  errorEl.textContent = text;
}

function renderMessages() {
  messagesEl.innerHTML = "";
  for (const message of messages) {
    const row = document.createElement("article");
    row.className = `msg-row ${message.role}`;

    if (message.role === "assistant") {
      const icon = document.createElement("div");
      icon.className = "bot-icon";
      icon.textContent = "🤖";
      row.appendChild(icon);
    }

    const bubble = document.createElement("div");
    bubble.className = `bubble ${message.role}`;
    bubble.textContent = message.content;

    if (message.meta) {
      const meta = document.createElement("p");
      meta.className = "msg-meta";
      meta.textContent = message.meta;
      bubble.appendChild(meta);
    }

    if (message.traces?.length) {
      const details = document.createElement("details");
      details.className = "traces";
      const summary = document.createElement("summary");
      summary.textContent = `🔧 工具轨迹（${message.traces.length}）`;
      details.appendChild(summary);
      const ul = document.createElement("ul");
      for (const trace of message.traces) {
        const li = document.createElement("li");
        li.innerHTML = `<div class="name">${escapeHtml(trace.name)}</div>
          <div>args: ${escapeHtml(trace.arguments)}</div>
          <div>result: ${escapeHtml(JSON.stringify(trace.result))}</div>`;
        ul.appendChild(li);
      }
      details.appendChild(ul);
      bubble.appendChild(details);
    }

    row.appendChild(bubble);
    messagesEl.appendChild(row);
  }

  if (pending) {
    const typing = document.createElement("div");
    typing.className = "typing";
    typing.innerHTML = `<div class="bot-icon">✨</div>
      <div class="typing-dots"><span></span><span></span><span></span></div>`;
    messagesEl.appendChild(typing);
  }

  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderSuggestions() {
  suggestionsEl.innerHTML = "";
  for (const item of SUGGESTIONS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = item;
    btn.disabled = pending;
    btn.addEventListener("click", () => send(item));
    suggestionsEl.appendChild(btn);
  }
}

async function send(text) {
  const content = text.trim();
  if (!content || pending) return;

  messages = [...messages, { id: uid(), role: "user", content }];
  input.value = "";
  showError(null);
  pending = true;
  sendBtn.disabled = true;
  renderMessages();
  renderSuggestions();

  try {
    const history = messages
      .filter((m) => m.id !== "welcome")
      .map(({ role, content: c }) => ({ role, content: c }));

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || data.error || "请求失败");
    }
    setStatus({ mode: data.mode, model: data.model });
    messages = [
      ...messages,
      {
        id: uid(),
        role: "assistant",
        content: data.reply,
        traces: data.traces || [],
        meta: `${data.mode} · ${data.model} · ${data.turns} 轮`,
      },
    ];
  } catch (err) {
    showError(err instanceof Error ? err.message : "发送失败");
  } finally {
    pending = false;
    sendBtn.disabled = !input.value.trim();
    renderMessages();
    renderSuggestions();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  send(input.value);
});

input.addEventListener("input", () => {
  sendBtn.disabled = pending || !input.value.trim();
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    send(input.value);
  }
});

fetch("/api/chat")
  .then((r) => r.json())
  .then((data) => setStatus(data))
  .catch(() => setStatus({ mode: "demo", model: "unknown" }));

renderMessages();
renderSuggestions();
# DeepSeek Agent

一个可连接 **DeepSeek** 的工具调用 Agent：网页对话 + 命令行 + 服务端 tool-call 循环。没有 API Key 时自动进入**演示模式**，方便先看清流程再接真模型。

## 它做什么

- 用 OpenAI 兼容 SDK 调用 DeepSeek（`baseURL=https://api.deepseek.com`）
- 模型可选择调用本地工具：时间、计算器、短笔记、知识检索
- 返回最终回答，并附带工具轨迹（函数名、参数、结果）
- 提供中文操作页 `/guide`

## 快速开始

```bash
npm install
npm run dev
```

默认端口 **3847**。打开终端里的本地地址即可对话。

命令行：

```bash
npm run agent -- "现在几点"
npm run agent -- "计算 (25+15)/4"
```

## 连接真实 DeepSeek

1. 在 [DeepSeek 开放平台](https://platform.deepseek.com/) 申请 API Key  
2. 设置环境变量后重启：

```bash
export DEEPSEEK_API_KEY="你的密钥"
# 可选
export DEEPSEEK_MODEL="deepseek-flash"   # 或 deepseek-v4-pro
export DEEPSEEK_BASE_URL="https://api.deepseek.com"
npm run dev
```

页面顶部状态会从「演示模式」变为「真实模式」。

> 密钥只放服务端。不要用 `NEXT_PUBLIC_` 前缀，不要提交 `.env`。

发布到 Grok Build 时，在 Secrets 中绑定 `DEEPSEEK_API_KEY`（建议应用可见性选 **private**，避免他人消耗你的额度）。

## Agent 如何运作（核心）

```text
用户消息
  → POST /api/chat
  → runAgent()
      1. 组装 system prompt + 历史
      2. chat.completions.create({ model, messages, tools })
      3. 若返回 tool_calls：
           本地执行工具
           追加 { role: "tool", tool_call_id, content }
           回到步骤 2
      4. 无 tool_calls 时，把最终 content 作为 reply
  → 前端展示 reply + traces
```

对应代码：

| 文件 | 职责 |
| --- | --- |
| `src/lib/tools.ts` | 工具定义与执行 |
| `src/lib/agent.ts` | DeepSeek 客户端与 tool 循环 / 演示模式 |
| `src/app/api/chat/route.ts` | HTTP API、限流 |
| `src/components/chat/ChatApp.tsx` | 对话 UI |
| `scripts/cli-agent.ts` | 命令行入口 |
| `docs/如何连接 DeepSeek.md` | 更细的原理与排错 |

## 内置工具

| 工具 | 用途 |
| --- | --- |
| `get_current_time` | 当前时间 |
| `calculator` | 安全四则运算 |
| `save_note` / `read_note` | 进程内存短笔记 |
| `knowledge_search` | 内置 DeepSeek/Agent 说明检索 |

可在 `src/lib/tools.ts` 增加工具，并在 `SYSTEM_PROMPT` 里告诉模型何时使用。

## 生产构建

```bash
npm run build
npm run start
```

## 安全注意

- API Key 仅服务端读取
- `/api/chat` 有简单 IP 限流
- 计算器只允许数字与 `+ - * / ( )`
- 笔记存在进程内存，重启即清空；多实例不共享

更完整的操作步骤见 [/guide](/guide) 与 [docs/如何连接 DeepSeek.md](docs/如何连接%20DeepSeek.md)。

# DeepSeek Agent

一个可连接 **DeepSeek** 的工具调用 Agent：网页对话 + 命令行 + 服务端 tool-call 循环（**Python / FastAPI**）。没有 API Key 时自动进入**演示模式**，方便先看清流程再接真模型。

## 它做什么

- 用 OpenAI 兼容 Python SDK 调用 DeepSeek（`base_url=https://api.deepseek.com`）
- 模型可选择调用本地工具：时间、计算器、短笔记、知识检索
- 返回最终回答，并附带工具轨迹（函数名、参数、结果）
- 提供中文操作页 `/guide`

## 快速开始

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e .
uvicorn seek_agent.main:app --host 127.0.0.1 --port 3847 --reload
```

默认端口 **3847**。打开 http://127.0.0.1:3847 即可对话。

命令行：

```bash
python -m seek_agent.cli "现在几点"
python -m seek_agent.cli "计算 (25+15)/4"
```

## 连接真实 DeepSeek

1. 在 [DeepSeek 开放平台](https://platform.deepseek.com/) 申请 API Key  
2. 设置环境变量后重启：

```bash
export DEEPSEEK_API_KEY="你的密钥"
# 可选
export DEEPSEEK_MODEL="deepseek-flash"   # 或 deepseek-v4-pro
export DEEPSEEK_BASE_URL="https://api.deepseek.com"
uvicorn seek_agent.main:app --host 127.0.0.1 --port 3847
```

页面顶部状态会从「演示模式」变为「真实模式」。

> 密钥只放服务端。不要提交 `.env`。

发布到 Grok Build 时，在 Secrets 中绑定 `DEEPSEEK_API_KEY`（建议应用可见性选 **private**）。

## Agent 如何运作（核心）

```text
用户消息
  → POST /api/chat
  → run_agent()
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
| `seek_agent/tools.py` | 工具定义与执行 |
| `seek_agent/agent.py` | DeepSeek 客户端与 tool 循环 / 演示模式 |
| `seek_agent/main.py` | FastAPI HTTP API、限流、静态页 |
| `static/` | 对话 UI 与 `/guide` |
| `seek_agent/cli.py` | 命令行入口 |
| `docs/如何连接 DeepSeek.md` | 更细的原理与排错 |

## 内置工具

| 工具 | 用途 |
| --- | --- |
| `get_current_time` | 当前时间 |
| `calculator` | 安全四则运算 |
| `save_note` / `read_note` | 进程内存短笔记 |
| `knowledge_search` | 内置 DeepSeek/Agent 说明检索 |

可在 `seek_agent/tools.py` 增加工具，并在 `SYSTEM_PROMPT` 里告诉模型何时使用。

## 生产运行

```bash
pip install -e .
uvicorn seek_agent.main:app --host 0.0.0.0 --port 3847
```

## 安全注意

- API Key 仅服务端读取
- `/api/chat` 有简单 IP 限流
- 计算器只允许数字与 `+ - * / ( )`
- 笔记存在进程内存，重启即清空；多实例不共享

更完整的操作步骤见 [/guide](http://127.0.0.1:3847/guide) 与 [docs/如何连接 DeepSeek.md](docs/如何连接%20DeepSeek.md)。
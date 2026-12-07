# 如何连接 DeepSeek（详细）

## 1. 协议兼容性

DeepSeek Chat API 兼容 OpenAI 的 `chat.completions` 格式。因此可以用官方 `openai` Python SDK，只需改两处：

```python
from openai import AsyncOpenAI

client = AsyncOpenAI(
    api_key=os.environ["DEEPSEEK_API_KEY"],
    base_url="https://api.deepseek.com",
)
```

常用模型名：

- `deepseek-flash`（默认，偏快）
- `deepseek-v4-pro`（更强，费用更高）

本仓库通过 `DEEPSEEK_MODEL` 覆盖默认值。

## 2. 普通聊天 vs Agent

普通聊天：一轮请求，直接拿 `message.content`。

Agent：把**工具**交给模型。模型可以返回 `tool_calls` 而不是最终答案。你的代码负责：

1. 按 `tool_calls` 执行本地函数  
2. 把结果以 `role: "tool"` 写回 messages  
3. 再次请求模型  
4. 循环直到模型给出自然语言答案（或达到上限）

本仓库的实现在 `seek_agent/agent.py` 的 `while` 循环中，上限 `MAX_TURNS = 6`。

## 3. 工具长什么样

OpenAI / DeepSeek 期望的工具 schema 形如：

```json
{
  "type": "function",
  "function": {
    "name": "calculator",
    "description": "计算数学表达式",
    "parameters": {
      "type": "object",
      "properties": {
        "expression": { "type": "string" }
      },
      "required": ["expression"]
    }
  }
}
```

执行后回填：

```json
{
  "role": "tool",
  "tool_call_id": "call_xxx",
  "content": "{\"ok\":true,\"data\":{\"result\":42}}"
}
```

`content` 必须是字符串（通常是 JSON 文本）。

## 4. 端到端操作清单

### A. 只想先看界面（无需密钥）

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
uvicorn seek_agent.main:app --host 127.0.0.1 --port 3847
```

打开页面，点「现在几点」或「计算 …」。顶部显示演示模式；回答里会标明是本地模拟。

### B. 接上真实 DeepSeek

1. 申请 API Key  
2. 启动前导出：

```bash
export DEEPSEEK_API_KEY=sk-...
uvicorn seek_agent.main:app --host 127.0.0.1 --port 3847
```

3. 再问「现在几点」。顶部应变为真实模式，工具轨迹由模型决定是否调用。  
4. 命令行验证：

```bash
python -m seek_agent.cli "用工具算一下 19*3+7"
```

### C. 发布场景

1. 确保代码已 commit / push  
2. 用平台 Secrets 绑定 `DEEPSEEK_API_KEY`  
3. 建议将应用设为 **private**，避免陌生人刷你的付费接口  
4. 未绑定密钥时，线上仍可演示模式运行

## 5. 自己加一个工具

1. 在 `seek_agent/tools.py` 的 `agent_tools` 追加一项（`name` / `description` / `parameters` / `execute`）  
2. 在 `SYSTEM_PROMPT` 写清何时调用  
3. 重启后用自然语言触发，并在 UI 的「工具轨迹」里确认

## 6. 常见问题

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 一直演示模式 | 未读到 `DEEPSEEK_API_KEY` | 检查环境变量是否在**启动进程**里；改完需重启 |
| 502 / DeepSeek 错误 | Key 无效、欠费、模型名错误 | 核对 Key、余额、`DEEPSEEK_MODEL` |
| 模型不调工具 | 提示词不足或问题太泛 | 在问题里明确“用工具计算/查时间”，或加强 `SYSTEM_PROMPT` |
| 笔记读不到 | 换了进程 / 重启 / 多实例 | `save_note` 仅进程内存，属演示能力 |

## 7. 与 Cursor Agent SDK 的关系

Cursor 托管的 Agent SDK 目前主要走 Cursor 侧模型，**不能**把 `baseURL` 直接指到 DeepSeek。  
若目标是「代码里真正调用 DeepSeek 并跑工具循环」，用本仓库这种 OpenAI 兼容自建 Agent 是正确路径。
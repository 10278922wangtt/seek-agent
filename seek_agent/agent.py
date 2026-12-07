from __future__ import annotations

import json
import os
import re
from typing import Any, Literal, TypedDict

from openai import AsyncOpenAI

from seek_agent.tools import run_tool, tools_as_openai

SYSTEM_PROMPT = """你是 DeepSeek Agent，一个会调用工具完成任务的中文助手。

规则：
1. 需要精确时间时调用 get_current_time。
2. 需要算术时调用 calculator，不要心算复杂式子。
3. 用户要求记住/读取短笔记时用 save_note / read_note。
4. 询问 DeepSeek API、Agent 工具循环等概念时，可先 knowledge_search。
5. 工具结果返回后，用简洁中文总结给用户；需要时引用工具数据。
6. 不要编造工具没有返回的事实。"""

MAX_TURNS = 6
DEFAULT_MODEL = os.environ.get("DEEPSEEK_MODEL", "deepseek-flash")


class ChatMessage(TypedDict):
    role: Literal["user", "assistant", "system"]
    content: str


class ToolTrace(TypedDict):
    id: str
    name: str
    arguments: str
    result: Any


class AgentRunResult(TypedDict):
    reply: str
    mode: Literal["live", "demo"]
    model: str
    traces: list[ToolTrace]
    turns: int


def has_deepseek_key() -> bool:
    return bool(os.environ.get("DEEPSEEK_API_KEY", "").strip())


def _create_client() -> AsyncOpenAI:
    api_key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    if not api_key:
        raise ValueError("缺少 DEEPSEEK_API_KEY")
    return AsyncOpenAI(
        api_key=api_key,
        base_url=os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com"),
    )


async def _run_demo_agent(user_text: str) -> AgentRunResult:
    traces: list[ToolTrace] = []
    lower = user_text.lower()

    if re.search(r"时间|几点|now|time", lower):
        result = await run_tool("get_current_time", "{}")
        traces.append(
            {
                "id": "demo_time",
                "name": "get_current_time",
                "arguments": "{}",
                "result": result,
            }
        )
        locale = ""
        if result.get("ok") and isinstance(result.get("data"), dict):
            locale = str(result["data"].get("locale", ""))
        return {
            "reply": (
                f"（演示模式）当前时间：{locale or '已获取'}。\n"
                "这是本地模拟的工具调用；配置 DEEPSEEK_API_KEY 后由 DeepSeek 决定何时调用工具。"
            ),
            "mode": "demo",
            "model": "demo-local",
            "traces": traces,
            "turns": 1,
        }

    if re.search(r"计算|算一下|\d+\s*[+\-*/]", user_text):
        matched = re.search(r"[0-9+\-*/().\s]+", user_text)
        expression = (matched.group(0) if matched else "1+1").strip() or "1+1"
        result = await run_tool("calculator", json.dumps({"expression": expression}))
        traces.append(
            {
                "id": "demo_calc",
                "name": "calculator",
                "arguments": json.dumps({"expression": expression}),
                "result": result,
            }
        )
        value = None
        if result.get("ok") and isinstance(result.get("data"), dict):
            value = result["data"].get("result")
        if value is None:
            reply = (
                "（演示模式）无法计算该表达式。请用纯数字和运算符，例如「计算 (12+8)*3」。"
            )
        else:
            reply = f"（演示模式）{expression} = {value}"
        return {
            "reply": reply,
            "mode": "demo",
            "model": "demo-local",
            "traces": traces,
            "turns": 1,
        }

    save_match = re.search(
        r"key\s*=\s*([^\s，,]+).*?(?:内容|value)\s*=\s*(.+)$",
        user_text,
        re.IGNORECASE,
    )
    if re.search(r"记下|记住|save_note|存一下", user_text) and save_match:
        key = save_match.group(1).strip()
        value = save_match.group(2).strip()
        result = await run_tool(
            "save_note", json.dumps({"key": key, "value": value}, ensure_ascii=False)
        )
        traces.append(
            {
                "id": "demo_save",
                "name": "save_note",
                "arguments": json.dumps({"key": key, "value": value}, ensure_ascii=False),
                "result": result,
            }
        )
        return {
            "reply": (
                f"（演示模式）已保存笔记 `{key}`。可用「读取笔记 key={key}」取回。"
            ),
            "mode": "demo",
            "model": "demo-local",
            "traces": traces,
            "turns": 1,
        }

    read_match = re.search(r"key\s*=\s*([^\s，,]+)", user_text, re.IGNORECASE)
    if re.search(r"读取笔记|读一下|read_note", user_text) and read_match:
        key = read_match.group(1).strip()
        result = await run_tool("read_note", json.dumps({"key": key}))
        traces.append(
            {
                "id": "demo_read",
                "name": "read_note",
                "arguments": json.dumps({"key": key}),
                "result": result,
            }
        )
        note_value = None
        if result.get("ok") and isinstance(result.get("data"), dict):
            note_value = result["data"].get("value")
        if note_value is None:
            reply = f"（演示模式）没有找到 key={key} 的笔记。"
        else:
            reply = f"（演示模式）笔记 `{key}`：{note_value}"
        return {
            "reply": reply,
            "mode": "demo",
            "model": "demo-local",
            "traces": traces,
            "turns": 1,
        }

    if re.search(r"deepseek|api|工具|agent|模型", lower):
        query = user_text[:80]
        result = await run_tool("knowledge_search", json.dumps({"query": query}))
        traces.append(
            {
                "id": "demo_kb",
                "name": "knowledge_search",
                "arguments": json.dumps({"query": query}),
                "result": result,
            }
        )
        hits: list[dict[str, str]] = []
        if result.get("ok") and isinstance(result.get("data"), dict):
            raw_hits = result["data"].get("hits")
            if isinstance(raw_hits, list):
                hits = raw_hits  # type: ignore[assignment]
        body = "\n\n".join(f"### {h['title']}\n{h['snippet']}" for h in hits)
        return {
            "reply": (
                f"（演示模式）根据内置知识检索：\n\n{body}\n\n"
                "配置 DEEPSEEK_API_KEY 后会由 DeepSeek 决定检索与作答。"
            ),
            "mode": "demo",
            "model": "demo-local",
            "traces": traces,
            "turns": 1,
        }

    return {
        "reply": (
            "（演示模式）当前未配置 DEEPSEEK_API_KEY，因此不会请求 DeepSeek。\n\n"
            "你可以试试：\n"
            "- 「现在几点」\n"
            "- 「计算 (25+15)/4」\n"
            "- 「DeepSeek 的 API 怎么连」\n\n"
            "在发布设置或本地环境中绑定 DEEPSEEK_API_KEY 后即可进入真实 Agent 模式。"
        ),
        "mode": "demo",
        "model": "demo-local",
        "traces": traces,
        "turns": 0,
    }


async def run_agent(messages: list[ChatMessage]) -> AgentRunResult:
    cleaned: list[ChatMessage] = [
        {"role": m["role"], "content": m["content"].strip()}  # type: ignore[typeddict-item]
        for m in messages
        if m["role"] in ("user", "assistant") and m["content"].strip()
    ][-20:]

    if not cleaned:
        raise ValueError("消息不能为空")

    if not has_deepseek_key():
        last_user = next(
            (m for m in reversed(cleaned) if m["role"] == "user"),
            None,
        )
        return await _run_demo_agent(last_user["content"] if last_user else "")

    client = _create_client()
    model = DEFAULT_MODEL
    conversation: list[dict[str, Any]] = [
        {"role": "system", "content": SYSTEM_PROMPT},
        *cleaned,
    ]
    traces: list[ToolTrace] = []
    turns = 0

    while turns < MAX_TURNS:
        turns += 1
        completion = await client.chat.completions.create(
            model=model,
            messages=conversation,
            tools=tools_as_openai(),
            tool_choice="auto",
            temperature=0.3,
        )
        message = completion.choices[0].message
        tool_calls = message.tool_calls

        assistant_msg: dict[str, Any] = {
            "role": "assistant",
            "content": message.content,
        }
        if tool_calls:
            assistant_msg["tool_calls"] = [
                {
                    "id": call.id,
                    "type": call.type,
                    "function": {
                        "name": call.function.name,
                        "arguments": call.function.arguments or "{}",
                    },
                }
                for call in tool_calls
            ]
        conversation.append(assistant_msg)

        if not tool_calls:
            reply = (message.content or "").strip() or "（模型未返回文本）"
            return {
                "reply": reply,
                "mode": "live",
                "model": model,
                "traces": traces,
                "turns": turns,
            }

        for call in tool_calls:
            if call.type != "function":
                continue
            fn = call.function
            result = await run_tool(fn.name, fn.arguments or "{}")
            traces.append(
                {
                    "id": call.id,
                    "name": fn.name,
                    "arguments": fn.arguments or "{}",
                    "result": result,
                }
            )
            conversation.append(
                {
                    "role": "tool",
                    "tool_call_id": call.id,
                    "content": json.dumps(result, ensure_ascii=False),
                }
            )

    return {
        "reply": "达到最大工具循环次数，请缩小问题后重试。",
        "mode": "live",
        "model": model,
        "traces": traces,
        "turns": turns,
    }
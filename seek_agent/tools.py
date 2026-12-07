from __future__ import annotations

import ast
import json
import operator
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Awaitable, Callable, TypedDict

from pydantic import BaseModel, Field


class ToolResult(TypedDict):
    ok: bool
    data: Any


@dataclass
class AgentTool:
    name: str
    description: str
    parameters: dict[str, Any]
    execute: Callable[[dict[str, Any]], ToolResult | Awaitable[ToolResult]]


note_store: dict[str, str] = {}


class CalcArgs(BaseModel):
    expression: str = Field(min_length=1, max_length=200)


class NoteWriteArgs(BaseModel):
    key: str = Field(min_length=1, max_length=64)
    value: str = Field(min_length=1, max_length=2000)


class NoteReadArgs(BaseModel):
    key: str = Field(min_length=1, max_length=64)


class SearchArgs(BaseModel):
    query: str = Field(min_length=1, max_length=200)


_OPS: dict[type, Callable[[float, float], float] | Callable[[float], float]] = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}


def _eval_node(node: ast.AST) -> float:
    if isinstance(node, ast.Expression):
        return _eval_node(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return float(node.value)
    if isinstance(node, ast.UnaryOp) and type(node.op) in _OPS:
        fn = _OPS[type(node.op)]
        assert callable(fn)
        return float(fn(_eval_node(node.operand)))  # type: ignore[operator]
    if isinstance(node, ast.BinOp) and type(node.op) in _OPS:
        fn = _OPS[type(node.op)]
        assert callable(fn)
        return float(fn(_eval_node(node.left), _eval_node(node.right)))  # type: ignore[operator]
    raise ValueError("表达式无效")


def safe_evaluate(expression: str) -> float:
    cleaned = re.sub(r"\s+", "", expression)
    if not re.fullmatch(r"[0-9+\-*/().]+", cleaned):
        raise ValueError("只允许数字和 + - * / ( )")
    tree = ast.parse(cleaned, mode="eval")
    value = _eval_node(tree)
    if not (value == value and abs(value) != float("inf")):  # noqa: PLR0124
        raise ValueError("计算结果无效")
    return value


DEMO_KB: list[dict[str, Any]] = [
    {
        "keywords": ["deepseek", "api", "模型", "model"],
        "title": "DeepSeek API 速查",
        "snippet": (
            "OpenAI 兼容接口：base_url=https://api.deepseek.com，"
            "常用模型 deepseek-flash / deepseek-v4-pro，环境变量 DEEPSEEK_API_KEY。"
        ),
    },
    {
        "keywords": ["agent", "工具", "tool", "function"],
        "title": "Agent 工具循环",
        "snippet": (
            "模型返回 tool_calls → 本地执行工具 → 把 role=tool 的结果追加进 messages "
            "→ 再请求模型，直到给出最终自然语言回答。"
        ),
    },
    {
        "keywords": ["时区", "时间", "utc", "beijing"],
        "title": "时间工具说明",
        "snippet": "get_current_time 返回 ISO 时间与时区偏移，适合回答“现在几点”。",
    },
]


def _get_current_time(_args: dict[str, Any]) -> ToolResult:
    now = datetime.now().astimezone()
    return {
        "ok": True,
        "data": {
            "iso": now.astimezone(timezone.utc).isoformat().replace("+00:00", "Z"),
            "locale": now.strftime("%Y-%m-%d %H:%M:%S"),
            "timezoneOffsetMinutes": -int(now.utcoffset().total_seconds() // 60)
            if now.utcoffset()
            else 0,
        },
    }


def _calculator(args: dict[str, Any]) -> ToolResult:
    parsed = CalcArgs.model_validate(args)
    try:
        result = safe_evaluate(parsed.expression)
        return {"ok": True, "data": {"expression": parsed.expression, "result": result}}
    except Exception as exc:  # noqa: BLE001
        return {
            "ok": False,
            "data": {"expression": parsed.expression, "error": str(exc)},
        }


def _save_note(args: dict[str, Any]) -> ToolResult:
    parsed = NoteWriteArgs.model_validate(args)
    note_store[parsed.key] = parsed.value
    return {
        "ok": True,
        "data": {"key": parsed.key, "saved": True, "length": len(parsed.value)},
    }


def _read_note(args: dict[str, Any]) -> ToolResult:
    parsed = NoteReadArgs.model_validate(args)
    value = note_store.get(parsed.key)
    if value is None:
        return {"ok": False, "data": {"key": parsed.key, "error": "未找到该笔记"}}
    return {"ok": True, "data": {"key": parsed.key, "value": value}}


def _knowledge_search(args: dict[str, Any]) -> ToolResult:
    parsed = SearchArgs.model_validate(args)
    q = parsed.query.lower()
    hits = [
        {"title": item["title"], "snippet": item["snippet"]}
        for item in DEMO_KB
        if any(k in q or q in k for k in item["keywords"])
    ]
    if not hits:
        hits = [
            {
                "title": "未命中专用条目",
                "snippet": (
                    "可改用 get_current_time / calculator / save_note 等工具，或直接提问。"
                ),
            }
        ]
    return {"ok": True, "data": {"query": parsed.query, "hits": hits}}


agent_tools: list[AgentTool] = [
    AgentTool(
        name="get_current_time",
        description="获取当前服务器时间（ISO 字符串与本地时区）。",
        parameters={"type": "object", "properties": {}, "additionalProperties": False},
        execute=_get_current_time,
    ),
    AgentTool(
        name="calculator",
        description="计算数学表达式，仅支持数字和 + - * / ( )。",
        parameters={
            "type": "object",
            "properties": {
                "expression": {"type": "string", "description": "例如 (12+8)*3/4"},
            },
            "required": ["expression"],
            "additionalProperties": False,
        },
        execute=_calculator,
    ),
    AgentTool(
        name="save_note",
        description="把短笔记存到进程内存，供后续对话用 read_note 读取。",
        parameters={
            "type": "object",
            "properties": {
                "key": {"type": "string", "description": "笔记键名"},
                "value": {"type": "string", "description": "笔记内容"},
            },
            "required": ["key", "value"],
            "additionalProperties": False,
        },
        execute=_save_note,
    ),
    AgentTool(
        name="read_note",
        description="按键名读取之前用 save_note 存下的笔记。",
        parameters={
            "type": "object",
            "properties": {"key": {"type": "string", "description": "笔记键名"}},
            "required": ["key"],
            "additionalProperties": False,
        },
        execute=_read_note,
    ),
    AgentTool(
        name="knowledge_search",
        description="在内置知识片段中检索与 DeepSeek / Agent 相关的说明。",
        parameters={
            "type": "object",
            "properties": {"query": {"type": "string", "description": "检索关键词"}},
            "required": ["query"],
            "additionalProperties": False,
        },
        execute=_knowledge_search,
    ),
]


def tools_as_openai() -> list[dict[str, Any]]:
    return [
        {
            "type": "function",
            "function": {
                "name": tool.name,
                "description": tool.description,
                "parameters": tool.parameters,
            },
        }
        for tool in agent_tools
    ]


async def run_tool(name: str, raw_args: str) -> ToolResult:
    tool = next((t for t in agent_tools if t.name == name), None)
    if tool is None:
        return {"ok": False, "data": {"error": f"未知工具: {name}"}}
    try:
        args = json.loads(raw_args) if raw_args else {}
        if not isinstance(args, dict):
            raise ValueError("args must be object")
    except Exception:  # noqa: BLE001
        return {"ok": False, "data": {"error": "工具参数不是合法 JSON"}}
    try:
        result = tool.execute(args)
        if hasattr(result, "__await__"):
            return await result  # type: ignore[misc]
        return result
    except Exception as exc:  # noqa: BLE001
        return {"ok": False, "data": {"error": str(exc)}}
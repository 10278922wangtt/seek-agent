from __future__ import annotations

import os
import time
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from seek_agent.agent import AgentRunResult, ChatMessage, has_deepseek_key, run_agent

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"

app = FastAPI(title="DeepSeek Agent", version="0.1.0")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

_buckets: dict[str, dict[str, float | int]] = {}


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.headers.get("x-real-ip"):
        return request.headers["x-real-ip"]
    if request.client:
        return request.client.host
    return "local"


def _rate_limit(key: str, limit: int = 30, window_ms: int = 60_000) -> bool:
    now = time.time() * 1000
    current = _buckets.get(key)
    if not current or float(current["reset_at"]) <= now:
        _buckets[key] = {"count": 1, "reset_at": now + window_ms}
        return True
    if int(current["count"]) >= limit:
        return False
    current["count"] = int(current["count"]) + 1
    return True


class IncomingMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str = Field(min_length=1, max_length=8000)


class ChatRequest(BaseModel):
    messages: list[IncomingMessage] = Field(min_length=1, max_length=40)


@app.get("/")
async def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/guide")
async def guide() -> FileResponse:
    return FileResponse(STATIC_DIR / "guide.html")


@app.get("/api/chat")
async def chat_status() -> JSONResponse:
    return JSONResponse(
        {
            "ok": True,
            "mode": "live" if has_deepseek_key() else "demo",
            "model": os.environ.get("DEEPSEEK_MODEL", "deepseek-flash"),
        }
    )


@app.post("/api/chat")
async def chat(request: Request, body: ChatRequest) -> JSONResponse:
    if not _rate_limit(_client_key(request)):
        raise HTTPException(status_code=429, detail="请求过于频繁，请稍后再试。")

    try:
        messages: list[ChatMessage] = [
            {"role": m.role, "content": m.content} for m in body.messages  # type: ignore[misc]
        ]
        result: AgentRunResult = await run_agent(messages)
        return JSONResponse(result)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=str(exc)) from exc
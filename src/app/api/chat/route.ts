import { NextResponse } from "next/server";
import { z } from "zod";
import { hasDeepSeekKey, runAgent, type ChatMessage } from "@/lib/agent";

export const runtime = "nodejs";

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant", "system"]),
        content: z.string().min(1).max(8000),
      }),
    )
    .min(1)
    .max(40),
});

const buckets = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function rateLimit(key: string, limit = 30, windowMs = 60_000): boolean {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: hasDeepSeekKey() ? "live" : "demo",
    model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
  });
}

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request))) {
    return NextResponse.json(
      { error: "请求过于频繁，请稍后再试。" },
      { status: 429 },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "消息格式不正确", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const result = await runAgent(parsed.data.messages as ChatMessage[]);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Agent 运行失败";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

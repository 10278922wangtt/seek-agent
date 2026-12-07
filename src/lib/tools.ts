import { z } from "zod";

export type ToolResult = {
  ok: boolean;
  data: unknown;
};

export type AgentTool = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<ToolResult> | ToolResult;
};

const noteStore = new Map<string, string>();

const calcSchema = z.object({
  expression: z.string().min(1).max(200),
});

const noteWriteSchema = z.object({
  key: z.string().min(1).max(64),
  value: z.string().min(1).max(2000),
});

const noteReadSchema = z.object({
  key: z.string().min(1).max(64),
});

const searchSchema = z.object({
  query: z.string().min(1).max(200),
});

function safeEvaluate(expression: string): number {
  const cleaned = expression.replace(/\s+/g, "");
  if (!/^[0-9+\-*/().]+$/.test(cleaned)) {
    throw new Error("只允许数字和 + - * / ( )");
  }
  // eslint-disable-next-line no-new-func
  const value = Function(`"use strict"; return (${cleaned});`)();
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("计算结果无效");
  }
  return value;
}

const DEMO_KB: Array<{ keywords: string[]; title: string; snippet: string }> = [
  {
    keywords: ["deepseek", "api", "模型", "model"],
    title: "DeepSeek API 速查",
    snippet:
      "OpenAI 兼容接口：base_url=https://api.deepseek.com，常用模型 deepseek-flash / deepseek-v4-pro，环境变量 DEEPSEEK_API_KEY。",
  },
  {
    keywords: ["agent", "工具", "tool", "function"],
    title: "Agent 工具循环",
    snippet:
      "模型返回 tool_calls → 本地执行工具 → 把 role=tool 的结果追加进 messages → 再请求模型，直到给出最终自然语言回答。",
  },
  {
    keywords: ["时区", "时间", "utc", "beijing"],
    title: "时间工具说明",
    snippet: "get_current_time 返回 ISO 时间与时区偏移，适合回答“现在几点”。",
  },
];

export const agentTools: AgentTool[] = [
  {
    name: "get_current_time",
    description: "获取当前服务器时间（ISO 字符串与本地时区）。",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    execute: () => {
      const now = new Date();
      return {
        ok: true,
        data: {
          iso: now.toISOString(),
          locale: now.toLocaleString("zh-CN", { hour12: false }),
          timezoneOffsetMinutes: now.getTimezoneOffset(),
        },
      };
    },
  },
  {
    name: "calculator",
    description: "计算数学表达式，仅支持数字和 + - * / ( )。",
    parameters: {
      type: "object",
      properties: {
        expression: {
          type: "string",
          description: "例如 (12+8)*3/4",
        },
      },
      required: ["expression"],
      additionalProperties: false,
    },
    execute: (args) => {
      const { expression } = calcSchema.parse(args);
      try {
        const result = safeEvaluate(expression);
        return { ok: true, data: { expression, result } };
      } catch (error) {
        return {
          ok: false,
          data: {
            expression,
            error: error instanceof Error ? error.message : "计算失败",
          },
        };
      }
    },
  },
  {
    name: "save_note",
    description: "把短笔记存到进程内存，供后续对话用 note_read 读取。",
    parameters: {
      type: "object",
      properties: {
        key: { type: "string", description: "笔记键名" },
        value: { type: "string", description: "笔记内容" },
      },
      required: ["key", "value"],
      additionalProperties: false,
    },
    execute: (args) => {
      const { key, value } = noteWriteSchema.parse(args);
      noteStore.set(key, value);
      return { ok: true, data: { key, saved: true, length: value.length } };
    },
  },
  {
    name: "read_note",
    description: "按键名读取之前用 save_note 存下的笔记。",
    parameters: {
      type: "object",
      properties: {
        key: { type: "string", description: "笔记键名" },
      },
      required: ["key"],
      additionalProperties: false,
    },
    execute: (args) => {
      const { key } = noteReadSchema.parse(args);
      const value = noteStore.get(key);
      if (value === undefined) {
        return { ok: false, data: { key, error: "未找到该笔记" } };
      }
      return { ok: true, data: { key, value } };
    },
  },
  {
    name: "knowledge_search",
    description: "在内置知识片段中检索与 DeepSeek / Agent 相关的说明。",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "检索关键词" },
      },
      required: ["query"],
      additionalProperties: false,
    },
    execute: (args) => {
      const { query } = searchSchema.parse(args);
      const q = query.toLowerCase();
      const hits = DEMO_KB.filter((item) =>
        item.keywords.some((k) => q.includes(k) || k.includes(q)),
      ).map(({ title, snippet }) => ({ title, snippet }));
      return {
        ok: true,
        data: {
          query,
          hits: hits.length
            ? hits
            : [
                {
                  title: "未命中专用条目",
                  snippet: "可改用 get_current_time / calculator / save_note 等工具，或直接提问。",
                },
              ],
        },
      };
    },
  },
];

export function toolsAsOpenAI() {
  return agentTools.map((tool) => ({
    type: "function" as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));
}

export async function runTool(
  name: string,
  rawArgs: string,
): Promise<ToolResult> {
  const tool = agentTools.find((item) => item.name === name);
  if (!tool) {
    return { ok: false, data: { error: `未知工具: ${name}` } };
  }
  let args: Record<string, unknown> = {};
  try {
    args = rawArgs ? (JSON.parse(rawArgs) as Record<string, unknown>) : {};
  } catch {
    return { ok: false, data: { error: "工具参数不是合法 JSON" } };
  }
  try {
    return await tool.execute(args);
  } catch (error) {
    return {
      ok: false,
      data: { error: error instanceof Error ? error.message : "工具执行失败" },
    };
  }
}

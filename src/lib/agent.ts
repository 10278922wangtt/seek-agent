import OpenAI from "openai";
import type {
  ChatCompletionMessageParam,
  ChatCompletionMessageToolCall,
} from "openai/resources/chat/completions";
import { runTool, toolsAsOpenAI } from "./tools";

export const SYSTEM_PROMPT = `你是 DeepSeek Agent，一个会调用工具完成任务的中文助手。

规则：
1. 需要精确时间时调用 get_current_time。
2. 需要算术时调用 calculator，不要心算复杂式子。
3. 用户要求记住/读取短笔记时用 save_note / read_note。
4. 询问 DeepSeek API、Agent 工具循环等概念时，可先 knowledge_search。
5. 工具结果返回后，用简洁中文总结给用户；需要时引用工具数据。
6. 不要编造工具没有返回的事实。`;

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type ToolTrace = {
  id: string;
  name: string;
  arguments: string;
  result: unknown;
};

export type AgentRunResult = {
  reply: string;
  mode: "live" | "demo";
  model: string;
  traces: ToolTrace[];
  turns: number;
};

const MAX_TURNS = 6;
const DEFAULT_MODEL = process.env.DEEPSEEK_MODEL || "deepseek-flash";

export function hasDeepSeekKey(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY?.trim());
}

function createClient() {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("缺少 DEEPSEEK_API_KEY");
  }
  return new OpenAI({
    apiKey,
    baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
  });
}

async function runDemoAgent(userText: string): Promise<AgentRunResult> {
  const traces: ToolTrace[] = [];
  const lower = userText.toLowerCase();

  if (/时间|几点|now|time/.test(lower)) {
    const result = await runTool("get_current_time", "{}");
    traces.push({
      id: "demo_time",
      name: "get_current_time",
      arguments: "{}",
      result,
    });
    const locale =
      result.ok && result.data && typeof result.data === "object"
        ? String((result.data as { locale?: string }).locale ?? "")
        : "";
    return {
      reply: `（演示模式）当前时间：${locale || "已获取"}。\n这是本地模拟的工具调用；配置 DEEPSEEK_API_KEY 后由 DeepSeek 决定何时调用工具。`,
      mode: "demo",
      model: "demo-local",
      traces,
      turns: 1,
    };
  }

  if (/计算|算一下|\d+\s*[+\-*/]/.test(userText)) {
    const matched = userText.match(/[0-9+\-*/().\s]+/);
    const expression = (matched?.[0] ?? "1+1").trim() || "1+1";
    const result = await runTool(
      "calculator",
      JSON.stringify({ expression }),
    );
    traces.push({
      id: "demo_calc",
      name: "calculator",
      arguments: JSON.stringify({ expression }),
      result,
    });
    const value =
      result.ok && result.data && typeof result.data === "object"
        ? (result.data as { result?: number }).result
        : undefined;
    return {
      reply:
        value === undefined
          ? `（演示模式）无法计算该表达式。请用纯数字和运算符，例如「计算 (12+8)*3」。`
          : `（演示模式）${expression} = ${value}`,
      mode: "demo",
      model: "demo-local",
      traces,
      turns: 1,
    };
  }

  const saveMatch = userText.match(
    /key\s*=\s*([^\s，,]+).*?(?:内容|value)\s*=\s*(.+)$/i,
  );
  if (/记下|记住|save_note|存一下/.test(userText) && saveMatch) {
    const key = saveMatch[1].trim();
    const value = saveMatch[2].trim();
    const result = await runTool(
      "save_note",
      JSON.stringify({ key, value }),
    );
    traces.push({
      id: "demo_save",
      name: "save_note",
      arguments: JSON.stringify({ key, value }),
      result,
    });
    return {
      reply: `（演示模式）已保存笔记 \`${key}\`。可用「读取笔记 key=${key}」取回。`,
      mode: "demo",
      model: "demo-local",
      traces,
      turns: 1,
    };
  }

  const readMatch = userText.match(/key\s*=\s*([^\s，,]+)/i);
  if (/读取笔记|读一下|read_note/.test(userText) && readMatch) {
    const key = readMatch[1].trim();
    const result = await runTool("read_note", JSON.stringify({ key }));
    traces.push({
      id: "demo_read",
      name: "read_note",
      arguments: JSON.stringify({ key }),
      result,
    });
    const value =
      result.ok && result.data && typeof result.data === "object"
        ? (result.data as { value?: string }).value
        : undefined;
    return {
      reply:
        value === undefined
          ? `（演示模式）没有找到 key=${key} 的笔记。`
          : `（演示模式）笔记 \`${key}\`：${value}`,
      mode: "demo",
      model: "demo-local",
      traces,
      turns: 1,
    };
  }

  if (/deepseek|api|工具|agent|模型/.test(lower)) {
    const result = await runTool(
      "knowledge_search",
      JSON.stringify({ query: userText.slice(0, 80) }),
    );
    traces.push({
      id: "demo_kb",
      name: "knowledge_search",
      arguments: JSON.stringify({ query: userText.slice(0, 80) }),
      result,
    });
    const hits =
      result.ok && result.data && typeof result.data === "object"
        ? ((result.data as { hits?: Array<{ title: string; snippet: string }> }).hits ??
          [])
        : [];
    const body = hits.map((h) => `### ${h.title}\n${h.snippet}`).join("\n\n");
    return {
      reply: `（演示模式）根据内置知识检索：\n\n${body}\n\n配置 DEEPSEEK_API_KEY 后会由 DeepSeek 决定检索与作答。`,
      mode: "demo",
      model: "demo-local",
      traces,
      turns: 1,
    };
  }

  return {
    reply:
      "（演示模式）当前未配置 DEEPSEEK_API_KEY，因此不会请求 DeepSeek。\n\n你可以试试：\n- 「现在几点」\n- 「计算 (25+15)/4」\n- 「DeepSeek 的 API 怎么连」\n\n在发布设置或本地环境中绑定 DEEPSEEK_API_KEY 后即可进入真实 Agent 模式。",
    mode: "demo",
    model: "demo-local",
    traces,
    turns: 0,
  };
}

export async function runAgent(messages: ChatMessage[]): Promise<AgentRunResult> {
  const cleaned = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({ role: m.role, content: m.content.trim() }))
    .filter((m) => m.content.length > 0)
    .slice(-20);

  if (!cleaned.length) {
    throw new Error("消息不能为空");
  }

  if (!hasDeepSeekKey()) {
    const lastUser = [...cleaned].reverse().find((m) => m.role === "user");
    return runDemoAgent(lastUser?.content ?? "");
  }

  const client = createClient();
  const model = DEFAULT_MODEL;
  const conversation: ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...cleaned,
  ];
  const traces: ToolTrace[] = [];
  let turns = 0;

  while (turns < MAX_TURNS) {
    turns += 1;
    const completion = await client.chat.completions.create({
      model,
      messages: conversation,
      tools: toolsAsOpenAI(),
      tool_choice: "auto",
      temperature: 0.3,
    });

    const message = completion.choices[0]?.message;
    if (!message) {
      throw new Error("DeepSeek 未返回消息");
    }

    const toolCalls = message.tool_calls as
      | ChatCompletionMessageToolCall[]
      | undefined;

    conversation.push({
      role: "assistant",
      content: message.content,
      tool_calls: toolCalls,
    });

    if (!toolCalls?.length) {
      return {
        reply: (message.content || "").trim() || "（模型未返回文本）",
        mode: "live",
        model,
        traces,
        turns,
      };
    }

    for (const call of toolCalls) {
      if (call.type !== "function") continue;
      const result = await runTool(
        call.function.name,
        call.function.arguments || "{}",
      );
      traces.push({
        id: call.id,
        name: call.function.name,
        arguments: call.function.arguments || "{}",
        result,
      });
      conversation.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(result),
      });
    }
  }

  return {
    reply: "达到最大工具循环次数，请缩小问题后重试。",
    mode: "live",
    model,
    traces,
    turns,
  };
}

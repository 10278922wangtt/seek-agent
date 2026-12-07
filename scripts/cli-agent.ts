#!/usr/bin/env tsx
/**
 * 命令行试用：
 *   DEEPSEEK_API_KEY=sk-... npm run agent -- "现在几点"
 * 无密钥时自动进入演示模式。
 */
import { runAgent } from "../src/lib/agent";

async function main() {
  const text = process.argv.slice(2).join(" ").trim();
  if (!text) {
    console.error('用法: npm run agent -- "你的问题"');
    process.exit(1);
  }

  const result = await runAgent([{ role: "user", content: text }]);
  console.log(`\n[mode=${result.mode}] [model=${result.model}] [turns=${result.turns}]\n`);
  if (result.traces.length) {
    console.log("工具轨迹:");
    for (const trace of result.traces) {
      console.log(`- ${trace.name}(${trace.arguments})`);
      console.log(`  => ${JSON.stringify(trace.result)}`);
    }
    console.log("");
  }
  console.log(result.reply);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

#!/usr/bin/env python3
"""命令行试用：DEEPSEEK_API_KEY=sk-... python -m seek_agent.cli "现在几点" """

from __future__ import annotations

import asyncio
import json
import sys

from seek_agent.agent import run_agent


async def _run() -> None:
    text = " ".join(sys.argv[1:]).strip()
    if not text:
        print('用法: python -m seek_agent.cli "你的问题"', file=sys.stderr)
        raise SystemExit(1)

    result = await run_agent([{"role": "user", "content": text}])
    print(
        f"\n[mode={result['mode']}] [model={result['model']}] "
        f"[turns={result['turns']}]\n"
    )
    if result["traces"]:
        print("工具轨迹:")
        for trace in result["traces"]:
            print(f"- {trace['name']}({trace['arguments']})")
            print(f"  => {json.dumps(trace['result'], ensure_ascii=False)}")
        print()
    print(result["reply"])


def main() -> None:
    try:
        asyncio.run(_run())
    except KeyboardInterrupt:
        raise SystemExit(130) from None
    except Exception as exc:  # noqa: BLE001
        print(exc, file=sys.stderr)
        raise SystemExit(1) from exc


if __name__ == "__main__":
    main()
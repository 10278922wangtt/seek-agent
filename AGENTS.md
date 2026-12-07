# seek-agent

Python FastAPI app. Entry: `seek_agent.main:app` on port **3847**.

- Install: `pip install -e .`
- Dev server: `uvicorn seek_agent.main:app --host 127.0.0.1 --port 3847 --reload`
- CLI: `python -m seek_agent.cli "你的问题"`
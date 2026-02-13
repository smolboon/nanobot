# AI_RULES.md

This document outlines the tech stack and library conventions for nanobot development.

## Tech Stack

- **Python ≥3.11** — Core language for the entire application
- **litellm** — Unified LLM provider abstraction; handles OpenRouter, Anthropic, OpenAI, DeepSeek, Gemini, Moonshot, MiniMax, Zhipu, DashScope, vLLM, and Groq
- **pydantic + pydantic-settings** — Configuration schema validation and environment variable handling
- **loguru** — Structured logging with color support
- **httpx** — Async HTTP client for web APIs and channel integrations
- **websockets** — WebSocket client for WhatsApp bridge and real-time integrations
- **python-telegram-bot** — Telegram Bot API integration
- **lark-oapi (Feishu SDK)** — Feishu/Lark WebSocket long-connection integration
- **socketio** — Mochat Socket.IO WebSocket communication
- **slack-sdk** — Slack Socket Mode integration
- **botpy** — QQ bot SDK for private message handling
- **dingtalk_stream** — DingTalk Stream Mode WebSocket integration
- **prompt_toolkit + rich** — CLI interactive input with history and rich terminal output (tables, markdown)
- **typer** — CLI command-line interface framework
- **readability-lxml** — HTML content extraction for web fetch tool

## Library Usage Rules

### LLM Providers
- **Always use `litellm`** for any LLM integration — never call provider APIs directly
- Add new providers to `nanobot/providers/registry.py` using `ProviderSpec` — no if-elif chains
- Provider config goes in `nanobot/config/schema.py` under `ProvidersConfig`

### Configuration
- **Always use Pydantic** (`BaseModel`) for all config schemas
- Use `pydantic_settings` for environment variable support
- Store user config in `~/.nanobot/config.json` (camelCase format)
- Use `nanobot/config/loader.py` for loading/saving with key conversion

### Logging
- **Always use `loguru`** — never use the standard `logging` module
- Enable/disable via `logger.enable("nanobot")` / `logger.disable("nanobot")`

### HTTP Requests
- **Always use `httpx`** with async — never use `requests`
- Set appropriate timeouts (10-30s for external APIs)
- Handle exceptions gracefully, return errors as content for graceful degradation

### WebSockets
- **Use `websockets`** for WebSocket clients (WhatsApp bridge, Feishu SDK internal)
- Bind localhost-only for security (e.g., `ws://127.0.0.1:3001`)

### Channel Integrations
- Implement via `BaseChannel` abstract class in `nanobot/channels/base.py`
- Each channel lives in its own file under `nanobot/channels/`
- Always check `allowFrom` config before processing messages

### CLI
- **Use `typer`** for command structure
- **Use `rich`** for formatted output (tables, markdown, colored text)
- **Use `prompt_toolkit`** for interactive input (history, multiline paste)

### Tools (Agent Capabilities)
- Extend `Tool` base class in `nanobot/agent/tools/base.py`
- Register tools in `AgentLoop._register_default_tools()`
- Use JSON Schema for parameter validation (built into `Tool` base class)

### Testing
- Use `pytest` with `pytest-asyncio` for async tests
- Mock external APIs; test internal logic
- Place tests in `tests/` directory

### Async
- **Always use `asyncio`** — never use threading for I/O operations
- Use `asyncio.create_task()` for background tasks
- Handle `asyncio.CancelledError` gracefully in cleanup

### Data Storage
- Sessions: JSONL files in `~/.nanobot/sessions/`
- Cron jobs: JSON in `~/.nanobot/cron/jobs.json`
- Media: `~/.nanobot/media/`
- Workspace: `~/.nanobot/workspace/` (user-configurable)
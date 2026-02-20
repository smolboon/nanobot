# Nanobot

Lightweight personal AI assistant framework built in Python 3.11+.

## Commands

- **Test**: `python -m pytest`
- **Lint**: `ruff check .`
- **Lint (fix)**: `ruff check --fix .`
- **Install**: `pip install -e ".[dev]"`

## Architecture

- `nanobot/` - Main package (agent, channels, skills, utils)
- `bridge/` - Bridge module for external integrations
- `tests/` - Test suite (pytest + pytest-asyncio)

## Code Style

- Line length: 100
- Target: Python 3.11
- Linting rules: E, F, I, N, W (E501 ignored)
- Async test mode: auto

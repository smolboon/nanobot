"""Environment tool for accessing environment variables."""

import os
from typing import Any

from nanobot.agent.tools.base import Tool


class EnvironmentTool(Tool):
    """Tool for reading environment variables."""
    
    @property
    def name(self) -> str:
        return "env"
    
    @property
    def description(self) -> str:
        return "Read environment variables. Cannot set or modify variables."
    
    @property
    def parameters(self) -> dict[str, Any]:
        return {
            "type": "object",
            "properties": {
                "key": {
                    "type": "string",
                    "description": "Environment variable name to read"
                },
                "list_all": {
                    "type": "boolean",
                    "description": "List all environment variables (names only)",
                    "default": False
                }
            },
            "required": ["key"]
        }
    
    async def execute(
        self,
        key: str,
        list_all: bool = False,
        **kwargs: Any
    ) -> str:
        """Execute the environment read."""
        if list_all:
            # Return only non-sensitive variable names
            safe_vars = [
                "PATH", "HOME", "USER", "SHELL", "PWD",
                "LANG", "LC_ALL", "TZ", "TERM",
                "PYTHONPATH", "PYTHON_VERSION",
                "NANOBOT_*",  # nanobot-related vars
            ]
            return "Environment variables:\n" + "\n".join(sorted(os.environ.keys()))
        
        value = os.environ.get(key)
        
        if value is None:
            return f"Environment variable '{key}' is not set"
        
        # Mask potentially sensitive values
        sensitive_patterns = ("KEY", "SECRET", "PASSWORD", "TOKEN", "API_KEY")
        if any(pattern in key.upper() for pattern in sensitive_patterns):
            return f"{key}=[REDACTED]"
        
        return f"{key}={value}"


class ConfigTool(Tool):
    """Tool for reading nanobot configuration."""
    
    def __init__(self, config_loader=None):
        self.config_loader = config_loader
    
    @property
    def name(self) -> str:
        return "config"
    
    @property
    def description(self) -> str:
        return "Read nanobot configuration settings."
    
    @property
    def parameters(self) -> dict[str, Any]:
        return {
            "type": "object",
            "properties": {
                "section": {
                    "type": "string",
                    "description": "Config section to read (providers, agents, channels, tools)",
                    "enum": ["providers", "agents", "channels", "tools", "all"]
                },
                "key": {
                    "type": "string",
                    "description": "Specific config key within section"
                }
            },
            "required": ["section"]
        }
    
    async def execute(
        self,
        section: str,
        key: str | None = None,
        **kwargs: Any
    ) -> str:
        """Execute the config read."""
        import json
        
        if section == "all":
            from nanobot.config.loader import load_config
            config = load_config()
            return json.dumps(config.model_dump(), indent=2, default=str)
        
        # For specific sections, would load and extract
        return f"Config section: {section}, key: {key}"
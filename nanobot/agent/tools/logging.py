"""Logging tool for agent operations."""

import json
import logging
from pathlib import Path
from typing import Any
from datetime import datetime

from nanobot.agent.tools.base import Tool


class LogTool(Tool):
    """Tool for logging operations and outputting structured data."""
    
    def __init__(self, log_dir: Path | None = None):
        self.log_dir = log_dir or Path.home() / ".nanobot" / "logs"
        self.log_dir.mkdir(parents=True, exist_ok=True)
        self.logger = logging.getLogger("nanobot.tools.logging")
    
    @property
    def name(self) -> str:
        return "log"
    
    @property
    def description(self) -> str:
        return "Log information or output structured data. Useful for debugging and tracking."
    
    @property
    def parameters(self) -> dict[str, Any]:
        return {
            "type": "object",
            "properties": {
                "message": {
                    "type": "string",
                    "description": "The message or data to log"
                },
                "level": {
                    "type": "string",
                    "enum": ["debug", "info", "warning", "error"],
                    "description": "Log level",
                    "default": "info"
                },
                "to_file": {
                    "type": "string",
                    "description": "Optional file name to log to (in logs directory)"
                },
                "json_data": {
                    "type": "object",
                    "description": "Optional JSON data to log"
                }
            },
            "required": ["message"]
        }
    
    async def execute(
        self, 
        message: str, 
        level: str = "info",
        to_file: str | None = None,
        json_data: dict[str, Any] | None = None,
        **kwargs: Any
    ) -> str:
        """Execute the log operation."""
        timestamp = datetime.now().isoformat()
        
        # Build log entry
        log_entry = {
            "timestamp": timestamp,
            "level": level,
            "message": message,
        }
        
        if json_data:
            log_entry["data"] = json_data
        
        # Log to console
        log_fn = getattr(self.logger, level, self.logger.info)
        log_fn(message)
        
        # Log to file if specified
        if to_file:
            file_path = self.log_dir / to_file
            with open(file_path, "a") as f:
                f.write(json.dumps(log_entry) + "\n")
            return f"Logged to {to_file}"
        
        # Return the log entry
        return json.dumps(log_entry, indent=2)


class DebugTool(Tool):
    """Tool for debugging and inspecting objects."""
    
    @property
    def name(self) -> str:
        return "debug"
    
    @property
    def description(self) -> str:
        return "Inspect and debug objects, variables, or internal state."
    
    @property
    def parameters(self) -> dict[str, Any]:
        return {
            "type": "object",
            "properties": {
                "target": {
                    "type": "string",
                    "description": "What to inspect (variable name, object, or expression)"
                },
                "depth": {
                    "type": "integer",
                    "description": "Maximum depth for nested objects",
                    "default": 2
                },
                "as_json": {
                    "type": "boolean",
                    "description": "Output as JSON",
                    "default": False
                }
            },
            "required": ["target"]
        }
    
    async def execute(
        self,
        target: str,
        depth: int = 2,
        as_json: bool = False,
        **kwargs: Any
    ) -> str:
        """Execute the debug operation."""
        # This is a placeholder - in real implementation would inspect the target
        return f"Debug: {target} (depth={depth}, json={as_json})"
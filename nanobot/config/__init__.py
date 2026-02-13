"""Configuration management for nanobot."""

import json
from pathlib import Path
from typing import Any, Optional


class Config:
    """Configuration manager for nanobot."""
    
    DEFAULT_CONFIG = {
        "providers": {},
        "agents": {},
        "channels": {},
        "tools": {
            "web": {
                "search": {
                    "api_key": ""
                }
            },
            "exec": {
                "timeout": 60
            },
            "restrict_to_workspace": False
        },
        "gateway": {
            "host": "0.0.0.0",
            "port": 18790
        }
    }
    
    def __init__(self, config_path: Optional[Path] = None):
        self.config_path = config_path or self._get_default_config_path()
        self._config = self.DEFAULT_CONFIG.copy()
        
    def _get_default_config_path(self) -> Path:
        """Get the default config path."""
        home = Path.home()
        nanobot_dir = home / ".nanobot"
        nanobot_dir.mkdir(exist_ok=True)
        return nanobot_dir / "config.json"
    
    @classmethod
    def load(cls, config_path: Optional[Path] = None) -> 'Config':
        """Load configuration from file."""
        config = cls(config_path)
        if config.config_path.exists():
            try:
                with open(config.config_path) as f:
                    user_config = json.load(f)
                config._config.update(user_config)
            except (json.JSONDecodeError, IOError) as e:
                print(f"Warning: Failed to load config: {e}")
        return config
    
    def save(self) -> None:
        """Save configuration to file."""
        self.config_path.parent.mkdir(parents=True, exist_ok=True)
        with open(self.config_path, 'w') as f:
            json.dump(self._config, f, indent=2)
    
    def get(self, key: str, default: Any = None) -> Any:
        """Get a configuration value."""
        keys = key.split('.')
        value = self._config
        for k in keys:
            if isinstance(value, dict):
                value = value.get(k)
            else:
                return default
            if value is None:
                return default
        return value
    
    def set(self, key: str, value: Any) -> None:
        """Set a configuration value."""
        keys = key.split('.')
        target = self._config
        for k in keys[:-1]:
            if k not in target:
                target[k] = {}
            target = target[k]
        target[keys[-1]] = value
    
    @property
    def providers(self) -> dict:
        """Get providers configuration."""
        return self._config.get('providers', {})
    
    @property
    def agents(self) -> dict:
        """Get agents configuration."""
        return self._config.get('agents', {})
    
    @property
    def channels(self) -> dict:
        """Get channels configuration."""
        return self._config.get('channels', {})
    
    @property
    def workspace(self) -> Path:
        """Get workspace path."""
        workspace = self._config.get('agents', {}).get('defaults', {}).get('workspace', '~/.nanobot/workspace')
        return Path(workspace).expanduser()
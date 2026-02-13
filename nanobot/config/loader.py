"""Configuration loader and manager."""

import json
from pathlib import Path
from typing import Any, Optional
from pydantic import BaseModel, Field
import yaml


class ProviderConfig(BaseModel):
    """Provider configuration."""
    name: str
    api_key: Optional[str] = None
    base_url: Optional[str] = None
    model: str = "gpt-4"
    temperature: float = 0.7
    max_tokens: int = 4096


class ProvidersConfig(BaseModel):
    """All providers configuration."""
    openai: Optional[ProviderConfig] = None
    anthropic: Optional[ProviderConfig] = None
    google: Optional[ProviderConfig] = None
    ollama: Optional[ProviderConfig] = None


class AgentConfig(BaseModel):
    """Agent configuration."""
    id: str
    name: str
    role: str
    model: str
    system_prompt: str = ""
    temperature: float = 0.7
    max_tokens: int = 4096
    tools: list[str] = Field(default_factory=list)


class AgentsConfig(BaseModel):
    """All agents configuration."""
    default: AgentConfig = Field(
        default_factory=lambda: AgentConfig(
            id="default",
            name="Assistant",
            role="general",
            model="gpt-4",
            system_prompt="You are a helpful AI assistant."
        )
    )


class ChannelConfig(BaseModel):
    """Channel configuration."""
    enabled: bool = False
    settings: dict[str, Any] = Field(default_factory=dict)


class ChannelsConfig(BaseModel):
    """All channels configuration."""
    telegram: ChannelConfig = Field(default_factory=lambda: ChannelConfig(enabled=False))
    whatsapp: ChannelConfig = Field(default_factory=lambda: ChannelConfig(enabled=False))
    discord: ChannelConfig = Field(default_factory=lambda: ChannelConfig(enabled=False))
    feishu: ChannelConfig = Field(default_factory=lambda: ChannelConfig(enabled=False))
    slack: ChannelConfig = Field(default_factory=lambda: ChannelConfig(enabled=False))


class NanobotConfig(BaseModel):
    """Main configuration."""
    providers: ProvidersConfig = Field(default_factory=ProvidersConfig)
    agents: AgentsConfig = Field(default_factory=AgentsConfig)
    channels: ChannelsConfig = Field(default_factory=ChannelsConfig)


def get_config_path() -> Path:
    """Get the configuration file path."""
    return Path.home() / ".nanobot" / "config.yaml"


def load_config() -> NanobotConfig:
    """Load configuration from file."""
    config_path = get_config_path()
    
    if config_path.exists():
        try:
            with open(config_path) as f:
                data = yaml.safe_load(f) or {}
            return NanobotConfig(**data)
        except Exception as e:
            print(f"Error loading config: {e}")
    
    return NanobotConfig()


def save_config(config: NanobotConfig) -> None:
    """Save configuration to file."""
    config_path = get_config_path()
    config_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(config_path, "w") as f:
        yaml.dump(config.model_dump(), f, default_flow_style=False)


def get_provider_config(name: str) -> Optional[ProviderConfig]:
    """Get a specific provider's configuration."""
    config = load_config()
    return getattr(config.providers, name, None)


def get_agent_config(agent_id: str) -> Optional[AgentConfig]:
    """Get a specific agent's configuration."""
    config = load_config()
    return config.agents.model_dump().get(agent_id)
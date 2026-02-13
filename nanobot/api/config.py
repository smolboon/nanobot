"""
Config API routes.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any

router = APIRouter()


class ConfigUpdate(BaseModel):
    key: str
    value: Any


@router.get("/")
async def get_config():
    """Get current configuration."""
    from nanobot.config.loader import load_config
    
    config = load_config()
    return {
        "providers": config.providers.model_dump(),
        "agents": config.agents.model_dump(),
        "channels": config.channels.model_dump(),
    }


@router.post("/")
async def update_config(update: ConfigUpdate):
    """Update a configuration value."""
    from nanobot.config.loader import load_config, save_config
    
    config = load_config()
    
    # Set the value using dot notation
    parts = update.key.split(".")
    obj = config.model_dump()
    
    current = obj
    for part in parts[:-1]:
        if part not in current:
            current[part] = {}
        current = current[part]
    
    current[parts[-1]] = update.value
    
    # Save and reload
    config = config.model_validate(obj)
    save_config(config)
    
    return {"status": "updated", "key": update.key}


@router.get("/providers")
async def get_providers():
    """Get provider configuration."""
    from nanobot.config.loader import load_config
    
    config = load_config()
    return config.providers.model_dump()


@router.get("/channels")
async def get_channels():
    """Get channel configuration."""
    from nanobot.config.loader import load_config
    
    config = load_config()
    return config.channels.model_dump()
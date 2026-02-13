"""
Channels API routes.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class ChannelStatus(BaseModel):
    name: str
    enabled: bool
    running: bool


@router.get("/")
async def list_channels():
    """List all channels and their status."""
    return {
        "channels": [
            {"name": "telegram", "enabled": False, "running": False},
            {"name": "whatsapp", "enabled": False, "running": False},
            {"name": "discord", "enabled": False, "running": False},
            {"name": "feishu", "enabled": False, "running": False},
            {"name": "slack", "enabled": False, "running": False},
        ]
    }


@router.get("/{channel_name}/status")
async def get_channel_status(channel_name: str):
    """Get status of a specific channel."""
    return {
        "name": channel_name,
        "enabled": False,
        "running": False,
    }


@router.post("/{channel_name}/start")
async def start_channel(channel_name: str):
    """Start a channel."""
    return {"status": "started", "channel": channel_name}


@router.post("/{channel_name}/stop")
async def stop_channel(channel_name: str):
    """Stop a channel."""
    return {"status": "stopped", "channel": channel_name}
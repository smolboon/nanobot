"""API routes for nanobot server."""

from fastapi import APIRouter

from nanobot.api import chat, config, agents, channels

api_router = APIRouter()

api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
api_router.include_router(config.router, prefix="/config", tags=["config"])
api_router.include_router(agents.router, prefix="/agents", tags=["agents"])
api_router.include_router(channels.router, prefix="/channels", tags=["channels"])
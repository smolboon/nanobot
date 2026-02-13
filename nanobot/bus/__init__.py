"""Message bus module for decoupled channel-agent communication."""

from nanobot.bus.events import InboundMessage, OutboundMessage
from nanobot.bus.queue import MessageBus
from nanobot.bus.message import (
    Envelope, 
    MessageType, 
    Priority,
    ChatMessage,
    TaskMessage,
    AgentMessage,
    ToolMessage,
)
from nanobot.bus.routing import Router, Route, RouteStrategy

__all__ = [
    "MessageBus", 
    "InboundMessage", 
    "OutboundMessage",
    "Envelope",
    "MessageType",
    "Priority",
    "ChatMessage",
    "TaskMessage",
    "AgentMessage",
    "ToolMessage",
    "Router",
    "Route",
    "RouteStrategy",
]
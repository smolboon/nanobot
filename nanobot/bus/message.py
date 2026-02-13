"""Message types for the message bus."""

import json
from typing import Any, Optional
from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum


class MessageType(str, Enum):
    """Types of messages in the bus."""
    
    CHAT = "chat"
    TASK = "task"
    AGENT = "agent"
    WORKFLOW = "workflow"
    SYSTEM = "system"
    TOOL = "tool"


class Priority(str, Enum):
    """Message priority levels."""
    
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"
    URGENT = "urgent"


@dataclass
class Envelope:
    """Message envelope for the bus."""
    
    id: str
    type: MessageType
    payload: dict[str, Any]
    sender: str
    recipient: Optional[str] = None
    timestamp: str = field(default_factory=lambda: datetime.now().isoformat())
    priority: Priority = Priority.NORMAL
    metadata: dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> dict:
        """Convert to dictionary."""
        return {
            "id": self.id,
            "type": self.type.value if isinstance(self.type, Enum) else self.type,
            "payload": self.payload,
            "sender": self.sender,
            "recipient": self.recipient,
            "timestamp": self.timestamp,
            "priority": self.priority.value if isinstance(self.priority, Enum) else self.priority,
            "metadata": self.metadata,
        }
    
    def to_json(self) -> str:
        """Convert to JSON string."""
        return json.dumps(self.to_dict())
    
    @classmethod
    def from_dict(cls, data: dict) -> "Envelope":
        """Create from dictionary."""
        return cls(
            id=data["id"],
            type=MessageType(data["type"]),
            payload=data["payload"],
            sender=data["sender"],
            recipient=data.get("recipient"),
            timestamp=data.get("timestamp", datetime.now().isoformat()),
            priority=Priority(data.get("priority", "normal")),
            metadata=data.get("metadata", {}),
        )
    
    @classmethod
    def from_json(cls, json_str: str) -> "Envelope":
        """Create from JSON string."""
        return cls.from_dict(json.loads(json_str))


@dataclass
class ChatMessage:
    """Chat message payload."""
    
    content: str
    session_id: Optional[str] = None
    channel: Optional[str] = None
    reply_to: Optional[str] = None
    media: list[str] = field(default_factory=list)
    
    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class TaskMessage:
    """Task message payload."""
    
    action: str  # create, update, delete, complete
    task_id: str
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee: Optional[str] = None
    tags: list[str] = field(default_factory=list)
    
    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class AgentMessage:
    """Agent message payload."""
    
    action: str  # create, spawn, update, delete
    agent_id: str
    name: Optional[str] = None
    role: Optional[str] = None
    model: Optional[str] = None
    config: dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class ToolMessage:
    """Tool execution message payload."""
    
    tool_name: str
    arguments: dict[str, Any]
    session_id: Optional[str] = None
    timeout: Optional[int] = None
    
    def to_dict(self) -> dict:
        return asdict(self)
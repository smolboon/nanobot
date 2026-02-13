"""Channel integrations for nanobot."""

from abc import ABC, abstractmethod
from typing import Any, Optional
from dataclasses import dataclass
from datetime import datetime
import asyncio


@dataclass
class Message:
    """Represents an incoming or outgoing message."""
    id: str
    channel: str
    sender: str
    content: str
    timestamp: datetime
    metadata: dict[str, Any]
    reply_to: Optional[str] = None


class Channel(ABC):
    """Base class for channel integrations."""
    
    def __init__(self, name: str, config: dict[str, Any]):
        self.name = name
        self.config = config
        self._running = False
        self._callbacks: list[callable] = []
    
    @abstractmethod
    async def start(self) -> None:
        """Start the channel."""
        pass
    
    @abstractmethod
    async def stop(self) -> None:
        """Stop the channel."""
        pass
    
    @abstractmethod
    async def send_message(self, message: Message) -> None:
        """Send a message through the channel."""
        pass
    
    def on_message(self, callback: callable) -> None:
        """Register a callback for incoming messages."""
        self._callbacks.append(callback)
    
    async def _handle_message(self, message: Message) -> None:
        """Handle an incoming message."""
        for callback in self._callbacks:
            try:
                await callback(message)
            except Exception as e:
                print(f"Error in message callback: {e}")
    
    @property
    def is_running(self) -> bool:
        return self._running


class ChannelManager:
    """Manages all channel instances."""
    
    def __init__(self):
        self._channels: dict[str, Channel] = {}
        self._running_channels: set[str] = set()
    
    def register(self, channel: Channel) -> None:
        """Register a channel."""
        self._channels[channel.name] = channel
    
    def get(self, name: str) -> Optional[Channel]:
        """Get a channel by name."""
        return self._channels.get(name)
    
    def list_channels(self) -> list[str]:
        """List all registered channels."""
        return list(self._channels.keys())
    
    async def start_channel(self, name: str) -> None:
        """Start a channel."""
        channel = self._channels.get(name)
        if channel:
            await channel.start()
            self._running_channels.add(name)
    
    async def stop_channel(self, name: str) -> None:
        """Stop a channel."""
        channel = self._channels.get(name)
        if channel:
            await channel.stop()
            self._running_channels.discard(name)
    
    def get_status(self, name: str) -> dict:
        """Get channel status."""
        channel = self._channels.get(name)
        if not channel:
            return {"exists": False}
        
        return {
            "exists": True,
            "name": name,
            "running": channel.is_running,
        }
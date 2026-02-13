"""Message routing for the bus."""

from typing import Any, Callable, Awaitable
from dataclasses import dataclass, field
from enum import Enum
import asyncio

from loguru import logger

from nanobot.bus.message import Envelope, MessageType


class RouteStrategy(str, Enum):
    """Routing strategies."""
    
    DIRECT = "direct"  # Route to specific recipient
    BROADCAST = "broadcast"  # Send to all subscribers
    ROUND_ROBIN = "round_robin"  # Distribute across workers
    TOPIC = "topic"  # Route by topic


@dataclass
class Route:
    """A route definition."""
    
    name: str
    pattern: str  # Message type pattern (e.g., "chat.*", "task.*")
    strategy: RouteStrategy = RouteStrategy.DIRECT
    recipients: list[str] = field(default_factory=list)
    filter_fn: Callable[[Envelope], bool] | None = None


class Router:
    """Message router for the bus."""
    
    def __init__(self):
        self.routes: dict[str, Route] = {}
        self.subscribers: dict[str, list[Callable[[Envelope], Awaitable[None]]]] = {}
        self._round_robin_index: dict[str, int] = {}
    
    def add_route(self, route: Route) -> None:
        """Add a route."""
        self.routes[route.name] = route
        logger.info(f"Added route: {route.name} ({route.pattern})")
    
    def remove_route(self, name: str) -> bool:
        """Remove a route."""
        if name in self.routes:
            del self.routes[name]
            logger.info(f"Removed route: {name}")
            return True
        return False
    
    def subscribe(self, topic: str, callback: Callable[[Envelope], Awaitable[None]]) -> None:
        """Subscribe to a topic."""
        if topic not in self.subscribers:
            self.subscribers[topic] = []
        self.subscribers[topic].append(callback)
        logger.debug(f"Subscribed to topic: {topic}")
    
    def unsubscribe(self, topic: str, callback: Callable[[Envelope], Awaitable[None]]) -> None:
        """Unsubscribe from a topic."""
        if topic in self.subscribers:
            try:
                self.subscribers[topic].remove(callback)
                logger.debug(f"Unsubscribed from topic: {topic}")
            except ValueError:
                pass
    
    async def route(self, envelope: Envelope) -> list[Callable[[Envelope], Awaitable[None]]]:
        """
        Route a message and return list of target callbacks.
        
        Returns:
            List of async callbacks to invoke with the envelope.
        """
        targets: list[Callable[[Envelope], Awaitable[None]]] = []
        
        # Find matching routes
        for route in self.routes.values():
            if self._match_pattern(envelope.type, route.pattern):
                # Apply filter if present
                if route.filter_fn and not route.filter_fn(envelope):
                    continue
                
                # Get recipients based on strategy
                if route.strategy == RouteStrategy.BROADCAST:
                    # Add all subscribers to this topic
                    topic = envelope.type.value
                    if topic in self.subscribers:
                        targets.extend(self.subscribers[topic])
                elif route.strategy == RouteStrategy.DIRECT:
                    # Route to specific recipients
                    for recipient in route.recipients:
                        if recipient in self.subscribers:
                            targets.extend(self.subscribers[recipient])
                elif route.strategy == RouteStrategy.ROUND_ROBIN:
                    # Distribute across recipients
                    if route.recipients:
                        idx = self._round_robin_index.get(route.name, 0)
                        recipient = route.recipients[idx % len(route.recipients)]
                        if recipient in self.subscribers:
                            targets.extend(self.subscribers[recipient])
                        self._round_robin_index[route.name] = idx + 1
                elif route.strategy == RouteStrategy.TOPIC:
                    # Route by topic
                    topic = envelope.metadata.get("topic", envelope.type.value)
                    if topic in self.subscribers:
                        targets.extend(self.subscribers[topic])
        
        return targets
    
    def _match_pattern(self, msg_type: MessageType, pattern: str) -> bool:
        """Check if message type matches a pattern."""
        type_str = msg_type.value if isinstance(msg_type, Enum) else str(msg_type)
        
        # Exact match
        if type_str == pattern:
            return True
        
        # Wildcard match
        if pattern.endswith(".*"):
            prefix = pattern[:-2]
            return type_str.startswith(prefix)
        
        # Simple wildcard
        if "*" in pattern:
            import re
            regex_pattern = pattern.replace(".", r"\.").replace("*", ".*")
            return bool(re.match(f"^{regex_pattern}$", type_str))
        
        return False
    
    def get_routes(self) -> dict[str, Route]:
        """Get all routes."""
        return self.routes.copy()
    
    def get_subscribers(self) -> dict[str, int]:
        """Get subscriber counts by topic."""
        return {topic: len(callbacks) for topic, callbacks in self.subscribers.items()}
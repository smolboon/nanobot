"""Discord channel integration."""

import asyncio
from typing import Any
import logging
from datetime import datetime
import struct

from nanobot.channels import Channel, Message

logger = logging.getLogger(__name__)


class DiscordChannel(Channel):
    """Discord channel implementation using gateway."""
    
    def __init__(self, config: dict[str, Any]):
        super().__init__("discord", config)
        self.bot_token = config.get("bot_token", "")
        self.gateway_url = "wss://gateway.discord.gg/?v=10&encoding=json"
        self.api_url = "https://discord.com/api/v10"
        self._heartbeat_interval: int = 0
        self._session_id: str | None = None
        self._sequence: int | None = None
        self._ws: asyncio.WebSocketProtocol | None = None
    
    async def start(self) -> None:
        """Start the Discord bot."""
        if self._running:
            return
        
        if not self.bot_token:
            raise ValueError("Discord bot token not configured")
        
        logger.info("Starting Discord channel")
        self._running = True
        asyncio.create_task(self._connect())
    
    async def stop(self) -> None:
        """Stop the Discord bot."""
        self._running = False
        if self._ws:
            await self._ws.close()
    
    async def _connect(self) -> None:
        """Connect to Discord gateway."""
        import aiohttp
        
        while self._running:
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.ws_connect(self.gateway_url) as ws:
                        self._ws = ws
                        
                        async for msg in ws:
                            if not self._running:
                                break
                            
                            if msg.type == aiohttp.WSMsgType.TEXT:
                                await self._handle_payload(json.loads(msg.data))
                            elif msg.type == aiohttp.WSMsgType.ERROR:
                                break
            except Exception as e:
                logger.error(f"Discord connection error: {e}")
                await asyncio.sleep(5)
    
    async def _handle_payload(self, payload: dict) -> None:
        """Handle Discord gateway payload."""
        op = payload.get("op")
        data = payload.get("d")
        
        if op == 10:  # Hello
            self._heartbeat_interval = data.get("heartbeat_interval", 45000)
            asyncio.create_task(self._heartbeat())
            await self._identify()
        
        elif op == 11:  # Heartbeat ACK
            logger.debug("Heartbeat acknowledged")
        
        elif op == 0:  # Dispatch
            self._sequence = payload.get("s")
            event = payload.get("t")
            
            if event == "MESSAGE_CREATE":
                await self._handle_message(data)
    
    async def _identify(self) -> None:
        """Identify with Discord."""
        await self._send({
            "op": 2,
            "d": {
                "token": self.bot_token,
                "intents": 513,  # GUILD_MESSAGES | DIRECT_MESSAGES
                "properties": {
                    "os": "nanobot",
                    "browser": "nanobot",
                    "device": "nanobot",
                }
            }
        })
    
    async def _heartbeat(self) -> None:
        """Send heartbeats."""
        while self._running:
            await asyncio.sleep(self._heartbeat_interval / 1000)
            await self._send({"op": 1, "d": self._sequence})
    
    async def _send(self, payload: dict) -> None:
        """Send payload to Discord."""
        if self._ws:
            await self._ws.send_json(payload)
    
    async def send_message(self, message: Message) -> None:
        """Send a message through Discord."""
        if not self._running:
            raise RuntimeError("Discord channel not running")
        
        channel_id = message.metadata.get("channel_id")
        if not channel_id:
            raise ValueError("No channel_id in message metadata")
        
        import aiohttp
        
        headers = {"Authorization": f"Bot {self.bot_token}"}
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.api_url}/channels/{channel_id}/messages",
                headers=headers,
                json={"content": message.content}
            ) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    logger.error(f"Failed to send Discord message: {error}")
    
    async def _handle_message(self, msg: dict) -> None:
        """Handle an incoming Discord message."""
        if msg.get("author", {}).get("bot"):
            return
        
        message = Message(
            id=msg.get("id", ""),
            channel="discord",
            sender=msg.get("author", {}).get("id", ""),
            content=msg.get("content", ""),
            timestamp=datetime.now(),
            metadata={
                "channel_id": msg.get("channel_id"),
                "guild_id": msg.get("guild_id"),
                "author": msg.get("author", {}).get("username"),
            }
        )
        
        await self._handle_message(message)
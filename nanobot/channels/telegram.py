"""Telegram channel integration."""

import os
import asyncio
from typing import Any
import logging

from nanobot.channels import Channel, Message
from datetime import datetime

logger = logging.getLogger(__name__)


class TelegramChannel(Channel):
    """Telegram channel implementation."""
    
    def __init__(self, config: dict[str, Any]):
        super().__init__("telegram", config)
        self.bot_token = config.get("bot_token", "")
        self.api_url = f"https://api.telegram.org/bot{self.bot_token}"
        self._update_offset = 0
        self._polling_task: asyncio.Task | None = None
    
    async def start(self) -> None:
        """Start the Telegram bot."""
        if self._running:
            return
        
        # Verify bot token
        if not self.bot_token:
            raise ValueError("Telegram bot token not configured")
        
        # Get bot info
        try:
            async with self._session.get(f"{self.api_url}/getMe") as resp:
                if resp.status != 200:
                    raise Exception("Invalid bot token")
                me = await resp.json()
                logger.info(f"Starting Telegram bot: {me['result']['username']}")
        except Exception as e:
            logger.error(f"Failed to start Telegram bot: {e}")
            raise
        
        self._running = True
        self._polling_task = asyncio.create_task(self._poll_updates())
    
    async def stop(self) -> None:
        """Stop the Telegram bot."""
        self._running = False
        
        if self._polling_task:
            self._polling_task.cancel()
            try:
                await self._polling_task
            except asyncio.CancelledError:
                pass
    
    async def send_message(self, message: Message) -> None:
        """Send a message through Telegram."""
        if not self._running:
            raise RuntimeError("Telegram channel not running")
        
        chat_id = message.metadata.get("chat_id")
        if not chat_id:
            raise ValueError("No chat_id in message metadata")
        
        payload = {
            "chat_id": chat_id,
            "text": message.content,
        }
        
        if message.metadata.get("parse_mode"):
            payload["parse_mode"] = message.metadata["parse_mode"]
        
        async with self._session.post(
            f"{self.api_url}/sendMessage",
            json=payload
        ) as resp:
            if resp.status != 200:
                error = await resp.json()
                logger.error(f"Failed to send message: {error}")
    
    async def _poll_updates(self) -> None:
        """Poll for updates from Telegram."""
        import aiohttp
        
        async with aiohttp.ClientSession() as session:
            self._session = session
            
            while self._running:
                try:
                    params = {"offset": self._update_offset, "timeout": 30}
                    
                    async with session.get(
                        f"{self.api_url}/getUpdates",
                        params=params
                    ) as resp:
                        if resp.status != 200:
                            await asyncio.sleep(5)
                            continue
                        
                        data = await resp.json()
                        
                        for update in data.get("result", []):
                            self._update_offset = update["update_id"] + 1
                            
                            if "message" in update:
                                await self._handle_message(update["message"])
                            elif "edited_message" in update:
                                await self._handle_message(update["edited_message"])
                
                except asyncio.CancelledError:
                    break
                except Exception as e:
                    logger.error(f"Error polling updates: {e}")
                    await asyncio.sleep(5)
    
    async def _handle_message(self, msg: dict) -> None:
        """Handle an incoming Telegram message."""
        if "text" not in msg:
            return
        
        message = Message(
            id=str(msg["message_id"]),
            channel="telegram",
            sender=str(msg["from"]["id"]),
            content=msg["text"],
            timestamp=datetime.fromtimestamp(msg["date"]),
            metadata={
                "chat_id": msg["chat"]["id"],
                "username": msg["from"].get("username"),
                "first_name": msg["from"].get("first_name"),
            }
        )
        
        await self._handle_message(message)
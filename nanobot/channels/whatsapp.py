"""WhatsApp channel integration using WhatsApp Business API."""

import os
import asyncio
import hashlib
import hmac
import json
from typing import Any
import logging
from datetime import datetime

from nanobot.channels import Channel, Message

logger = logging.getLogger(__name__)


class WhatsAppChannel(Channel):
    """WhatsApp channel implementation."""
    
    def __init__(self, config: dict[str, Any]):
        super().__init__("whatsapp", config)
        self.phone_number_id = config.get("phone_number_id", "")
        self.access_token = config.get("access_token", "")
        self.verify_token = config.get("verify_token", "")
        self.api_url = f"https://graph.facebook.com/v18.0/{self.phone_number_id}"
        self._webhook_queue: asyncio.Queue | None = None
    
    def verify_webhook(self, mode: str, token: str, challenge: str) -> str:
        """Verify webhook subscription."""
        if mode == "subscribe" and token == self.verify_token:
            return challenge
        raise ValueError("Webhook verification failed")
    
    async def start(self) -> None:
        """Start the WhatsApp channel."""
        if self._running:
            return
        
        if not self.phone_number_id or not self.access_token:
            raise ValueError("WhatsApp API credentials not configured")
        
        logger.info(f"Starting WhatsApp channel for phone: {self.phone_number_id}")
        self._running = True
    
    async def stop(self) -> None:
        """Stop the WhatsApp channel."""
        self._running = False
    
    async def send_message(self, message: Message) -> None:
        """Send a message through WhatsApp."""
        if not self._running:
            raise RuntimeError("WhatsApp channel not running")
        
        recipient = message.metadata.get("phone_number")
        if not recipient:
            raise ValueError("No phone_number in message metadata")
        
        import aiohttp
        
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json",
        }
        
        payload = {
            "messaging_product": "whatsapp",
            "to": recipient,
            "type": "text",
            "text": {"body": message.content},
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.api_url}/messages",
                headers=headers,
                json=payload
            ) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    logger.error(f"Failed to send WhatsApp message: {error}")
                else:
                    result = await resp.json()
                    logger.info(f"WhatsApp message sent: {result.get('messages', [{}])[0].get('id')}")
    
    async def handle_webhook(self, payload: dict) -> None:
        """Handle incoming webhook payload."""
        for entry in payload.get("entry", []):
            for change in entry.get("changes", []):
                for msg in change.get("value", {}).get("messages", []):
                    await self._process_message(msg)
    
    async def _process_message(self, msg: dict) -> None:
        """Process an incoming WhatsApp message."""
        if msg.get("type") != "text":
            return
        
        message = Message(
            id=msg.get("id", ""),
            channel="whatsapp",
            sender=msg.get("from", ""),
            content=msg.get("text", {}).get("body", ""),
            timestamp=datetime.now(),
            metadata={
                "phone_number": msg.get("from"),
                "message_id": msg.get("id"),
            }
        )
        
        await self._handle_message(message)
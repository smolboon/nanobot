"""Feishu ( Lark ) channel integration."""

import asyncio
from typing import Any
import logging
from datetime import datetime

from nanobot.channels import Channel, Message

logger = logging.getLogger(__name__)


class FeishuChannel(Channel):
    """Feishu (Lark) channel implementation."""
    
    def __init__(self, config: dict[str, Any]):
        super().__init__("feishu", config)
        self.app_id = config.get("app_id", "")
        self.app_secret = config.get("app_secret", "")
        self.verification_token = config.get("verification_token", "")
        self.encrypt_key = config.get("encrypt_key", "")
        self.api_url = "https://open.feishu.cn/open-apis"
        self._tenant_access_token: str | None = None
        self._token_expires_at: float = 0
    
    async def start(self) -> None:
        """Start the Feishu channel."""
        if self._running:
            return
        
        if not self.app_id or not self.app_secret:
            raise ValueError("Feishu app credentials not configured")
        
        logger.info("Starting Feishu channel")
        
        # Get tenant access token
        await self._refresh_token()
        
        self._running = True
    
    async def stop(self) -> None:
        """Stop the Feishu channel."""
        self._running = False
    
    async def _refresh_token(self) -> None:
        """Refresh the tenant access token."""
        import aiohttp
        
        url = f"{self.api_url}/auth/v3/tenant_access_token/internal"
        payload = {
            "app_id": self.app_id,
            "app_secret": self.app_secret,
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload) as resp:
                if resp.status != 200:
                    raise Exception("Failed to get Feishu token")
                
                data = await resp.json()
                self._tenant_access_token = data.get("tenant_access_token")
                self._token_expires_at = datetime.now().timestamp() + data.get("expire", 3600)
    
    async def _get_headers(self) -> dict:
        """Get headers with current token."""
        if not self._tenant_access_token or datetime.now().timestamp() > self._token_expires_at:
            await self._refresh_token()
        
        return {
            "Authorization": f"Bearer {self._tenant_access_token}",
            "Content-Type": "application/json; charset=utf-8",
        }
    
    async def send_message(self, message: Message) -> None:
        """Send a message through Feishu."""
        if not self._running:
            raise RuntimeError("Feishu channel not running")
        
        receive_id = message.metadata.get("receive_id")
        receive_id_type = message.metadata.get("receive_id_type", "open_id")
        
        if not receive_id:
            raise ValueError("No receive_id in message metadata")
        
        import aiohttp
        
        url = f"{self.api_url}/im/v1/messages"
        params = {
            "receive_id_type": receive_id_type,
        }
        
        payload = {
            "receive_id": receive_id,
            "msg_type": "text",
            "content": json.dumps({"text": message.content}),
        }
        
        headers = await self._get_headers()
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                url,
                headers=headers,
                params=params,
                json=payload
            ) as resp:
                if resp.status != 200:
                    error = await resp.text()
                    logger.error(f"Failed to send Feishu message: {error}")
                else:
                    logger.info("Feishu message sent successfully")
    
    async def handle_webhook(self, payload: dict) -> None:
        """Handle incoming webhook event."""
        import aiohttp
        
        # Verify verification token
        challenge = payload.get("challenge")
        if challenge:
            # This is a verification request
            return {"challenge": challenge}
        
        # Handle callback events
        event = payload.get("event", {})
        msg_type = event.get("msg_type")
        
        if msg_type == "text":
            message = Message(
                id=event.get("message_id", ""),
                channel="feishu",
                sender=event.get("sender_id", {}).get("open_id", ""),
                content=event.get("message", {}).get("text", ""),
                timestamp=datetime.now(),
                metadata={
                    "receive_id": event.get("sender_id", {}).get("open_id"),
                    "message_id": event.get("message_id"),
                }
            )
            
            await self._handle_message(message)


import json
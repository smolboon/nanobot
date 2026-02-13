"""WebSocket gateway for GUI connections."""

import asyncio
import json
from typing import Any

import websockets
from loguru import logger

from nanobot.bus.events import InboundMessage, OutboundMessage
from nanobot.bus.queue import MessageBus


class WebSocketGateway:
    """
    WebSocket gateway for GUI connections.
    
    Allows the GUI to connect via WebSocket and send/receive messages
    through the same message bus as other channels.
    """
    
    def __init__(self, host: str = "127.0.0.1", port: int = 18791):
        self.host = host
        self.port = port
        self.bus: MessageBus | None = None
        self.clients: set[websockets.WebSocketServerProtocol] = set()
        self._running = False
    
    def set_bus(self, bus: MessageBus) -> None:
        """Set the message bus for this gateway."""
        self.bus = bus
    
    async def start(self) -> None:
        """Start the WebSocket gateway server."""
        self._running = True
        logger.info(f"Starting WebSocket gateway on ws://{self.host}:{self.port}")
        
        async with websockets.serve(self._handle_client, self.host, self.port):
            logger.info(f"WebSocket gateway listening on ws://{self.host}:{self.port}")
            
            # Run the outbound dispatcher
            await self._dispatch_outbound()
    
    async def stop(self) -> None:
        """Stop the WebSocket gateway."""
        self._running = False
        for client in self.clients:
            await client.close()
        self.clients.clear()
        logger.info("WebSocket gateway stopped")
    
    async def _handle_client(self, websocket: websockets.WebSocketServerProtocol, path: str) -> None:
        """Handle a client connection."""
        self.clients.add(websocket)
        logger.info(f"WebSocket client connected from {websocket.remote_address}")
        
        try:
            async for message in websocket:
                await self._handle_message(websocket, message)
        except websockets.exceptions.ConnectionClosed:
            pass
        finally:
            self.clients.remove(websocket)
            logger.info(f"WebSocket client disconnected")
    
    async def _handle_message(self, websocket: websockets.WebSocketServerProtocol, raw: str) -> None:
        """Handle an incoming WebSocket message from the GUI."""
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            logger.warning(f"Invalid JSON from WebSocket client: {raw[:100]}")
            return
        
        msg_type = data.get("type")
        
        if msg_type == "chat:send":
            # GUI sending a chat message
            payload = data.get("payload", {})
            content = payload.get("content", "")
            session_id = payload.get("sessionId", "gui:direct")
            agent_id = payload.get("agentId")
            
            if not content:
                return
            
            # Extract channel and chat_id from session
            parts = session_id.split(":", 1)
            channel = "gui"
            chat_id = parts[1] if len(parts) > 1 else "direct"
            
            # Create inbound message
            msg = InboundMessage(
                channel=channel,
                sender_id="gui_user",
                chat_id=chat_id,
                content=content,
                metadata={
                    "session_id": session_id,
                    "agent_id": agent_id,
                    "websocket": websocket,
                }
            )
            
            if self.bus:
                await self.bus.publish_inbound(msg)
        
        elif msg_type == "ping":
            # Ping/pong for keepalive
            await websocket.send(json.dumps({"type": "pong", "timestamp": data.get("timestamp")}))
        
        else:
            logger.warning(f"Unknown WebSocket message type: {msg_type}")
    
    async def _dispatch_outbound(self) -> None:
        """Dispatch outbound messages to connected GUI clients."""
        while self._running:
            try:
                if not self.bus:
                    await asyncio.sleep(1)
                    continue
                
                msg = await asyncio.wait_for(
                    self.bus.consume_outbound(),
                    timeout=1.0
                )
                
                # Check if this message should go to a GUI client
                # Messages with gui channel or metadata with websocket reference
                if msg.channel == "gui":
                    # Broadcast to all GUI clients
                    payload = {
                        "type": "chat:receive",
                        "payload": {
                            "content": msg.content,
                            "sessionId": f"gui:{msg.chat_id}",
                            "messageId": id(msg),
                        },
                        "timestamp": asyncio.get_event_loop().time()
                    }
                    await self._broadcast(json.dumps(payload))
                
                # Also check outbound messages for GUI subscribers
                for client in list(self.clients):
                    try:
                        # Check if client is waiting for this chat_id
                        # For now, broadcast all messages to all GUI clients
                        payload = {
                            "type": "chat:receive",
                            "payload": {
                                "content": msg.content,
                                "sessionId": f"gui:{msg.chat_id}",
                                "messageId": id(msg),
                            },
                            "timestamp": asyncio.get_event_loop().time()
                        }
                        await client.send(json.dumps(payload))
                    except Exception as e:
                        logger.warning(f"Error sending to GUI client: {e}")
                        
            except asyncio.TimeoutError:
                continue
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in WebSocket dispatcher: {e}")
    
    async def _broadcast(self, message: str) -> None:
        """Broadcast a message to all connected clients."""
        for client in list(self.clients):
            try:
                await client.send(message)
            except Exception as e:
                logger.warning(f"Error broadcasting to client: {e}")
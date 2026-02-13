"""
Chat API routes for nanobot server.
"""

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from typing import Optional, Any
import asyncio
import json

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    agent_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    session_id: str
    tool_calls: list[dict] = []


# Store active connections
active_connections: dict[str, WebSocket] = {}


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time chat."""
    session_id = None
    
    try:
        await websocket.accept()
        
        # Wait for auth message
        try:
            auth_data = await asyncio.wait_for(websocket.receive_text(), timeout=10)
            auth = json.loads(auth_data)
            session_id = auth.get("session_id", "default")
        except asyncio.TimeoutError:
            await websocket.close(code=4001, reason="Auth timeout")
            return
        
        active_connections[session_id] = websocket
        
        # Send ready message
        await websocket.send_json({
            "type": "ready",
            "session_id": session_id
        })
        
        # Handle messages
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            msg_type = message.get("type")
            
            if msg_type == "chat":
                content = message.get("content", "")
                
                # Process through agent (placeholder - would integrate with AgentLoop)
                response_text = f"Echo: {content}"
                
                await websocket.send_json({
                    "type": "response",
                    "content": response_text,
                    "session_id": session_id
                })
            
            elif msg_type == "ping":
                await websocket.send_json({
                    "type": "pong",
                    "timestamp": message.get("timestamp")
                })
            
            elif msg_type == "stop":
                break
                
    except WebSocketDisconnect:
        pass
    finally:
        if session_id and session_id in active_connections:
            del active_connections[session_id]


@router.post("/send", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    """Send a chat message and get a response."""
    # Placeholder - would integrate with AgentLoop
    return ChatResponse(
        response=f"Received: {request.message}",
        session_id=request.session_id or "default",
        tool_calls=[]
    )


@router.get("/sessions/{session_id}/history")
async def get_session_history(session_id: str):
    """Get chat history for a session."""
    # Placeholder - would load from SessionManager
    return {
        "session_id": session_id,
        "messages": []
    }
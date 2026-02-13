"""Query helpers for nanobot database."""

from typing import Optional
from datetime import datetime, timedelta
from sqlalchemy import func

from nanobot.db import (
    Session, Conversation, Message, AgentExecution,
    get_session, get_or_create_conversation, add_message, get_conversation_messages
)


def get_recent_conversations(limit: int = 50) -> list[dict]:
    """Get recent conversations."""
    session = get_session()
    
    conversations = session.query(Conversation).order_by(
        Conversation.updated_at.desc()
    ).limit(limit).all()
    
    session.close()
    
    return [
        {
            "session_id": c.session_id,
            "agent_id": c.agent_id,
            "created_at": c.created_at.isoformat(),
            "updated_at": c.updated_at.isoformat(),
        }
        for c in conversations
    ]


def search_messages(query: str, limit: int = 100) -> list[dict]:
    """Search messages by content."""
    session = get_session()
    
    messages = session.query(Message).filter(
        Message.content.like(f"%{query}%")
    ).limit(limit).all()
    
    session.close()
    
    return [
        {
            "id": m.id,
            "conversation_id": m.conversation_id,
            "role": m.role,
            "content": m.content,
            "created_at": m.created_at.isoformat(),
        }
        for m in messages
    ]


def get_agent_stats(agent_id: str, days: int = 7) -> dict:
    """Get agent execution statistics."""
    session = get_session()
    
    since = datetime.utcnow() - timedelta(days=days)
    
    stats = session.query(
        func.count(AgentExecution.id).label("total_executions"),
        func.sum(AgentExecution.tokens_used).label("total_tokens"),
        func.avg(AgentExecution.duration_ms).label("avg_duration_ms"),
    ).filter(
        AgentExecution.agent_id == agent_id,
        AgentExecution.created_at >= since
    ).first()
    
    session.close()
    
    return {
        "total_executions": stats.total_executions or 0,
        "total_tokens": stats.total_tokens or 0,
        "avg_duration_ms": stats.avg_duration_ms or 0,
        "days": days,
    }


def get_channel_usage(channel: str, days: int = 30) -> dict:
    """Get channel usage statistics."""
    session = get_session()
    
    since = datetime.utcnow() - timedelta(days=days)
    
    # This would require adding channel to the message table
    # For now, return placeholder
    
    session.close()
    
    return {
        "channel": channel,
        "days": days,
        "message_count": 0,
    }
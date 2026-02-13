"""Database module for nanobot."""

from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
from pathlib import Path
from typing import Optional

Base = declarative_base()


class Conversation(Base):
    """Conversation model."""
    __tablename__ = "conversations"
    
    id = Column(Integer, primary_key=True)
    session_id = Column(String(255), unique=True, nullable=False)
    agent_id = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    metadata = Column(JSON, default={})


class Message(Base):
    """Message model."""
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True)
    conversation_id = Column(Integer, nullable=False)
    role = Column(String(50), nullable=False)  # user, assistant, system
    content = Column(Text, nullable=False)
    tool_calls = Column(JSON, default=[])
    created_at = Column(DateTime, default=datetime.utcnow)
    metadata = Column(JSON, default={})


class AgentExecution(Base):
    """Agent execution log."""
    __tablename__ = "agent_executions"
    
    id = Column(Integer, primary_key=True)
    agent_id = Column(String(255), nullable=False)
    session_id = Column(String(255), nullable=False)
    input_text = Column(Text, nullable=False)
    output_text = Column(Text, nullable=False)
    tool_calls = Column(JSON, default=[])
    tokens_used = Column(Integer, default=0)
    duration_ms = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


def get_db_path() -> Path:
    """Get the database file path."""
    return Path.home() / ".nanobot" / "nanobot.db"


def get_engine():
    """Create database engine."""
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    
    engine = create_engine(f"sqlite:///{db_path}")
    Base.metadata.create_all(engine)
    return engine


def get_session() -> Session:
    """Get a database session."""
    engine = get_engine()
    Session = sessionmaker(bind=engine)
    return Session()


class DatabaseManager:
    """Database manager."""
    
    def __init__(self):
        self.engine = get_engine()
        self.Session = sessionmaker(bind=self.engine)
    
    def create_session(self) -> Session:
        """Create a new session."""
        return self.Session()
    
    def get_or_create_conversation(self, session: Session, session_id: str, agent_id: str) -> Conversation:
        """Get or create a conversation."""
        conv = session.query(Conversation).filter_by(session_id=session_id).first()
        
        if not conv:
            conv = Conversation(session_id=session_id, agent_id=agent_id)
            session.add(conv)
            session.commit()
        
        return conv
    
    def add_message(
        self,
        session: Session,
        conversation_id: int,
        role: str,
        content: str,
        tool_calls: list = None,
        metadata: dict = None
    ) -> Message:
        """Add a message to a conversation."""
        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content,
            tool_calls=tool_calls or [],
            metadata=metadata or {}
        )
        session.add(message)
        session.commit()
        return message
    
    def get_conversation_messages(self, session: Session, conversation_id: int) -> list[Message]:
        """Get all messages for a conversation."""
        return session.query(Message).filter_by(
            conversation_id=conversation_id
        ).order_by(Message.created_at).all()
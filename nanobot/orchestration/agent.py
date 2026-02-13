"""Agent orchestration logic."""

import asyncio
from typing import Any, Optional
from dataclasses import dataclass, field

from loguru import logger


@dataclass
class AgentConfig:
    """Configuration for an agent."""
    
    name: str
    model: str
    temperature: float = 0.7
    max_tokens: int = 4096
    system_prompt: str = ""
    tools: list[str] = field(default_factory=list)


@dataclass
class Message:
    """A message in the agent conversation."""
    
    role: str  # 'user', 'assistant', 'system'
    content: str
    tool_calls: list[dict] = field(default_factory=list)
    tool_results: list[dict] = field(default_factory=list)


class Agent:
    """Simple agent for processing messages."""
    
    def __init__(self, config: AgentConfig):
        self.config = config
        self.messages: list[Message] = []
        
    def add_message(self, role: str, content: str) -> None:
        """Add a message to the conversation."""
        self.messages.append(Message(role=role, content=content))
    
    async def process(self, user_input: str) -> str:
        """Process a user message and return response."""
        # Add user message
        self.add_message('user', user_input)
        
        # Build context
        context = self._build_context()
        
        # Simple echo response for now
        # In full implementation, this would call the LLM
        response = f"Agent '{self.config.name}' received: {user_input}"
        
        # Add assistant response
        self.add_message('assistant', response)
        
        return response
    
    def _build_context(self) -> list[dict]:
        """Build context messages for LLM."""
        messages = []
        
        # Add system prompt
        if self.config.system_prompt:
            messages.append({
                'role': 'system',
                'content': self.config.system_prompt
            })
        
        # Add conversation history
        for msg in self.messages:
            messages.append({
                'role': msg.role,
                'content': msg.content
            })
        
        return messages
    
    def reset(self) -> None:
        """Reset conversation history."""
        self.messages.clear()


class AgentManager:
    """Manages multiple agents."""
    
    def __init__(self):
        self.agents: dict[str, Agent] = {}
    
    def create_agent(self, agent_id: str, config: AgentConfig) -> Agent:
        """Create a new agent."""
        agent = Agent(config)
        self.agents[agent_id] = agent
        logger.info(f"Created agent: {agent_id}")
        return agent
    
    def get_agent(self, agent_id: str) -> Optional[Agent]:
        """Get an agent by ID."""
        return self.agents.get(agent_id)
    
    def remove_agent(self, agent_id: str) -> bool:
        """Remove an agent."""
        if agent_id in self.agents:
            del self.agents[agent_id]
            logger.info(f"Removed agent: {agent_id}")
            return True
        return False
    
    def list_agents(self) -> list[str]:
        """List all agent IDs."""
        return list(self.agents.keys())
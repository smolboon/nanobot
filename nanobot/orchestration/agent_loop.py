"""Simple agent loop for processing messages."""

import asyncio
from typing import Optional

from loguru import logger


class AgentLoop:
    """Simple agent loop for processing chat messages."""
    
    def __init__(self, config, agent_id: str = "default"):
        self.config = config
        self.agent_id = agent_id
        self._running = False
        
    async def process_message(self, message: str) -> str:
        """Process a single message and return response."""
        logger.info(f"Processing message: {message[:50]}...")
        
        # Simple echo for now - would integrate with LLM in full implementation
        response = f"I received: {message}"
        
        return response
    
    async def run(self) -> None:
        """Run the agent loop."""
        self._running = True
        logger.info(f"Agent loop started for agent: {self.agent_id}")
        
        while self._running:
            await asyncio.sleep(1)
    
    def stop(self) -> None:
        """Stop the agent loop."""
        self._running = False
        logger.info("Agent loop stopped")
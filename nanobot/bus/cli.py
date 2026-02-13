"""CLI commands for nanobot."""

import asyncio
import json
from pathlib import Path

import click
from loguru import logger

from nanobot.__about__ import __version__
from nanobot.bus.gateway import WebSocketGateway
from nanobot.bus.queue import MessageBus
from nanobot.config import Config
from nanobot.orchestration.agent_loop import AgentLoop


@click.group()
@click.version_option(__version__)
def cli():
    """nanobot - Ultra-lightweight personal AI assistant"""
    pass


@cli.command()
def gateway(host: str = "127.0.0.1", port: int = 18791):
    """Start the WebSocket gateway for GUI connections."""
    logger.info(f"Starting WebSocket gateway on {host}:{port}")
    
    async def run():
        config = Config.load()
        bus = MessageBus()
        
        gateway_ws = WebSocketGateway(host=host, port=port)
        gateway_ws.set_bus(bus)
        
        await gateway_ws.start()
        
        try:
            await asyncio.Future()  # Run forever
        except KeyboardInterrupt:
            logger.info("Shutting down gateway...")
            await gateway_ws.stop()
    
    asyncio.run(run())


@cli.command()
def chat(agent: str = "default"):
    """Start an interactive chat session."""
    logger.info(f"Starting chat with agent: {agent}")
    
    async def run():
        config = Config.load()
        
        # Create a simple chat loop
        loop = AgentLoop(config=config, agent_id=agent)
        
        print(f"🐈 nanobot chat (agent: {agent})")
        print("Type 'exit' or 'quit' to end the session\n")
        
        while True:
            try:
                user_input = input("You: ").strip()
                
                if user_input.lower() in ('exit', 'quit'):
                    break
                
                if not user_input:
                    continue
                
                response = await loop.process_message(user_input)
                print(f"\nAgent: {response}\n")
                
            except KeyboardInterrupt:
                break
            except Exception as e:
                logger.error(f"Error: {e}")
        
        print("\nGoodbye!")
    
    asyncio.run(run())


@cli.command()
def run_workflow(workflow_id: str):
    """Run a specific workflow."""
    logger.info(f"Running workflow: {workflow_id}")
    
    async def run():
        # Load workflow from config
        config = Config.load()
        workflows = config.get('workflows', {})
        
        if workflow_id not in workflows:
            logger.error(f"Workflow '{workflow_id}' not found")
            return
        
        workflow_config = workflows[workflow_id]
        logger.info(f"Executing workflow: {workflow_config}")
        
        # Execute workflow (placeholder)
        logger.info("Workflow execution complete")
    
    asyncio.run(run())


@cli.command()
def config_init():
    """Initialize nanobot configuration."""
    config_path = Path.home() / ".nanobot" / "config.json"
    
    if config_path.exists():
        click.confirm("Config already exists. Overwrite?", abort=True)
    
    config_path.parent.mkdir(parents=True, exist_ok=True)
    
    default_config = {
        "providers": {
            "anthropic": {
                "api_key": "",
                "enabled": True,
            }
        },
        "agents": {
            "default": {
                "model": "claude-3-sonnet-20240229",
                "temperature": 0.7,
            }
        },
        "workflows": {},
    }
    
    with open(config_path, 'w') as f:
        json.dump(default_config, f, indent=2)
    
    logger.info(f"Config created at {config_path}")
    print(f"Configuration initialized at {config_path}")
    print("Please add your API keys to the config file.")


@cli.command()
def status():
    """Show nanobot status."""
    config = Config.load()
    
    print("🐈 nanobot status")
    print("=" * 30)
    print(f"Version: {__version__}")
    print(f"Config: {config.config_path}")
    print()
    print("Providers:")
    for name, provider in config.get('providers', {}).items():
        enabled = "✓" if provider.get('enabled') else "✗"
        print(f"  [{enabled}] {name}")
    print()
    print("Agents:")
    for name, agent in config.get('agents', {}).items():
        print(f"  - {name}: {agent.get('model', 'N/A')}")


if __name__ == "__main__":
    cli()
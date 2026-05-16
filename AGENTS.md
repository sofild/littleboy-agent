# LittleBoy Agent - Agent Configuration

## Project Overview

LittleBoy Agent is a powerful universal AI agent system built with TypeScript and Node.js.
It supports both CLI and Web modes, with features including:

- Session-based architecture with append-only event logs
- Comprehensive tool system with permission management
- Dynamic skills and MCP integration
- Self-evolution capabilities
- Sandboxed execution environment

## Architecture

### Core Components

1. **Session Manager** (`src/core/session.ts`)
   - Append-only event log
   - Immutable, serializable, replayable
   - Single source of truth

2. **Agent Harness** (`src/core/harness.ts`)
   - Stateless orchestration loop
   - 7 continue sites for error recovery
   - Tool execution with concurrency control

3. **Context Compressor** (`src/core/compressor.ts`)
   - Four-level compression pipeline
   - Progressive compression strategy
   - State recovery after compression

4. **Permission Manager** (`src/core/permissions.ts`)
   - 5 permission modes
   - 7-level rule hierarchy
   - 6-layer defense

### Tool System

Available tools:
- `ReadFile` - Read file contents
- `WriteFile` - Write to files
- `EditFile` - Edit files with string replacement
- `ListDirectory` - List directory contents
- `Fetch` - HTTP requests
- `Search` - Web search
- `Bash` - Shell command execution

### Memory System

Four-category memory:
- User preferences
- Feedback
- Project decisions
- References

### Self-Evolution

The agent can learn from interactions and improve over time:
- Pattern extraction
- Tool optimization
- Plan generation

## Development

### Building

```bash
npm install
npm run build
```

### Running

CLI mode:
```bash
npm run cli
```

Web mode:
```bash
npm run web
```

### Testing

```bash
npm test
```

## Configuration

Copy `.env.example` to `.env` and configure your settings.

## Skills

Skills are defined in the `skills/` directory. Each skill has:
- `skill.json` - Skill definition
- Tools it can use
- System prompts

## MCP Integration

MCP servers can be configured in `mcp.json`.

Supported transports:
- stdio
- SSE
- WebSocket
- In-process
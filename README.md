# 🤖 LittleBoy Agent

A powerful universal AI agent system built with TypeScript and Node.js, supporting both CLI and Web modes.

## Features

- **🔄 Session-based Architecture**: Append-only event logs for complete traceability
- **🛠️ Comprehensive Tool System**: File operations, web search, HTTP requests, shell commands
- **🔒 Permission Management**: 5 modes × 7-level rule hierarchy with 6-layer defense
- **🧠 Self-Evolution**: Learn from interactions and improve over time
- **🌐 Dual Mode**: CLI and Web interfaces
- **📦 Skills & MCP**: Dynamic skill loading and Model Context Protocol integration
- **🏝️ Sandboxed Execution**: Isolated environment for safe operation

## Quick Start

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd littleboy-agent

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your ANTHROPIC_API_KEY
```

### CLI Mode

```bash
# Start interactive chat
npm run cli

# Run a single prompt
npm run cli run "Your prompt here"
```

### Web Mode

```bash
# Start the web server
npm run web

# Open http://localhost:3000 in your browser
```

## Architecture

```
Session（会话）= 追加式事件日志
  ├── 不可变、可序列化、可回放
  └── 系统的唯一事实来源

Harness（编排器）= 无状态编排循环
  ├── 全部输入来自Session日志
  └── 可随时崩溃、重启、迁移

Sandbox（沙箱）= 隔离执行环境
  ├── 文件系统隔离
  ├── 网络隔离
  └── 进程隔离
```

## Tool System

### Built-in Tools

| Tool | Description | Read Only |
|------|-------------|-----------|
| ReadFile | Read file contents | ✅ |
| WriteFile | Write to files | ❌ |
| EditFile | Edit files with replacement | ❌ |
| ListDirectory | List directory contents | ✅ |
| Fetch | HTTP requests | ✅ |
| Search | Web search | ✅ |
| Bash | Shell command execution | ❌ |

### Tool Execution Lifecycle

1. Zod Schema validation
2. Tool-specific validation
3. PreToolUse Hook
4. Permission resolution
5. Actual tool execution
6. PostToolUse Hook
7. Convert to API format

## Permission System

### Modes

- `default` - Ask for sensitive operations
- `acceptEdits` - Auto-approve file edits
- `bypassPermissions` - Auto-approve everything (dangerous)
- `dontAsk` - Auto-reject operations requiring approval
- `plan` - Read-only + plan files

### Rule Hierarchy

1. CLI parameters
2. Session commands
3. Flag settings
4. Policy settings
5. Local settings
6. Project settings
7. User settings

## Skills

Skills are defined in the `skills/` directory:

```json
{
  "name": "code-review",
  "description": "Code review skill",
  "version": "1.0.0",
  "tools": ["ReadFile", "ListDirectory"],
  "prompts": {
    "system": "You are a code reviewer..."
  }
}
```

## MCP Integration

Configure MCP servers in `mcp.json`:

```json
{
  "servers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem"],
      "transport": "stdio"
    }
  }
}
```

## Self-Evolution

The agent automatically:
- Extracts patterns from interactions
- Optimizes tool usage
- Generates improvement plans
- Consolidates memories

## Configuration

Environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `ANTHROPIC_API_KEY` | Anthropic API key | Required |
| `DEFAULT_MODEL` | Default model | claude-sonnet-4-20250514 |
| `DEFAULT_TEMPERATURE` | Temperature | 0.7 |
| `MAX_TOKENS` | Max tokens | 4096 |
| `PORT` | Web server port | 3000 |
| `LOG_LEVEL` | Logging level | info |

## Development

```bash
# Build
npm run build

# Development with hot reload
npm run dev

# Type checking
npm run typecheck

# Linting
npm run lint

# Testing
npm test
```

## License

MIT
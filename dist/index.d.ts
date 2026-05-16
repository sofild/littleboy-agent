/**
 * LittleBoy Agent - Main Entry Point
 *
 * A powerful universal AI agent system supporting CLI and Web modes.
 * Features:
 * - Session-based architecture with append-only event logs
 * - Tool system with permission management
 * - Skills and MCP integration
 * - Self-evolution capabilities
 * - CLI and Web interfaces
 */
import { AgentHarness } from './core/harness.js';
import { AgentConfig, PermissionMode } from './types.js';
import { getDefaultTools } from './tools/index.js';
import { SkillsManager } from './skills/manager.js';
import { MCPManager } from './mcp/manager.js';
import { MemoryManager } from './memory/manager.js';
import { EvolutionManager } from './evolution/manager.js';
import { HookManager } from './core/hooks.js';
export { AgentHarness, AgentConfig, PermissionMode, getDefaultTools, SkillsManager, MCPManager, MemoryManager, EvolutionManager, HookManager, };
declare const _default: {
    AgentHarness: typeof AgentHarness;
    getDefaultTools: typeof getDefaultTools;
    SkillsManager: typeof SkillsManager;
    MCPManager: typeof MCPManager;
    MemoryManager: typeof MemoryManager;
    EvolutionManager: typeof EvolutionManager;
    HookManager: typeof HookManager;
};
export default _default;
//# sourceMappingURL=index.d.ts.map
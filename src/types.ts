/**
 * Core type definitions for the Agent system
 */

import { z } from 'zod';

// ============================================================================
// Session Types
// ============================================================================

export interface SessionEvent {
  id: string;
  timestamp: number;
  type: 'user_message' | 'assistant_message' | 'tool_use' | 'tool_result' | 'system_message' | 'compact' | 'error';
  data: unknown;
}

export interface Session {
  id: string;
  events: SessionEvent[];
  createdAt: number;
  updatedAt: number;
  metadata: Record<string, unknown>;
}

// ============================================================================
// Tool Types
// ============================================================================

export interface ToolProgressData {
  current: number;
  total: number;
  message?: string;
}

export interface ToolResult<T = unknown> {
  success: boolean;
  data: T;
  error?: string;
  metadata?: Record<string, unknown>;
  toolUseId?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export interface PermissionDecision {
  allowed: boolean;
  reason?: string;
  modifiedInput?: unknown;
}

export interface ToolDefinition<Input = unknown, Output = unknown> {
  name: string;
  aliases?: string[];
  description: string;
  inputSchema: z.ZodType<Input>;
  outputSchema?: z.ZodType<Output>;
  validateInput(input: unknown): Promise<ValidationResult>;
  call(args: Input, context: ToolContext, progressCallback?: (progress: ToolProgressData) => void): Promise<ToolResult<Output>>;
  checkPermissions(args: Input, context: ToolContext): Promise<PermissionDecision>;
  isConcurrencySafe(args: Input): boolean;
  isDestructive(args: Input): boolean;
  isReadOnly(): boolean;
  isEnabled(): boolean;
  interruptBehavior(): 'cancel' | 'block';
  requiresUserInteraction(): boolean;
}

export interface ToolContext {
  sessionId: string;
  userId?: string;
  workingDirectory: string;
  permissions: PermissionMode;
  metadata: Record<string, unknown>;
}

// ============================================================================
// Permission Types
// ============================================================================

export type PermissionMode =
  | 'default'
  | 'acceptEdits'
  | 'bypassPermissions'
  | 'dontAsk'
  | 'plan'
  | 'auto'
  | 'bubble';

export interface PermissionRule {
  source: PermissionRuleSource;
  ruleBehavior: 'allow' | 'deny' | 'ask';
  ruleValue: {
    toolName: string;
    ruleContent?: string;
  };
}

export type PermissionRuleSource =
  | 'cliArg'
  | 'command'
  | 'flagSettings'
  | 'policySettings'
  | 'localSettings'
  | 'projectSettings'
  | 'userSettings';

// ============================================================================
// Hook Types
// ============================================================================

export type HookEvent =
  | 'PreToolUse'
  | 'PostToolUse'
  | 'PostToolUseFailure'
  | 'PermissionRequest'
  | 'PermissionDenied'
  | 'SessionStart'
  | 'SessionEnd'
  | 'Stop'
  | 'StopFailure'
  | 'UserPromptSubmit'
  | 'SubagentStart'
  | 'SubagentStop'
  | 'TeammateIdle'
  | 'TaskCreated'
  | 'TaskCompleted'
  | 'PreCompact'
  | 'PostCompact'
  | 'Setup'
  | 'Notification'
  | 'Elicitation'
  | 'ElicitationResult'
  | 'ConfigChange'
  | 'CwdChanged'
  | 'FileChanged'
  | 'WorktreeCreate'
  | 'WorktreeRemove'
  | 'InstructionsLoaded';

export interface HookDefinition {
  event: HookEvent;
  type: 'command' | 'prompt' | 'http' | 'agent';
  handler: HookHandler;
  priority: number;
}

export type HookHandler = (context: HookContext) => Promise<HookResult>;

export interface HookContext {
  event: HookEvent;
  sessionId: string;
  data: unknown;
  metadata: Record<string, unknown>;
}

export interface HookResult {
  success: boolean;
  blocked?: boolean;
  modifiedData?: unknown;
  message?: string;
}

// ============================================================================
// Memory Types
// ============================================================================

export interface Memory {
  id: string;
  name: string;
  description: string;
  type: 'user' | 'feedback' | 'project' | 'reference';
  content: string;
  createdAt: number;
  updatedAt: number;
  relevance: number;
}

// ============================================================================
// Skill Types
// ============================================================================

export interface Skill {
  name: string;
  description: string;
  version: string;
  tools: string[];
  prompts: Record<string, string>;
  metadata: Record<string, unknown>;
}

// ============================================================================
// MCP Types
// ============================================================================

export interface MCPConfig {
  servers: Record<string, MCPServerConfig>;
}

export interface MCPServerConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
  transport: 'stdio' | 'sse' | 'websocket' | 'inprocess';
}

// ============================================================================
// Agent Types
// ============================================================================

export interface AgentConfig {
  model: string;
  maxTokens: number;
  temperature: number;
  permissionMode: PermissionMode;
  workingDirectory: string;
  skills: string[];
  mcpServers: string[];
  hooks: HookDefinition[];
  memoryEnabled: boolean;
  autoCompact: boolean;
  maxTurns: number;
}

export interface AgentState {
  session: Session;
  config: AgentConfig;
  tools: Map<string, ToolDefinition>;
  skills: Map<string, Skill>;
  memory: Memory[];
  hooks: Map<HookEvent, HookDefinition[]>;
  isRunning: boolean;
  turnCount: number;
}

// ============================================================================
// Evolution Types
// ============================================================================

export interface EvolutionPlan {
  id: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  createdAt: number;
  completedAt?: number;
}

export interface SelfEvolution {
  plans: EvolutionPlan[];
  lastEvolutionTime: number;
  evolutionCount: number;
  learnedPatterns: string[];
}
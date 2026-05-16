/**
 * Harness - Stateless orchestration loop
 *
 * The Harness is the brain of the agent system. It reads from the Session,
 * makes decisions, and dispatches tool calls. It is completely stateless
 * and can be restarted at any time without losing context.
 */
import { AgentConfig, ToolDefinition } from '../types.js';
export interface HarnessOptions {
    apiKey: string;
    baseURL?: string;
    model?: string;
    maxTokens?: number;
    temperature?: number;
}
export declare class AgentHarness {
    private apiKey;
    private baseURL;
    private sessionManager;
    private compressor;
    private hookManager;
    private tools;
    private config;
    private isRunning;
    private turnCount;
    private reasoningContent;
    constructor(options: HarnessOptions, config: AgentConfig);
    /**
     * Register a tool
     */
    registerTool(tool: ToolDefinition): void;
    /**
     * Register multiple tools
     */
    registerTools(tools: ToolDefinition[]): void;
    /**
     * Start the agent loop
     */
    start(initialPrompt: string, sessionId?: string): Promise<string>;
    /**
     * Send a follow-up message to an existing session
     */
    sendMessage(sessionId: string, content: string): Promise<void>;
    /**
     * Main agent loop with 7 continue sites
     */
    private runLoop;
    /**
     * Build messages for LLM API
     */
    private buildMessages;
    /**
     * Build system prompt
     */
    private buildSystemPrompt;
    /**
     * Call LLM API (OpenAI compatible)
     */
    private callLLM;
    /**
     * Execute tools with permission checks
     */
    private executeTools;
    /**
     * Execute a single tool with full lifecycle
     */
    private executeSingleTool;
    /**
     * Partition tools by concurrency safety
     */
    private partitionTools;
    /**
     * Check if we should compact context
     */
    private shouldCompact;
    /**
     * Check if we should stop
     */
    private shouldStop;
    /**
     * Terminate the agent loop
     */
    private terminate;
    /**
     * Handle errors with recovery
     */
    private handleError;
    /**
     * Convert Zod schema to JSON schema
     */
    private zodToJSONSchema;
    /**
     * Stop the agent
     */
    stop(): void;
    /**
     * Get current state
     */
    getState(): {
        isRunning: boolean;
        turnCount: number;
    };
}
//# sourceMappingURL=harness.d.ts.map
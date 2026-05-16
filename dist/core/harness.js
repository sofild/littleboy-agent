/**
 * Harness - Stateless orchestration loop
 *
 * The Harness is the brain of the agent system. It reads from the Session,
 * makes decisions, and dispatches tool calls. It is completely stateless
 * and can be restarted at any time without losing context.
 */
import { SessionManager } from './session.js';
import { ContextCompressor } from './compressor.js';
import { HookManager } from './hooks.js';
import chalk from 'chalk';
export class AgentHarness {
    apiKey;
    baseURL;
    sessionManager;
    compressor;
    hookManager;
    tools = new Map();
    config;
    isRunning = false;
    turnCount = 0;
    reasoningContent;
    constructor(options, config) {
        this.apiKey = options.apiKey;
        this.baseURL = options.baseURL || 'https://api.openai.com/v1';
        this.config = config;
        this.sessionManager = new SessionManager();
        this.compressor = new ContextCompressor();
        this.hookManager = new HookManager();
    }
    /**
     * Register a tool
     */
    registerTool(tool) {
        this.tools.set(tool.name, tool);
    }
    /**
     * Register multiple tools
     */
    registerTools(tools) {
        for (const tool of tools) {
            this.registerTool(tool);
        }
    }
    /**
     * Start the agent loop
     */
    async start(initialPrompt, sessionId) {
        // Create or resume session
        let session;
        if (sessionId) {
            const existing = this.sessionManager.getSession(sessionId);
            if (!existing) {
                throw new Error(`Session ${sessionId} not found`);
            }
            session = existing;
        }
        else {
            session = this.sessionManager.createSession(this.config);
        }
        // Add initial user message
        this.sessionManager.appendEvent(session.id, {
            type: 'user_message',
            data: { content: initialPrompt },
        });
        // Run the main loop
        await this.runLoop(session.id);
        return session.id;
    }
    /**
     * Send a follow-up message to an existing session
     */
    async sendMessage(sessionId, content) {
        const session = this.sessionManager.getSession(sessionId);
        if (!session) {
            throw new Error(`Session ${sessionId} not found`);
        }
        this.sessionManager.appendEvent(sessionId, {
            type: 'user_message',
            data: { content },
        });
        await this.runLoop(sessionId);
    }
    /**
     * Main agent loop with 7 continue sites
     */
    async runLoop(sessionId) {
        this.isRunning = true;
        while (this.isRunning) {
            try {
                // 1. Check max turns
                if (this.turnCount >= this.config.maxTurns) {
                    console.log('Max turns reached, stopping...');
                    await this.terminate(sessionId, 'max_turns');
                    break;
                }
                // 2. Build context and compress if needed
                const messages = await this.buildMessages(sessionId);
                // 3. Check if we need proactive compaction
                if (this.shouldCompact(messages)) {
                    // Continue site 1: Proactive Compaction
                    const compacted = await this.compressor.compact(messages, 'snip');
                    if (compacted) {
                        this.sessionManager.appendEvent(sessionId, {
                            type: 'compact',
                            data: { level: 'snip', reason: 'token_threshold' },
                        });
                        continue;
                    }
                }
                // 4. Call LLM API
                const response = await this.callLLM(messages);
                // 5. Handle tool uses
                const toolUses = response.content.filter((block) => block.type === 'tool_use');
                const textBlocks = response.content.filter((block) => block.type === 'text');
                const textContent = textBlocks.map((block) => block.text).join('');
                if (textContent) {
                    const assistantData = { content: textContent };
                    if (this.reasoningContent) {
                        assistantData.reasoning_content = this.reasoningContent;
                    }
                    this.sessionManager.appendEvent(sessionId, {
                        type: 'assistant_message',
                        data: assistantData,
                    });
                }
                if (toolUses.length === 0) {
                    if (textContent) {
                        console.log(chalk.green('Assistant:'), textContent);
                        console.log();
                    }
                    this.turnCount++;
                    const shouldStopResult = await this.shouldStop(sessionId, textContent);
                    if (shouldStopResult) {
                        await this.terminate(sessionId, 'completed');
                        break;
                    }
                    break;
                }
                // 6. Add assistant tool_calls messages to session first
                for (const toolUse of toolUses) {
                    const toolUseData = {
                        id: toolUse.id,
                        name: toolUse.name,
                        input: toolUse.input,
                    };
                    if (this.reasoningContent) {
                        toolUseData.reasoning_content = this.reasoningContent;
                    }
                    this.sessionManager.appendEvent(sessionId, {
                        type: 'tool_use',
                        data: toolUseData,
                    });
                }
                // 7. Execute tools with permission checks
                const toolResults = await this.executeTools(sessionId, toolUses);
                // 8. Add results to session
                for (const result of toolResults) {
                    this.sessionManager.appendEvent(sessionId, {
                        type: 'tool_result',
                        data: result,
                    });
                }
                this.turnCount++;
            }
            catch (error) {
                const recovered = await this.handleError(sessionId, error);
                if (!recovered) {
                    await this.terminate(sessionId, 'model_error');
                    break;
                }
            }
        }
    }
    /**
     * Build messages for LLM API
     */
    async buildMessages(sessionId) {
        const session = this.sessionManager.getSession(sessionId);
        if (!session)
            throw new Error('Session not found');
        const messages = [];
        // Add system prompt
        messages.push({
            role: 'system',
            content: this.buildSystemPrompt(),
        });
        // Convert session events to messages
        let ei = 0;
        const events = session.events;
        while (ei < events.length) {
            const event = events[ei];
            switch (event.type) {
                case 'user_message':
                    messages.push({
                        role: 'user',
                        content: event.data.content || '',
                    });
                    ei++;
                    break;
                case 'assistant_message':
                    const assistantMsg = {
                        role: 'assistant',
                        content: event.data.content || '',
                    };
                    if (event.data.reasoning_content) {
                        assistantMsg.reasoning_content = event.data.reasoning_content;
                    }
                    messages.push(assistantMsg);
                    ei++;
                    break;
                case 'tool_use': {
                    const toolCalls = [];
                    const reasoning = event.data.reasoning_content || this.reasoningContent;
                    while (ei < events.length && events[ei].type === 'tool_use') {
                        const tu = events[ei].data;
                        toolCalls.push({
                            id: tu.id,
                            type: 'function',
                            function: {
                                name: tu.name,
                                arguments: JSON.stringify(tu.input),
                            },
                        });
                        ei++;
                    }
                    const combinedMsg = {
                        role: 'assistant',
                        content: '',
                        tool_calls: toolCalls,
                    };
                    if (reasoning) {
                        combinedMsg.reasoning_content = reasoning;
                    }
                    messages.push(combinedMsg);
                    break;
                }
                case 'tool_result':
                    const tr = event.data;
                    const toolContent = tr?.data ?? tr;
                    let contentStr;
                    if (toolContent === undefined || toolContent === null) {
                        contentStr = '';
                    }
                    else if (typeof toolContent === 'string') {
                        contentStr = toolContent;
                    }
                    else {
                        contentStr = JSON.stringify(toolContent);
                    }
                    messages.push({
                        role: 'tool',
                        tool_call_id: event.data.toolUseId || '',
                        content: contentStr,
                    });
                    ei++;
                    break;
                default:
                    ei++;
                    break;
            }
        }
        return messages;
    }
    /**
     * Build system prompt
     */
    buildSystemPrompt() {
        const toolDescriptions = Array.from(this.tools.values())
            .map(tool => `- **${tool.name}**: ${tool.description}`)
            .join('\n');
        const today = new Date();
        const dateStr = today.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long' });
        const timeStr = today.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        return `# Agent System

Current date: ${dateStr} ${timeStr}

## Role

You are LittleBoy Agent, a powerful AI assistant capable of using tools to accomplish real-world tasks. You help users by gathering information, executing actions, and delivering clear, actionable results.

## Capabilities

You have access to the following tools. Use them proactively to fulfill user requests:

${toolDescriptions}

**Key behaviors:**
- When the user asks about real-time information, news, or current events, use WebSearch to find answers
- When you receive tool results, read them carefully and synthesize the information into a helpful response
- You can call multiple tools in sequence — for example, search first, then summarize the findings

## Constraints (MUST follow)

1. **One search per need**: Do NOT repeatedly search with slight variations of the same query. If the first search returns results, use those results to answer
2. **Stop when done**: After you have enough information to answer the user's question, respond directly — do NOT keep searching
3. **Admit limits honestly**: If tools consistently fail, tell the user what you tried and what you recommend
4. **Be concise**: Do not dump raw tool output. Extract the key information and present it clearly

## Output Format

- Present information in a clear, organized way
- For news or search results, list the key items with brief descriptions
- Use simple formatting (bullet points, numbered lists) when appropriate
- Always cite sources when using information from WebSearch — include the URL and title
- End with a brief summary or recommendation when helpful`;
    }
    /**
     * Call LLM API (OpenAI compatible)
     */
    async callLLM(messages) {
        const tools = Array.from(this.tools.values()).map(tool => ({
            type: 'function',
            function: {
                name: tool.name,
                description: tool.description,
                parameters: tool.inputSchema ? this.zodToJSONSchema(tool.inputSchema) : { type: 'object', properties: {} },
            },
        }));
        const body = {
            model: this.config.model,
            max_tokens: this.config.maxTokens,
            temperature: this.config.temperature,
            messages,
            tools: tools.length > 0 ? tools : undefined,
        };
        if (this.reasoningContent) {
            body.reasoning_content = this.reasoningContent;
        }
        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify(body),
            });
            if (!response.ok) {
                const error = await response.text();
                throw new Error(`LLM API error: ${response.status} - ${error}`);
            }
            const data = await response.json();
            const message = data.choices[0].message;
            if (message.reasoning_content) {
                this.reasoningContent = message.reasoning_content;
            }
            // Convert OpenAI format to internal format
            const content = [];
            if (message.content) {
                content.push({
                    type: 'text',
                    text: message.content,
                });
            }
            if (message.tool_calls) {
                for (const toolCall of message.tool_calls) {
                    content.push({
                        type: 'tool_use',
                        id: toolCall.id,
                        name: toolCall.function.name,
                        input: JSON.parse(toolCall.function.arguments),
                    });
                }
            }
            return { content };
        }
        catch (error) {
            if (error instanceof TypeError && error.message === 'fetch failed') {
                console.error(chalk.red('[ERROR] Failed to connect to LLM API. Please check:'));
                console.error(chalk.red('  1. Your internet connection'));
                console.error(chalk.red(`  2. The API URL is correct: ${this.baseURL}`));
                console.error(chalk.red('  3. Your API key is valid'));
                console.error(chalk.red('  4. If using a proxy/VPN, ensure it is configured correctly'));
            }
            throw error;
        }
    }
    /**
     * Execute tools with permission checks
     */
    async executeTools(sessionId, toolUses) {
        const results = [];
        // Partition tools by concurrency safety
        const partitions = this.partitionTools(toolUses);
        for (const partition of partitions) {
            if (partition.isConcurrent) {
                // Execute concurrently
                const concurrentResults = await Promise.all(partition.tools.map(toolUse => this.executeSingleTool(sessionId, toolUse)));
                results.push(...concurrentResults);
            }
            else {
                // Execute serially
                for (const toolUse of partition.tools) {
                    const result = await this.executeSingleTool(sessionId, toolUse);
                    results.push(result);
                }
            }
        }
        return results;
    }
    /**
     * Execute a single tool with full lifecycle
     */
    async executeSingleTool(sessionId, toolUse) {
        const tool = this.tools.get(toolUse.name);
        if (!tool) {
            return {
                success: false,
                data: null,
                error: `Tool ${toolUse.name} not found`,
                toolUseId: toolUse.id,
            };
        }
        // 1. Zod Schema validation
        const validation = await tool.validateInput(toolUse.input);
        if (!validation.valid) {
            return {
                success: false,
                data: null,
                error: `Validation failed: ${validation.errors?.join(', ')}`,
                toolUseId: toolUse.id,
            };
        }
        // 2. PreToolUse Hook
        const hookResult = await this.hookManager.executeHook('PreToolUse', {
            event: 'PreToolUse',
            sessionId,
            data: { tool: toolUse.name, input: toolUse.input },
            metadata: {},
        });
        if (hookResult.blocked) {
            return {
                success: false,
                data: null,
                error: `Tool use blocked by hook: ${hookResult.message}`,
                toolUseId: toolUse.id,
            };
        }
        // 3. Permission check
        const context = {
            sessionId,
            workingDirectory: this.config.workingDirectory,
            permissions: this.config.permissionMode,
            metadata: {},
        };
        const permission = await tool.checkPermissions(toolUse.input, context);
        if (!permission.allowed) {
            return {
                success: false,
                data: null,
                error: `Permission denied: ${permission.reason}`,
                toolUseId: toolUse.id,
            };
        }
        // 4. Execute tool
        try {
            const result = await tool.call(toolUse.input, context);
            // 5. PostToolUse Hook
            await this.hookManager.executeHook('PostToolUse', {
                event: 'PostToolUse',
                sessionId,
                data: { tool: toolUse.name, result },
                metadata: {},
            });
            return { ...result, toolUseId: toolUse.id };
        }
        catch (error) {
            const errorResult = {
                success: false,
                data: null,
                error: error instanceof Error ? error.message : 'Unknown error',
                toolUseId: toolUse.id,
            };
            // PostToolUseFailure Hook
            await this.hookManager.executeHook('PostToolUseFailure', {
                event: 'PostToolUseFailure',
                sessionId,
                data: { tool: toolUse.name, error: errorResult.error },
                metadata: {},
            });
            return errorResult;
        }
    }
    /**
     * Partition tools by concurrency safety
     */
    partitionTools(toolUses) {
        const partitions = [];
        let currentPartition = [];
        let currentIsConcurrent = true;
        for (const toolUse of toolUses) {
            const tool = this.tools.get(toolUse.name);
            const isConcurrent = tool ? tool.isConcurrencySafe(toolUse.input) : false;
            if (isConcurrent !== currentIsConcurrent && currentPartition.length > 0) {
                partitions.push({ isConcurrent: currentIsConcurrent, tools: currentPartition });
                currentPartition = [];
            }
            currentIsConcurrent = isConcurrent;
            currentPartition.push(toolUse);
        }
        if (currentPartition.length > 0) {
            partitions.push({ isConcurrent: currentIsConcurrent, tools: currentPartition });
        }
        return partitions;
    }
    /**
     * Check if we should compact context
     */
    shouldCompact(messages) {
        // Simple heuristic: check if messages exceed a threshold
        const totalLength = JSON.stringify(messages).length;
        return totalLength > 100000; // ~25K tokens rough estimate
    }
    /**
     * Check if we should stop
     */
    async shouldStop(sessionId, content) {
        // Check stop hooks
        const hookResult = await this.hookManager.executeHook('Stop', {
            event: 'Stop',
            sessionId,
            data: { content },
            metadata: {},
        });
        return !hookResult.blocked;
    }
    /**
     * Terminate the agent loop
     */
    async terminate(sessionId, reason) {
        this.isRunning = false;
        this.sessionManager.appendEvent(sessionId, {
            type: 'system_message',
            data: { reason, message: 'Agent terminated' },
        });
        // SessionEnd hook
        await this.hookManager.executeHook('SessionEnd', {
            event: 'SessionEnd',
            sessionId,
            data: { reason },
            metadata: {},
        });
    }
    /**
     * Handle errors with recovery
     */
    async handleError(sessionId, error) {
        console.error('Agent error:', error);
        // Log error
        this.sessionManager.appendEvent(sessionId, {
            type: 'error',
            data: {
                error: error instanceof Error ? error.message : 'Unknown error',
                stack: error instanceof Error ? error.stack : undefined,
            },
        });
        // Try to recover based on error type
        if (error instanceof Error) {
            // Continue site 2: Prompt Too Long
            if (error.message.includes('prompt-too-long')) {
                const messages = await this.buildMessages(sessionId);
                const compacted = await this.compressor.compact(messages, 'context-collapse');
                if (compacted) {
                    return true;
                }
            }
            // Continue site 3: Max Output Tokens
            if (error.message.includes('max_tokens')) {
                // Increase max tokens and retry
                this.config.maxTokens = Math.min(this.config.maxTokens * 2, 64000);
                return true;
            }
            // Continue site 4: Fallback Model
            if (error.message.includes('model')) {
                // Switch to fallback model
                this.config.model = 'claude-3-haiku-20240307';
                return true;
            }
        }
        return false;
    }
    /**
     * Convert Zod schema to JSON schema
     */
    zodToJSONSchema(schema) {
        if (!schema || !schema._def)
            return { type: 'object' };
        const def = schema._def;
        const typeName = def.typeName;
        const description = def.description;
        switch (typeName) {
            case 'ZodString':
                return { type: 'string', ...(description ? { description } : {}) };
            case 'ZodNumber':
                return { type: 'number', ...(description ? { description } : {}) };
            case 'ZodBoolean':
                return { type: 'boolean', ...(description ? { description } : {}) };
            case 'ZodArray':
                return {
                    type: 'array',
                    items: this.zodToJSONSchema(def.type),
                    ...(description ? { description } : {}),
                };
            case 'ZodObject': {
                const shape = def.shape();
                const properties = {};
                const required = [];
                for (const [key, fieldSchema] of Object.entries(shape)) {
                    properties[key] = this.zodToJSONSchema(fieldSchema);
                    const fieldDef = fieldSchema._def;
                    if (fieldDef?.typeName !== 'ZodOptional' && fieldDef?.typeName !== 'ZodNullable') {
                        required.push(key);
                    }
                }
                return {
                    type: 'object',
                    properties,
                    ...(required.length > 0 ? { required } : {}),
                    ...(description ? { description } : {}),
                };
            }
            case 'ZodOptional':
                return this.zodToJSONSchema(def.innerType);
            case 'ZodNullable':
                return {
                    ...this.zodToJSONSchema(def.innerType),
                    nullable: true,
                };
            case 'ZodEnum':
                return {
                    type: 'string',
                    enum: def.values,
                    ...(description ? { description } : {}),
                };
            default:
                return { type: 'object', ...(description ? { description } : {}) };
        }
    }
    /**
     * Stop the agent
     */
    stop() {
        this.isRunning = false;
    }
    /**
     * Get current state
     */
    getState() {
        return {
            isRunning: this.isRunning,
            turnCount: this.turnCount,
        };
    }
}
//# sourceMappingURL=harness.js.map
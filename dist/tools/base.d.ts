/**
 * Base tool implementation with common functionality
 */
import { ZodType } from 'zod';
import { ToolDefinition, ToolContext, ToolResult, ValidationResult, PermissionDecision } from '../types.js';
export declare abstract class BaseTool<Input = unknown, Output = unknown> implements ToolDefinition<Input, Output> {
    abstract name: string;
    aliases?: string[];
    abstract description: string;
    abstract inputSchema: ZodType<Input>;
    outputSchema?: ZodType<Output>;
    /**
     * Validate input using Zod schema
     */
    validateInput(input: unknown): Promise<ValidationResult>;
    /**
     * Main tool execution
     */
    abstract call(args: Input, context: ToolContext, progressCallback?: (progress: {
        current: number;
        total: number;
        message?: string;
    }) => void): Promise<ToolResult<Output>>;
    /**
     * Check permissions for this tool
     */
    checkPermissions(args: Input, _context: ToolContext): Promise<PermissionDecision>;
    /**
     * Whether this tool is safe to execute concurrently
     */
    isConcurrencySafe(_args: Input): boolean;
    /**
     * Whether this tool performs destructive operations
     */
    isDestructive(_args: Input): boolean;
    /**
     * Whether this tool is read-only
     */
    isReadOnly(): boolean;
    /**
     * Whether this tool is enabled
     */
    isEnabled(): boolean;
    /**
     * How to handle interrupts
     */
    interruptBehavior(): 'cancel' | 'block';
    /**
     * Whether this tool requires user interaction
     */
    requiresUserInteraction(): boolean;
}
//# sourceMappingURL=base.d.ts.map
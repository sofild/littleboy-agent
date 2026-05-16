/**
 * Base tool implementation with common functionality
 */

import { z, ZodType } from 'zod';
import {
  ToolDefinition,
  ToolContext,
  ToolResult,
  ValidationResult,
  PermissionDecision,
} from '../types.js';

export abstract class BaseTool<Input = unknown, Output = unknown> implements ToolDefinition<Input, Output> {
  abstract name: string;
  aliases?: string[];
  abstract description: string;
  abstract inputSchema: ZodType<Input>;
  outputSchema?: ZodType<Output>;

  /**
   * Validate input using Zod schema
   */
  async validateInput(input: unknown): Promise<ValidationResult> {
    try {
      this.inputSchema.parse(input);
      return { valid: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return {
          valid: false,
          errors: error.errors.map(e => `${e.path.join('.')}: ${e.message}`),
        };
      }
      return { valid: false, errors: ['Unknown validation error'] };
    }
  }

  /**
   * Main tool execution
   */
  abstract call(
    args: Input,
    context: ToolContext,
    progressCallback?: (progress: { current: number; total: number; message?: string }) => void
  ): Promise<ToolResult<Output>>;

  /**
   * Check permissions for this tool
   */
  async checkPermissions(args: Input, _context: ToolContext): Promise<PermissionDecision> {
    // Default: allow read-only, ask for destructive
    if (this.isDestructive(args)) {
      return {
        allowed: false,
        reason: 'Destructive operation requires explicit approval',
      };
    }
    return { allowed: true };
  }

  /**
   * Whether this tool is safe to execute concurrently
   */
  isConcurrencySafe(_args: Input): boolean {
    return this.isReadOnly();
  }

  /**
   * Whether this tool performs destructive operations
   */
  isDestructive(_args: Input): boolean {
    return false;
  }

  /**
   * Whether this tool is read-only
   */
  isReadOnly(): boolean {
    return false;
  }

  /**
   * Whether this tool is enabled
   */
  isEnabled(): boolean {
    return true;
  }

  /**
   * How to handle interrupts
   */
  interruptBehavior(): 'cancel' | 'block' {
    return 'cancel';
  }

  /**
   * Whether this tool requires user interaction
   */
  requiresUserInteraction(): boolean {
    return false;
  }
}
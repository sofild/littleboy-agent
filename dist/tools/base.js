/**
 * Base tool implementation with common functionality
 */
import { z } from 'zod';
export class BaseTool {
    aliases;
    outputSchema;
    /**
     * Validate input using Zod schema
     */
    async validateInput(input) {
        try {
            this.inputSchema.parse(input);
            return { valid: true };
        }
        catch (error) {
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
     * Check permissions for this tool
     */
    async checkPermissions(args, _context) {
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
    isConcurrencySafe(_args) {
        return this.isReadOnly();
    }
    /**
     * Whether this tool performs destructive operations
     */
    isDestructive(_args) {
        return false;
    }
    /**
     * Whether this tool is read-only
     */
    isReadOnly() {
        return false;
    }
    /**
     * Whether this tool is enabled
     */
    isEnabled() {
        return true;
    }
    /**
     * How to handle interrupts
     */
    interruptBehavior() {
        return 'cancel';
    }
    /**
     * Whether this tool requires user interaction
     */
    requiresUserInteraction() {
        return false;
    }
}
//# sourceMappingURL=base.js.map
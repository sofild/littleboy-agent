/**
 * Permission Manager - 5 modes × 7-level rule hierarchy
 */
import { PermissionMode, PermissionRule, ToolDefinition } from '../types.js';
export declare class PermissionManager {
    private rules;
    /**
     * Add a permission rule
     */
    addRule(rule: PermissionRule): void;
    /**
     * Check if a tool operation is allowed
     */
    checkPermission(tool: ToolDefinition, args: unknown, mode: PermissionMode): Promise<{
        allowed: boolean;
        reason?: string;
    }>;
    /**
     * Check hardcoded denials
     */
    private checkHardDenials;
    /**
     * Check if a tool/args combination matches a rule
     */
    private matchesRule;
    /**
     * Get source priority (higher = more important)
     */
    private getSourcePriority;
    /**
     * Get all rules
     */
    getRules(): PermissionRule[];
    /**
     * Clear all rules
     */
    clearRules(): void;
}
//# sourceMappingURL=permissions.d.ts.map
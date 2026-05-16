/**
 * Hook Manager - 26 hook events with 4 types
 */
import { HookEvent, HookDefinition, HookContext, HookResult } from '../types.js';
export declare class HookManager {
    private hooks;
    /**
     * Register a hook
     */
    registerHook(hook: HookDefinition): void;
    /**
     * Execute all hooks for an event
     */
    executeHook(event: HookEvent, context: HookContext): Promise<HookResult>;
    /**
     * Check if any hooks are registered for an event
     */
    hasHooks(event: HookEvent): boolean;
    /**
     * Get all registered hooks
     */
    getAllHooks(): Map<HookEvent, HookDefinition[]>;
    /**
     * Remove hooks for an event
     */
    removeHooks(event: HookEvent): void;
    /**
     * Clear all hooks
     */
    clearAllHooks(): void;
}
//# sourceMappingURL=hooks.d.ts.map
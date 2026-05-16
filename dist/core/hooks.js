/**
 * Hook Manager - 26 hook events with 4 types
 */
export class HookManager {
    hooks = new Map();
    /**
     * Register a hook
     */
    registerHook(hook) {
        const existing = this.hooks.get(hook.event) || [];
        existing.push(hook);
        // Sort by priority (higher first)
        existing.sort((a, b) => b.priority - a.priority);
        this.hooks.set(hook.event, existing);
    }
    /**
     * Execute all hooks for an event
     */
    async executeHook(event, context) {
        const hooks = this.hooks.get(event) || [];
        if (hooks.length === 0) {
            return { success: true };
        }
        let result = { success: true };
        for (const hook of hooks) {
            try {
                const hookResult = await hook.handler(context);
                // Merge results
                result = {
                    ...result,
                    ...hookResult,
                    blocked: result.blocked || hookResult.blocked,
                };
                // If blocked, stop processing
                if (hookResult.blocked) {
                    break;
                }
            }
            catch (error) {
                console.error(`Hook ${hook.event} failed:`, error);
                // For command hooks, check exit code semantics
                if (hook.type === 'command') {
                    // Exit code 2 = blocking error
                    return {
                        success: false,
                        blocked: true,
                        message: error instanceof Error ? error.message : 'Hook failed',
                    };
                }
            }
        }
        return result;
    }
    /**
     * Check if any hooks are registered for an event
     */
    hasHooks(event) {
        const hooks = this.hooks.get(event);
        return hooks !== undefined && hooks.length > 0;
    }
    /**
     * Get all registered hooks
     */
    getAllHooks() {
        return new Map(this.hooks);
    }
    /**
     * Remove hooks for an event
     */
    removeHooks(event) {
        this.hooks.delete(event);
    }
    /**
     * Clear all hooks
     */
    clearAllHooks() {
        this.hooks.clear();
    }
}
//# sourceMappingURL=hooks.js.map
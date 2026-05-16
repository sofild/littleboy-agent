/**
 * Context Compressor - Four-level compression pipeline
 *
 * Level 1: Snip (history truncation)
 * Level 2: Microcompact (aging tool result reduction)
 * Level 3: Context-Collapse (read-time projection)
 * Level 4: Autocompact (LLM full conversation summary)
 */
interface Message {
    role: string;
    content: string | any[];
}
export declare class ContextCompressor {
    private collapseStore;
    private lastCompactTime;
    /**
     * Main compression entry point
     */
    compact(messages: Message[], level: 'snip' | 'microcompact' | 'context-collapse' | 'autocompact'): Promise<boolean>;
    /**
     * Level 1: Snip - Remove oldest messages
     * Cost: Very low | Latency: ~0ms
     */
    private snip;
    /**
     * Level 2: Microcompact - Reduce aging tool results
     * Cost: Low | Latency: ~1ms
     */
    private microcompact;
    /**
     * Level 3: Context-Collapse - Read-time projection
     * Cost: Medium | Latency: ~5ms
     */
    private contextCollapse;
    /**
     * Level 4: Autocompact - LLM full conversation summary
     * Cost: High | Latency: ~2s
     */
    private autocompact;
    /**
     * Create a summary of messages
     */
    private createSummary;
    /**
     * Recover critical state after compression
     */
    recoverState(type: 'file' | 'skill' | 'plan' | 'tasks', data: unknown): void;
    /**
     * Get collapse store statistics
     */
    getStats(): {
        entries: number;
        lastCompactTime: number;
    };
    /**
     * Clear collapse store
     */
    clearStore(): void;
}
export {};
//# sourceMappingURL=compressor.d.ts.map
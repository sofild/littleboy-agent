/**
 * Memory Manager - Four-category memory system
 *
 * Types:
 * - User: User preferences, roles
 * - Feedback: User corrections
 * - Project: Project decisions, deadlines
 * - Reference: External systems
 */
import { Memory } from '../types.js';
export declare class MemoryManager {
    private memories;
    private autoDreamInterval;
    private lastDreamTime;
    private sessionCount;
    /**
     * Add a memory
     */
    addMemory(memory: Omit<Memory, 'id' | 'createdAt' | 'updatedAt'>): Memory;
    /**
     * Get memories by type
     */
    getMemories(type?: Memory['type']): Memory[];
    /**
     * Get memories relevant to a query
     */
    getRelevantMemories(query: string, limit?: number): Memory[];
    /**
     * Update a memory
     */
    updateMemory(id: string, updates: Partial<Memory>): Memory | null;
    /**
     * Delete a memory
     */
    deleteMemory(id: string): boolean;
    /**
     * Auto-dream: Consolidate memories periodically
     */
    autoDream(): Promise<void>;
    /**
     * Check if auto-dream should run
     */
    private shouldDream;
    /**
     * Calculate relevance score
     */
    private calculateRelevance;
    /**
     * Group related memories
     */
    private groupRelatedMemories;
    /**
     * Check if two memories are related
     */
    private areRelated;
    /**
     * Consolidate related memories
     */
    private consolidateMemories;
    /**
     * Prune outdated memories
     */
    private pruneMemories;
    /**
     * Increment session count
     */
    incrementSessionCount(): void;
    /**
     * Get memory statistics
     */
    getStats(): {
        total: number;
        byType: Record<string, number>;
    };
    /**
     * Generate unique ID
     */
    private generateId;
}
//# sourceMappingURL=manager.d.ts.map
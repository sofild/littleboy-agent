/**
 * Memory Manager - Four-category memory system
 *
 * Types:
 * - User: User preferences, roles
 * - Feedback: User corrections
 * - Project: Project decisions, deadlines
 * - Reference: External systems
 */
export class MemoryManager {
    memories = new Map();
    autoDreamInterval = 24 * 60 * 60 * 1000; // 24 hours
    lastDreamTime = 0;
    sessionCount = 0;
    /**
     * Add a memory
     */
    addMemory(memory) {
        const newMemory = {
            ...memory,
            id: this.generateId(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };
        this.memories.set(newMemory.id, newMemory);
        return newMemory;
    }
    /**
     * Get memories by type
     */
    getMemories(type) {
        const memories = Array.from(this.memories.values());
        if (type) {
            return memories.filter(m => m.type === type);
        }
        return memories;
    }
    /**
     * Get memories relevant to a query
     */
    getRelevantMemories(query, limit = 5) {
        const memories = Array.from(this.memories.values());
        // Simple relevance scoring
        const scored = memories.map(memory => {
            const score = this.calculateRelevance(query, memory);
            return { memory, score };
        });
        scored.sort((a, b) => b.score - a.score);
        return scored.slice(0, limit).map(s => s.memory);
    }
    /**
     * Update a memory
     */
    updateMemory(id, updates) {
        const memory = this.memories.get(id);
        if (!memory)
            return null;
        const updated = {
            ...memory,
            ...updates,
            updatedAt: Date.now(),
        };
        this.memories.set(id, updated);
        return updated;
    }
    /**
     * Delete a memory
     */
    deleteMemory(id) {
        return this.memories.delete(id);
    }
    /**
     * Auto-dream: Consolidate memories periodically
     */
    async autoDream() {
        // Check if we should run auto-dream
        if (!this.shouldDream()) {
            return;
        }
        // Phase 1: Orient - scan memories
        const memories = Array.from(this.memories.values());
        // Phase 2: Gather - collect related memories
        const grouped = this.groupRelatedMemories(memories);
        // Phase 3: Consolidate - merge duplicates
        for (const group of grouped) {
            if (group.length > 1) {
                this.consolidateMemories(group);
            }
        }
        // Phase 4: Prune - remove outdated memories
        this.pruneMemories();
        this.lastDreamTime = Date.now();
        this.sessionCount = 0;
    }
    /**
     * Check if auto-dream should run
     */
    shouldDream() {
        // Time gate
        if (Date.now() - this.lastDreamTime < this.autoDreamInterval) {
            return false;
        }
        // Session gate
        if (this.sessionCount < 5) {
            return false;
        }
        return true;
    }
    /**
     * Calculate relevance score
     */
    calculateRelevance(query, memory) {
        const queryWords = query.toLowerCase().split(/\s+/);
        const memoryText = `${memory.name} ${memory.description} ${memory.content}`.toLowerCase();
        let score = 0;
        for (const word of queryWords) {
            if (memoryText.includes(word)) {
                score += 1;
            }
        }
        // Boost by relevance score
        score += memory.relevance * 0.5;
        // Penalize old memories
        const age = Date.now() - memory.updatedAt;
        score -= age / (1000 * 60 * 60 * 24); // Penalize by day
        return Math.max(0, score);
    }
    /**
     * Group related memories
     */
    groupRelatedMemories(memories) {
        const groups = [];
        const used = new Set();
        for (const memory of memories) {
            if (used.has(memory.id))
                continue;
            const group = [memory];
            used.add(memory.id);
            for (const other of memories) {
                if (used.has(other.id))
                    continue;
                if (this.areRelated(memory, other)) {
                    group.push(other);
                    used.add(other.id);
                }
            }
            groups.push(group);
        }
        return groups;
    }
    /**
     * Check if two memories are related
     */
    areRelated(a, b) {
        const aText = `${a.name} ${a.description} ${a.content}`.toLowerCase();
        const bText = `${b.name} ${b.description} ${b.content}`.toLowerCase();
        const aWords = new Set(aText.split(/\s+/));
        const bWords = bText.split(/\s+/);
        let common = 0;
        for (const word of bWords) {
            if (aWords.has(word)) {
                common++;
            }
        }
        return common >= 3; // At least 3 common words
    }
    /**
     * Consolidate related memories
     */
    consolidateMemories(memories) {
        if (memories.length < 2)
            return;
        // Merge into the most recent memory
        const sorted = [...memories].sort((a, b) => b.updatedAt - a.updatedAt);
        const primary = sorted[0];
        const mergedContent = memories
            .map(m => m.content)
            .join('\n\n---\n\n');
        this.updateMemory(primary.id, {
            content: mergedContent,
            relevance: Math.max(...memories.map(m => m.relevance)),
        });
        // Delete other memories
        for (let i = 1; i < sorted.length; i++) {
            this.deleteMemory(sorted[i].id);
        }
    }
    /**
     * Prune outdated memories
     */
    pruneMemories() {
        const now = Date.now();
        const maxAge = 90 * 24 * 60 * 60 * 1000; // 90 days
        for (const [id, memory] of this.memories) {
            if (now - memory.updatedAt > maxAge && memory.relevance < 0.5) {
                this.deleteMemory(id);
            }
        }
    }
    /**
     * Increment session count
     */
    incrementSessionCount() {
        this.sessionCount++;
    }
    /**
     * Get memory statistics
     */
    getStats() {
        const byType = {};
        for (const memory of this.memories.values()) {
            byType[memory.type] = (byType[memory.type] || 0) + 1;
        }
        return {
            total: this.memories.size,
            byType,
        };
    }
    /**
     * Generate unique ID
     */
    generateId() {
        return `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
//# sourceMappingURL=manager.js.map
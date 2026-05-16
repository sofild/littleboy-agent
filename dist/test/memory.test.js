import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryManager } from '../memory/manager.js';
describe('MemoryManager', () => {
    let memoryManager;
    beforeEach(() => {
        memoryManager = new MemoryManager();
    });
    it('should add memories', () => {
        const memory = memoryManager.addMemory({
            name: 'test-memory',
            description: 'A test memory',
            type: 'user',
            content: 'Test content',
            relevance: 0.8,
        });
        expect(memory).toBeDefined();
        expect(memory.id).toBeDefined();
        expect(memory.name).toBe('test-memory');
    });
    it('should retrieve memories by type', () => {
        memoryManager.addMemory({
            name: 'user-pref',
            description: 'User preference',
            type: 'user',
            content: 'Prefers dark mode',
            relevance: 0.9,
        });
        memoryManager.addMemory({
            name: 'project-info',
            description: 'Project info',
            type: 'project',
            content: 'Using TypeScript',
            relevance: 0.7,
        });
        const userMemories = memoryManager.getMemories('user');
        expect(userMemories).toHaveLength(1);
        expect(userMemories[0].type).toBe('user');
    });
    it('should find relevant memories', () => {
        memoryManager.addMemory({
            name: 'dark-mode',
            description: 'Dark mode preference',
            type: 'user',
            content: 'User prefers dark mode for all applications',
            relevance: 0.9,
        });
        memoryManager.addMemory({
            name: 'light-mode',
            description: 'Light mode preference',
            type: 'user',
            content: 'User prefers light mode for reading',
            relevance: 0.5,
        });
        const relevant = memoryManager.getRelevantMemories('dark mode', 1);
        expect(relevant).toHaveLength(1);
        expect(relevant[0].name).toBe('dark-mode');
    });
    it('should update memories', () => {
        const memory = memoryManager.addMemory({
            name: 'test',
            description: 'Test',
            type: 'user',
            content: 'Initial content',
            relevance: 0.5,
        });
        const updated = memoryManager.updateMemory(memory.id, {
            content: 'Updated content',
        });
        expect(updated?.content).toBe('Updated content');
        expect(updated?.updatedAt).toBeGreaterThan(memory.createdAt);
    });
    it('should delete memories', () => {
        const memory = memoryManager.addMemory({
            name: 'to-delete',
            description: 'To delete',
            type: 'user',
            content: 'Delete me',
            relevance: 0.1,
        });
        const deleted = memoryManager.deleteMemory(memory.id);
        expect(deleted).toBe(true);
        const retrieved = memoryManager.getMemories();
        expect(retrieved).toHaveLength(0);
    });
    it('should track statistics', () => {
        memoryManager.addMemory({
            name: 'user-1',
            description: 'User 1',
            type: 'user',
            content: 'Content 1',
            relevance: 0.8,
        });
        memoryManager.addMemory({
            name: 'project-1',
            description: 'Project 1',
            type: 'project',
            content: 'Content 2',
            relevance: 0.6,
        });
        const stats = memoryManager.getStats();
        expect(stats.total).toBe(2);
        expect(stats.byType.user).toBe(1);
        expect(stats.byType.project).toBe(1);
    });
});
//# sourceMappingURL=memory.test.js.map
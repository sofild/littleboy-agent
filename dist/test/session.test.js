import { describe, it, expect, beforeEach } from 'vitest';
import { SessionManager } from '../core/session.js';
describe('SessionManager', () => {
    let sessionManager;
    const mockConfig = {
        model: 'claude-test',
        maxTokens: 1000,
        temperature: 0.7,
        permissionMode: 'default',
        workingDirectory: './test',
        skills: [],
        mcpServers: [],
        hooks: [],
        memoryEnabled: true,
        autoCompact: true,
        maxTurns: 10,
    };
    beforeEach(() => {
        sessionManager = new SessionManager();
    });
    it('should create a session', () => {
        const session = sessionManager.createSession(mockConfig);
        expect(session).toBeDefined();
        expect(session.id).toBeDefined();
        expect(session.events).toEqual([]);
        expect(session.createdAt).toBeGreaterThan(0);
    });
    it('should append events to a session', () => {
        const session = sessionManager.createSession(mockConfig);
        const event = sessionManager.appendEvent(session.id, {
            type: 'user_message',
            data: { content: 'Hello' },
        });
        expect(event).toBeDefined();
        expect(event.type).toBe('user_message');
        expect(event.data).toEqual({ content: 'Hello' });
        const retrieved = sessionManager.getSession(session.id);
        expect(retrieved?.events).toHaveLength(1);
    });
    it('should get events with filtering', () => {
        const session = sessionManager.createSession(mockConfig);
        sessionManager.appendEvent(session.id, {
            type: 'user_message',
            data: { content: 'Hello' },
        });
        sessionManager.appendEvent(session.id, {
            type: 'assistant_message',
            data: { content: 'Hi!' },
        });
        const userEvents = sessionManager.getEvents(session.id, { type: 'user_message' });
        expect(userEvents).toHaveLength(1);
        expect(userEvents[0].type).toBe('user_message');
    });
    it('should serialize and deserialize sessions', () => {
        const session = sessionManager.createSession(mockConfig);
        sessionManager.appendEvent(session.id, {
            type: 'user_message',
            data: { content: 'Hello' },
        });
        const serialized = sessionManager.serializeSession(session.id);
        const deserialized = sessionManager.deserializeSession(serialized);
        expect(deserialized.id).toBe(session.id);
        expect(deserialized.events).toHaveLength(1);
    });
});
//# sourceMappingURL=session.test.js.map
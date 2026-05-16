/**
 * Session - Append-only event log
 *
 * The Session is the single source of truth for the agent system.
 * It maintains an immutable, append-only log of events that can be
 * serialized, replayed, and used for recovery.
 */
import { v4 as uuidv4 } from 'uuid';
export class SessionManager {
    sessions = new Map();
    currentSessionId = null;
    /**
     * Create a new session
     */
    createSession(config, metadata = {}) {
        const session = {
            id: uuidv4(),
            events: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
            metadata: {
                config,
                ...metadata,
            },
        };
        this.sessions.set(session.id, session);
        this.currentSessionId = session.id;
        return session;
    }
    /**
     * Get the current active session
     */
    getCurrentSession() {
        if (!this.currentSessionId)
            return null;
        return this.sessions.get(this.currentSessionId) || null;
    }
    /**
     * Get a session by ID
     */
    getSession(sessionId) {
        return this.sessions.get(sessionId) || null;
    }
    /**
     * Append an event to the session (append-only)
     */
    appendEvent(sessionId, eventData) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`Session ${sessionId} not found`);
        }
        const event = {
            ...eventData,
            id: uuidv4(),
            timestamp: Date.now(),
        };
        session.events.push(event);
        session.updatedAt = Date.now();
        return event;
    }
    /**
     * Get events from a session with optional filtering
     */
    getEvents(sessionId, options = {}) {
        const session = this.sessions.get(sessionId);
        if (!session)
            return [];
        let events = [...session.events];
        if (options.type) {
            events = events.filter(e => e.type === options.type);
        }
        if (options.since) {
            events = events.filter(e => e.timestamp >= (options.since ?? 0));
        }
        if (options.limit) {
            events = events.slice(-options.limit);
        }
        return events;
    }
    /**
     * Replay session events (for debugging or recovery)
     */
    replaySession(sessionId, handler) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`Session ${sessionId} not found`);
        }
        for (const event of session.events) {
            handler(event);
        }
    }
    /**
     * Serialize session to JSON
     */
    serializeSession(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`Session ${sessionId} not found`);
        }
        return JSON.stringify(session, null, 2);
    }
    /**
     * Deserialize session from JSON
     */
    deserializeSession(json) {
        const session = JSON.parse(json);
        this.sessions.set(session.id, session);
        return session;
    }
    /**
     * Get all sessions
     */
    getAllSessions() {
        return Array.from(this.sessions.values());
    }
    /**
     * Delete a session
     */
    deleteSession(sessionId) {
        if (this.currentSessionId === sessionId) {
            this.currentSessionId = null;
        }
        return this.sessions.delete(sessionId);
    }
    /**
     * Get session statistics
     */
    getSessionStats(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`Session ${sessionId} not found`);
        }
        const eventTypes = {};
        for (const event of session.events) {
            eventTypes[event.type] = (eventTypes[event.type] || 0) + 1;
        }
        return {
            totalEvents: session.events.length,
            duration: session.updatedAt - session.createdAt,
            eventTypes,
        };
    }
}
//# sourceMappingURL=session.js.map
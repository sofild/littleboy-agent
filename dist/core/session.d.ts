/**
 * Session - Append-only event log
 *
 * The Session is the single source of truth for the agent system.
 * It maintains an immutable, append-only log of events that can be
 * serialized, replayed, and used for recovery.
 */
import { Session, SessionEvent, AgentConfig } from '../types.js';
export declare class SessionManager {
    private sessions;
    private currentSessionId;
    /**
     * Create a new session
     */
    createSession(config: AgentConfig, metadata?: Record<string, unknown>): Session;
    /**
     * Get the current active session
     */
    getCurrentSession(): Session | null;
    /**
     * Get a session by ID
     */
    getSession(sessionId: string): Session | null;
    /**
     * Append an event to the session (append-only)
     */
    appendEvent(sessionId: string, eventData: Omit<SessionEvent, 'id' | 'timestamp'>): SessionEvent;
    /**
     * Get events from a session with optional filtering
     */
    getEvents(sessionId: string, options?: {
        type?: string;
        since?: number;
        limit?: number;
    }): SessionEvent[];
    /**
     * Replay session events (for debugging or recovery)
     */
    replaySession(sessionId: string, handler: (event: SessionEvent) => void): void;
    /**
     * Serialize session to JSON
     */
    serializeSession(sessionId: string): string;
    /**
     * Deserialize session from JSON
     */
    deserializeSession(json: string): Session;
    /**
     * Get all sessions
     */
    getAllSessions(): Session[];
    /**
     * Delete a session
     */
    deleteSession(sessionId: string): boolean;
    /**
     * Get session statistics
     */
    getSessionStats(sessionId: string): {
        totalEvents: number;
        duration: number;
        eventTypes: Record<string, number>;
    };
}
//# sourceMappingURL=session.d.ts.map
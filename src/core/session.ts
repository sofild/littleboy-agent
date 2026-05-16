/**
 * Session - Append-only event log
 * 
 * The Session is the single source of truth for the agent system.
 * It maintains an immutable, append-only log of events that can be
 * serialized, replayed, and used for recovery.
 */

import { v4 as uuidv4 } from 'uuid';
import { Session, SessionEvent, AgentConfig } from '../types.js';

export class SessionManager {
  private sessions: Map<string, Session> = new Map();
  private currentSessionId: string | null = null;

  /**
   * Create a new session
   */
  createSession(config: AgentConfig, metadata: Record<string, unknown> = {}): Session {
    const session: Session = {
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
  getCurrentSession(): Session | null {
    if (!this.currentSessionId) return null;
    return this.sessions.get(this.currentSessionId) || null;
  }

  /**
   * Get a session by ID
   */
  getSession(sessionId: string): Session | null {
    return this.sessions.get(sessionId) || null;
  }

  /**
   * Append an event to the session (append-only)
   */
  appendEvent(sessionId: string, eventData: Omit<SessionEvent, 'id' | 'timestamp'>): SessionEvent {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const event: SessionEvent = {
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
  getEvents(sessionId: string, options: {
    type?: string;
    since?: number;
    limit?: number;
  } = {}): SessionEvent[] {
    const session = this.sessions.get(sessionId);
    if (!session) return [];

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
  replaySession(sessionId: string, handler: (event: SessionEvent) => void): void {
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
  serializeSession(sessionId: string): string {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    return JSON.stringify(session, null, 2);
  }

  /**
   * Deserialize session from JSON
   */
  deserializeSession(json: string): Session {
    const session = JSON.parse(json) as Session;
    this.sessions.set(session.id, session);
    return session;
  }

  /**
   * Get all sessions
   */
  getAllSessions(): Session[] {
    return Array.from(this.sessions.values());
  }

  /**
   * Delete a session
   */
  deleteSession(sessionId: string): boolean {
    if (this.currentSessionId === sessionId) {
      this.currentSessionId = null;
    }
    return this.sessions.delete(sessionId);
  }

  /**
   * Get session statistics
   */
  getSessionStats(sessionId: string): {
    totalEvents: number;
    duration: number;
    eventTypes: Record<string, number>;
  } {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const eventTypes: Record<string, number> = {};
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
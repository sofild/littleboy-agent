/**
 * MCP (Model Context Protocol) Manager
 *
 * Supports multiple transports:
 * - stdio: Local process
 * - sse: Remote service
 * - websocket: Real-time communication
 * - inprocess: In-memory module
 */
import { MCPServerConfig } from '../types.js';
export declare class MCPManager {
    private connections;
    private config;
    /**
     * Load MCP configuration
     */
    loadConfig(configPath: string): Promise<void>;
    /**
     * Connect to an MCP server
     */
    connect(name: string, config: MCPServerConfig): Promise<boolean>;
    /**
     * Connect via stdio
     */
    private connectStdio;
    /**
     * Connect via SSE
     */
    private connectSSE;
    /**
     * Connect via WebSocket
     */
    private connectWebSocket;
    /**
     * Connect in-process
     */
    private connectInProcess;
    /**
     * Disconnect from an MCP server
     */
    disconnect(name: string): Promise<void>;
    /**
     * Get all connected MCP servers
     */
    getConnectedServers(): string[];
    /**
     * Get tools from an MCP server
     */
    getServerTools(name: string): string[];
    /**
     * Check if a server is connected
     */
    isConnected(name: string): boolean;
    /**
     * Disconnect all servers
     */
    disconnectAll(): Promise<void>;
}
//# sourceMappingURL=manager.d.ts.map
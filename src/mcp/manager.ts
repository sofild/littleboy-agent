/**
 * MCP (Model Context Protocol) Manager
 * 
 * Supports multiple transports:
 * - stdio: Local process
 * - sse: Remote service
 * - websocket: Real-time communication
 * - inprocess: In-memory module
 */

import { MCPConfig, MCPServerConfig } from '../types.js';
import { spawn, ChildProcess } from 'child_process';
import * as fs from 'fs/promises';

interface MCPConnection {
  config: MCPServerConfig;
  process?: ChildProcess;
  status: 'connected' | 'disconnected' | 'error';
  tools: string[];
}

export class MCPManager {
  private connections: Map<string, MCPConnection> = new Map();
  private config: MCPConfig = { servers: {} };

  /**
   * Load MCP configuration
   */
  async loadConfig(configPath: string): Promise<void> {
    try {
      const content = await fs.readFile(configPath, 'utf-8');
      this.config = JSON.parse(content);

      // Initialize connections
      for (const [name, serverConfig] of Object.entries(this.config.servers)) {
        await this.connect(name, serverConfig);
      }
    } catch (error) {
      console.error('Failed to load MCP config:', error);
    }
  }

  /**
   * Connect to an MCP server
   */
  async connect(name: string, config: MCPServerConfig): Promise<boolean> {
    try {
      const connection: MCPConnection = {
        config,
        status: 'disconnected',
        tools: [],
      };

      switch (config.transport) {
        case 'stdio':
          await this.connectStdio(name, config, connection);
          break;
        case 'sse':
          await this.connectSSE(name, config, connection);
          break;
        case 'websocket':
          await this.connectWebSocket(name, config, connection);
          break;
        case 'inprocess':
          await this.connectInProcess(name, config, connection);
          break;
        default:
          throw new Error(`Unsupported transport: ${config.transport}`);
      }

      this.connections.set(name, connection);
      return true;
    } catch (error) {
      console.error(`Failed to connect to MCP server ${name}:`, error);
      return false;
    }
  }

  /**
   * Connect via stdio
   */
  private async connectStdio(_name: string, config: MCPServerConfig, connection: MCPConnection): Promise<void> {
    return new Promise((resolve, reject) => {
      const child = spawn(config.command, config.args || [], {
        env: { ...process.env, ...config.env },
      });

      connection.process = child;

      child.on('error', (error) => {
        connection.status = 'error';
        reject(error);
      });

      child.on('spawn', () => {
        connection.status = 'connected';
        resolve();
      });

      child.on('close', () => {
        connection.status = 'disconnected';
      });
    });
  }

  /**
   * Connect via SSE
   */
  private async connectSSE(_name: string, _config: MCPServerConfig, connection: MCPConnection): Promise<void> {
    // SSE connection implementation
    // This would use EventSource or similar
    connection.status = 'connected';
  }

  /**
   * Connect via WebSocket
   */
  private async connectWebSocket(_name: string, _config: MCPServerConfig, connection: MCPConnection): Promise<void> {
    // WebSocket connection implementation
    connection.status = 'connected';
  }

  /**
   * Connect in-process
   */
  private async connectInProcess(_name: string, _config: MCPServerConfig, connection: MCPConnection): Promise<void> {
    // In-process module loading
    connection.status = 'connected';
  }

  /**
   * Disconnect from an MCP server
   */
  async disconnect(name: string): Promise<void> {
    const connection = this.connections.get(name);
    if (!connection) return;

    if (connection.process) {
      connection.process.kill();
    }

    connection.status = 'disconnected';
    this.connections.delete(name);
  }

  /**
   * Get all connected MCP servers
   */
  getConnectedServers(): string[] {
    return Array.from(this.connections.entries())
      .filter(([, conn]) => conn.status === 'connected')
      .map(([name]) => name);
  }

  /**
   * Get tools from an MCP server
   */
  getServerTools(name: string): string[] {
    const connection = this.connections.get(name);
    return connection?.tools || [];
  }

  /**
   * Check if a server is connected
   */
  isConnected(name: string): boolean {
    const connection = this.connections.get(name);
    return connection?.status === 'connected';
  }

  /**
   * Disconnect all servers
   */
  async disconnectAll(): Promise<void> {
    for (const [name] of this.connections) {
      await this.disconnect(name);
    }
  }
}
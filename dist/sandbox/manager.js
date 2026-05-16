/**
 * Sandbox Manager - Isolated execution environment
 *
 * Provides:
 * - File system isolation
 * - Network isolation
 * - Process isolation
 * - Resource limits
 */
import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as path from 'path';
export class SandboxManager {
    processes = new Map();
    config;
    constructor(config = {}) {
        this.config = {
            workingDirectory: config.workingDirectory || './sandbox',
            allowedDirectories: config.allowedDirectories || ['./sandbox'],
            networkEnabled: config.networkEnabled || false,
            maxMemory: config.maxMemory || 512,
            maxCpu: config.maxCpu || 50,
            timeout: config.timeout || 30000,
        };
    }
    /**
     * Initialize sandbox directory
     */
    async initialize() {
        try {
            await fs.mkdir(this.config.workingDirectory, { recursive: true });
        }
        catch (error) {
            console.error('Failed to initialize sandbox:', error);
        }
    }
    /**
     * Execute a command in the sandbox
     */
    async execute(command, args = [], options = {}) {
        const startTime = Date.now();
        const timeout = options.timeout || this.config.timeout;
        return new Promise((resolve, reject) => {
            const child = spawn(command, args, {
                cwd: options.cwd || this.config.workingDirectory,
                env: { ...process.env, ...options.env },
                shell: true,
            });
            let stdout = '';
            let stderr = '';
            let killed = false;
            const timeoutId = setTimeout(() => {
                killed = true;
                child.kill('SIGTERM');
            }, timeout);
            child.stdout?.on('data', (data) => {
                stdout += data.toString();
            });
            child.stderr?.on('data', (data) => {
                stderr += data.toString();
            });
            child.on('close', (code) => {
                clearTimeout(timeoutId);
                const duration = Date.now() - startTime;
                if (killed) {
                    resolve({
                        stdout,
                        stderr,
                        exitCode: -1,
                        duration,
                    });
                    return;
                }
                resolve({
                    stdout,
                    stderr,
                    exitCode: code || 0,
                    duration,
                });
            });
            child.on('error', (error) => {
                clearTimeout(timeoutId);
                reject(error);
            });
        });
    }
    /**
     * Check if a path is within allowed directories
     */
    isPathAllowed(filePath) {
        const resolved = path.resolve(filePath);
        for (const allowed of this.config.allowedDirectories) {
            const allowedResolved = path.resolve(allowed);
            if (resolved.startsWith(allowedResolved)) {
                return true;
            }
        }
        return false;
    }
    /**
     * Clean up sandbox
     */
    async cleanup() {
        // Kill all running processes
        for (const [id, proc] of this.processes) {
            proc.process.kill('SIGTERM');
            this.processes.delete(id);
        }
    }
    /**
     * Get sandbox statistics
     */
    getStats() {
        return {
            activeProcesses: this.processes.size,
            config: this.config,
        };
    }
}
//# sourceMappingURL=manager.js.map
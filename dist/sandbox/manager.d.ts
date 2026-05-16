/**
 * Sandbox Manager - Isolated execution environment
 *
 * Provides:
 * - File system isolation
 * - Network isolation
 * - Process isolation
 * - Resource limits
 */
interface SandboxConfig {
    workingDirectory: string;
    allowedDirectories: string[];
    networkEnabled: boolean;
    maxMemory: number;
    maxCpu: number;
    timeout: number;
}
export declare class SandboxManager {
    private processes;
    private config;
    constructor(config?: Partial<SandboxConfig>);
    /**
     * Initialize sandbox directory
     */
    initialize(): Promise<void>;
    /**
     * Execute a command in the sandbox
     */
    execute(command: string, args?: string[], options?: {
        cwd?: string;
        env?: Record<string, string>;
        timeout?: number;
    }): Promise<{
        stdout: string;
        stderr: string;
        exitCode: number;
        duration: number;
    }>;
    /**
     * Check if a path is within allowed directories
     */
    isPathAllowed(filePath: string): boolean;
    /**
     * Clean up sandbox
     */
    cleanup(): Promise<void>;
    /**
     * Get sandbox statistics
     */
    getStats(): {
        activeProcesses: number;
        config: SandboxConfig;
    };
}
export {};
//# sourceMappingURL=manager.d.ts.map
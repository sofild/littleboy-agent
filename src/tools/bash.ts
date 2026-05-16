/**
 * Bash command execution tool
 */

import { z } from 'zod';
import { spawn } from 'child_process';
import { BaseTool } from './base.js';
import { ToolContext, ToolResult } from '../types.js';

const BashInput = z.object({
  command: z.string().describe('Command to execute'),
  args: z.array(z.string()).optional().describe('Command arguments'),
  cwd: z.string().optional().describe('Working directory'),
  timeout: z.number().optional().describe('Timeout in milliseconds'),
  env: z.record(z.string()).optional().describe('Environment variables'),
});

export class BashTool extends BaseTool<z.infer<typeof BashInput>, { stdout: string; stderr: string; exitCode: number }> {
  name = 'Bash';
  aliases = ['shell', 'cmd'];
  description = 'Execute shell commands';
  inputSchema = BashInput;

  async call(args: z.infer<typeof BashInput>, context: ToolContext): Promise<ToolResult<{ stdout: string; stderr: string; exitCode: number }>> {
    return new Promise((resolve) => {
      const command = args.command;
      const commandArgs = args.args || [];
      const cwd = args.cwd || context.workingDirectory;
      const timeout = args.timeout || 30000;
      
      const child = spawn(command, commandArgs, {
        cwd,
        env: { ...process.env, ...args.env },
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
        
        if (killed) {
          resolve({
            success: false,
            data: { stdout, stderr, exitCode: -1 },
            error: 'Command timed out',
          });
          return;
        }
        
        resolve({
          success: code === 0,
          data: { stdout, stderr, exitCode: code || 0 },
        });
      });
      
      child.on('error', (error) => {
        clearTimeout(timeoutId);
        resolve({
          success: false,
          data: { stdout, stderr, exitCode: -1 },
          error: error.message,
        });
      });
    });
  }

  isDestructive(args: z.infer<typeof BashInput>): boolean {
    // Check for potentially destructive commands
    const destructivePatterns = [
      /rm\s+-[rf]/i,
      /mkfs\./i,
      /dd\s+if=/i,
      /format\s+/i,
    ];
    
    return destructivePatterns.some(pattern => pattern.test(args.command));
  }

  isConcurrencySafe(_args: z.infer<typeof BashInput>): boolean {
    // Most bash commands are not concurrency safe
    return false;
  }
}
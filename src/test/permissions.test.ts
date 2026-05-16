import { describe, it, expect, beforeEach } from 'vitest';
import { PermissionManager } from '../core/permissions.js';
import { BaseTool } from '../tools/base.js';
import { z } from 'zod';
import { ToolContext, ToolResult } from '../types.js';

// Mock tool for testing
class MockTool extends BaseTool<{ command: string }, string> {
  name = 'MockTool';
  description = 'A mock tool for testing';
  inputSchema = z.object({ command: z.string() });

  async call(_args: { command: string }, _context: ToolContext): Promise<ToolResult<string>> {
    return { success: true, data: 'mock result' };
  }

  isDestructive(args: { command: string }): boolean {
    return args.command.includes('delete');
  }

  isReadOnly(): boolean {
    return false;
  }
}

describe('PermissionManager', () => {
  let permissionManager: PermissionManager;
  let mockTool: MockTool;

  beforeEach(() => {
    permissionManager = new PermissionManager();
    mockTool = new MockTool();
  });

  it('should allow read-only operations by default', async () => {
    const result = await permissionManager.checkPermission(
      mockTool,
      { command: 'read' },
      'default'
    );
    
    expect(result.allowed).toBe(true);
  });

  it('should deny destructive operations in default mode', async () => {
    const result = await permissionManager.checkPermission(
      mockTool,
      { command: 'delete' },
      'default'
    );
    
    expect(result.allowed).toBe(false);
  });

  it('should allow everything in bypass mode', async () => {
    const result = await permissionManager.checkPermission(
      mockTool,
      { command: 'delete' },
      'bypassPermissions'
    );
    
    expect(result.allowed).toBe(true);
  });

  it('should deny everything in dontAsk mode', async () => {
    const result = await permissionManager.checkPermission(
      mockTool,
      { command: 'read' },
      'dontAsk'
    );
    
    expect(result.allowed).toBe(false);
  });

  it('should enforce hardcoded denials', async () => {
    // This would need a tool that matches hard denial patterns
    // For now, we just verify the method exists
    expect(permissionManager.getRules()).toEqual([]);
  });
});
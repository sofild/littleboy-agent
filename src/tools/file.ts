/**
 * File operations tool
 */

import { z } from 'zod';
import * as fs from 'fs/promises';
import * as path from 'path';
import { BaseTool } from './base.js';
import { ToolContext, ToolResult } from '../types.js';

const ReadFileInput = z.object({
  path: z.string().describe('Path to the file to read'),
  offset: z.number().optional().describe('Line offset to start reading from'),
  limit: z.number().optional().describe('Number of lines to read'),
});

const WriteFileInput = z.object({
  paths: z.array(z.string()).describe('Paths to write to'),
  content: z.string().describe('Content to write'),
  append: z.boolean().optional().describe('Whether to append instead of overwrite'),
});

const EditFileInput = z.object({
  paths: z.array(z.string()).describe('Paths to edit'),
  oldString: z.string().describe('String to replace'),
  newString: z.string().describe('Replacement string'),
});

const ListDirectoryInput = z.object({
  paths: z.array(z.string()).describe('Paths to list'),
  depth: z.number().optional().describe('How many levels to recurse'),
});

export class ReadFileTool extends BaseTool<z.infer<typeof ReadFileInput>, string> {
  name = 'ReadFile';
  aliases = ['read'];
  description = 'Read the contents of a file';
  inputSchema = ReadFileInput;

  async call(args: z.infer<typeof ReadFileInput>, context: ToolContext): Promise<ToolResult<string>> {
    try {
      const filePath = path.resolve(context.workingDirectory, args.path);
      const content = await fs.readFile(filePath, 'utf-8');
      
      let lines = content.split('\n');
      
      if (args.offset) {
        lines = lines.slice(args.offset);
      }
      
      if (args.limit) {
        lines = lines.slice(0, args.limit);
      }
      
      return {
        success: true,
        data: lines.join('\n'),
      };
    } catch (error) {
      return {
        success: false,
        data: '',
        error: error instanceof Error ? error.message : 'Failed to read file',
      };
    }
  }

  isReadOnly(): boolean {
    return true;
  }
}

export class WriteFileTool extends BaseTool<z.infer<typeof WriteFileInput>, string[]> {
  name = 'WriteFile';
  aliases = ['write'];
  description = 'Write content to a file';
  inputSchema = WriteFileInput;

  async call(args: z.infer<typeof WriteFileInput>, context: ToolContext): Promise<ToolResult<string[]>> {
    const results: string[] = [];
    
    for (const filePath of args.paths) {
      try {
        const fullPath = path.resolve(context.workingDirectory, filePath);
        
        if (args.append) {
          await fs.appendFile(fullPath, args.content, 'utf-8');
        } else {
          await fs.writeFile(fullPath, args.content, 'utf-8');
        }
        
        results.push(`Wrote ${filePath}`);
      } catch (error) {
        results.push(`Failed to write ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return {
      success: results.every(r => r.startsWith('Wrote')),
      data: results,
    };
  }

  isDestructive(args: z.infer<typeof WriteFileInput>): boolean {
    return !args.append;
  }
}

export class EditFileTool extends BaseTool<z.infer<typeof EditFileInput>, string[]> {
  name = 'EditFile';
  aliases = ['edit'];
  description = 'Edit a file by replacing a string with another';
  inputSchema = EditFileInput;

  async call(args: z.infer<typeof EditFileInput>, context: ToolContext): Promise<ToolResult<string[]>> {
    const results: string[] = [];
    
    for (const filePath of args.paths) {
      try {
        const fullPath = path.resolve(context.workingDirectory, filePath);
        const content = await fs.readFile(fullPath, 'utf-8');
        
        if (!content.includes(args.oldString)) {
          results.push(`Failed to edit ${filePath}: oldString not found`);
          continue;
        }
        
        const newContent = content.replace(args.oldString, args.newString);
        await fs.writeFile(fullPath, newContent, 'utf-8');
        
        results.push(`Edited ${filePath}`);
      } catch (error) {
        results.push(`Failed to edit ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return {
      success: results.every(r => r.startsWith('Edited')),
      data: results,
    };
  }

  isDestructive(_args: z.infer<typeof EditFileInput>): boolean {
    return true;
  }
}

export class ListDirectoryTool extends BaseTool<z.infer<typeof ListDirectoryInput>, string[]> {
  name = 'ListDirectory';
  aliases = ['ls', 'dir'];
  description = 'List the contents of a directory';
  inputSchema = ListDirectoryInput;

  async call(args: z.infer<typeof ListDirectoryInput>, context: ToolContext): Promise<ToolResult<string[]>> {
    const results: string[] = [];
    
    for (const dirPath of args.paths) {
      try {
        const fullPath = path.resolve(context.workingDirectory, dirPath);
        const entries = await fs.readdir(fullPath, { withFileTypes: true });
        
        const lines = entries.map(entry => {
          const prefix = entry.isDirectory() ? '[DIR] ' : '[FILE] ';
          return prefix + entry.name;
        });
        
        results.push(...lines);
      } catch (error) {
        results.push(`Failed to list ${dirPath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return {
      success: true,
      data: results,
    };
  }

  isReadOnly(): boolean {
    return true;
  }
}
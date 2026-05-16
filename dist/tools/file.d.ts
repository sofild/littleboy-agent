/**
 * File operations tool
 */
import { z } from 'zod';
import { BaseTool } from './base.js';
import { ToolContext, ToolResult } from '../types.js';
declare const ReadFileInput: z.ZodObject<{
    path: z.ZodString;
    offset: z.ZodOptional<z.ZodNumber>;
    limit: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    path: string;
    offset?: number | undefined;
    limit?: number | undefined;
}, {
    path: string;
    offset?: number | undefined;
    limit?: number | undefined;
}>;
declare const WriteFileInput: z.ZodObject<{
    paths: z.ZodArray<z.ZodString, "many">;
    content: z.ZodString;
    append: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    paths: string[];
    content: string;
    append?: boolean | undefined;
}, {
    paths: string[];
    content: string;
    append?: boolean | undefined;
}>;
declare const EditFileInput: z.ZodObject<{
    paths: z.ZodArray<z.ZodString, "many">;
    oldString: z.ZodString;
    newString: z.ZodString;
}, "strip", z.ZodTypeAny, {
    paths: string[];
    oldString: string;
    newString: string;
}, {
    paths: string[];
    oldString: string;
    newString: string;
}>;
declare const ListDirectoryInput: z.ZodObject<{
    paths: z.ZodArray<z.ZodString, "many">;
    depth: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    paths: string[];
    depth?: number | undefined;
}, {
    paths: string[];
    depth?: number | undefined;
}>;
export declare class ReadFileTool extends BaseTool<z.infer<typeof ReadFileInput>, string> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        path: z.ZodString;
        offset: z.ZodOptional<z.ZodNumber>;
        limit: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        path: string;
        offset?: number | undefined;
        limit?: number | undefined;
    }, {
        path: string;
        offset?: number | undefined;
        limit?: number | undefined;
    }>;
    call(args: z.infer<typeof ReadFileInput>, context: ToolContext): Promise<ToolResult<string>>;
    isReadOnly(): boolean;
}
export declare class WriteFileTool extends BaseTool<z.infer<typeof WriteFileInput>, string[]> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        paths: z.ZodArray<z.ZodString, "many">;
        content: z.ZodString;
        append: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        paths: string[];
        content: string;
        append?: boolean | undefined;
    }, {
        paths: string[];
        content: string;
        append?: boolean | undefined;
    }>;
    call(args: z.infer<typeof WriteFileInput>, context: ToolContext): Promise<ToolResult<string[]>>;
    isDestructive(args: z.infer<typeof WriteFileInput>): boolean;
}
export declare class EditFileTool extends BaseTool<z.infer<typeof EditFileInput>, string[]> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        paths: z.ZodArray<z.ZodString, "many">;
        oldString: z.ZodString;
        newString: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        paths: string[];
        oldString: string;
        newString: string;
    }, {
        paths: string[];
        oldString: string;
        newString: string;
    }>;
    call(args: z.infer<typeof EditFileInput>, context: ToolContext): Promise<ToolResult<string[]>>;
    isDestructive(_args: z.infer<typeof EditFileInput>): boolean;
}
export declare class ListDirectoryTool extends BaseTool<z.infer<typeof ListDirectoryInput>, string[]> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        paths: z.ZodArray<z.ZodString, "many">;
        depth: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        paths: string[];
        depth?: number | undefined;
    }, {
        paths: string[];
        depth?: number | undefined;
    }>;
    call(args: z.infer<typeof ListDirectoryInput>, context: ToolContext): Promise<ToolResult<string[]>>;
    isReadOnly(): boolean;
}
export {};
//# sourceMappingURL=file.d.ts.map
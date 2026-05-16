/**
 * Bash command execution tool
 */
import { z } from 'zod';
import { BaseTool } from './base.js';
import { ToolContext, ToolResult } from '../types.js';
declare const BashInput: z.ZodObject<{
    command: z.ZodString;
    args: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    cwd: z.ZodOptional<z.ZodString>;
    timeout: z.ZodOptional<z.ZodNumber>;
    env: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    command: string;
    timeout?: number | undefined;
    args?: string[] | undefined;
    cwd?: string | undefined;
    env?: Record<string, string> | undefined;
}, {
    command: string;
    timeout?: number | undefined;
    args?: string[] | undefined;
    cwd?: string | undefined;
    env?: Record<string, string> | undefined;
}>;
export declare class BashTool extends BaseTool<z.infer<typeof BashInput>, {
    stdout: string;
    stderr: string;
    exitCode: number;
}> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        command: z.ZodString;
        args: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        cwd: z.ZodOptional<z.ZodString>;
        timeout: z.ZodOptional<z.ZodNumber>;
        env: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        command: string;
        timeout?: number | undefined;
        args?: string[] | undefined;
        cwd?: string | undefined;
        env?: Record<string, string> | undefined;
    }, {
        command: string;
        timeout?: number | undefined;
        args?: string[] | undefined;
        cwd?: string | undefined;
        env?: Record<string, string> | undefined;
    }>;
    call(args: z.infer<typeof BashInput>, context: ToolContext): Promise<ToolResult<{
        stdout: string;
        stderr: string;
        exitCode: number;
    }>>;
    isDestructive(args: z.infer<typeof BashInput>): boolean;
    isConcurrencySafe(_args: z.infer<typeof BashInput>): boolean;
}
export {};
//# sourceMappingURL=bash.d.ts.map
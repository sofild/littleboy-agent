/**
 * Network operations tool
 */
import { z } from 'zod';
import { BaseTool } from './base.js';
import { ToolContext, ToolResult } from '../types.js';
declare const FetchInput: z.ZodObject<{
    url: z.ZodString;
    method: z.ZodOptional<z.ZodEnum<["GET", "POST", "PUT", "DELETE", "PATCH"]>>;
    headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    body: z.ZodOptional<z.ZodString>;
    timeout: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    url: string;
    method?: "POST" | "GET" | "PUT" | "DELETE" | "PATCH" | undefined;
    headers?: Record<string, string> | undefined;
    body?: string | undefined;
    timeout?: number | undefined;
}, {
    url: string;
    method?: "POST" | "GET" | "PUT" | "DELETE" | "PATCH" | undefined;
    headers?: Record<string, string> | undefined;
    body?: string | undefined;
    timeout?: number | undefined;
}>;
declare const SearchInput: z.ZodObject<{
    query: z.ZodString;
    engine: z.ZodOptional<z.ZodEnum<["google", "bing", "duckduckgo"]>>;
    numResults: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    query: string;
    engine?: "google" | "bing" | "duckduckgo" | undefined;
    numResults?: number | undefined;
}, {
    query: string;
    engine?: "google" | "bing" | "duckduckgo" | undefined;
    numResults?: number | undefined;
}>;
export declare class FetchTool extends BaseTool<z.infer<typeof FetchInput>, {
    status: number;
    headers: Record<string, string>;
    body: string;
}> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        url: z.ZodString;
        method: z.ZodOptional<z.ZodEnum<["GET", "POST", "PUT", "DELETE", "PATCH"]>>;
        headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        body: z.ZodOptional<z.ZodString>;
        timeout: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        method?: "POST" | "GET" | "PUT" | "DELETE" | "PATCH" | undefined;
        headers?: Record<string, string> | undefined;
        body?: string | undefined;
        timeout?: number | undefined;
    }, {
        url: string;
        method?: "POST" | "GET" | "PUT" | "DELETE" | "PATCH" | undefined;
        headers?: Record<string, string> | undefined;
        body?: string | undefined;
        timeout?: number | undefined;
    }>;
    call(args: z.infer<typeof FetchInput>, _context: ToolContext): Promise<ToolResult<{
        status: number;
        headers: Record<string, string>;
        body: string;
    }>>;
    isReadOnly(): boolean;
}
export declare class SearchTool extends BaseTool<z.infer<typeof SearchInput>, {
    title: string;
    url: string;
    snippet: string;
}[]> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        query: z.ZodString;
        engine: z.ZodOptional<z.ZodEnum<["google", "bing", "duckduckgo"]>>;
        numResults: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        query: string;
        engine?: "google" | "bing" | "duckduckgo" | undefined;
        numResults?: number | undefined;
    }, {
        query: string;
        engine?: "google" | "bing" | "duckduckgo" | undefined;
        numResults?: number | undefined;
    }>;
    call(args: z.infer<typeof SearchInput>, _context: ToolContext): Promise<ToolResult<{
        title: string;
        url: string;
        snippet: string;
    }[]>>;
    isReadOnly(): boolean;
}
export {};
//# sourceMappingURL=network.d.ts.map
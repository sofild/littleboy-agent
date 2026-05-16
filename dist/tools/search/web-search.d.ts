import { z } from 'zod';
import { BaseTool } from '../base.js';
import { ToolContext, ToolResult } from '../../types.js';
import { SearchResult } from './engines/base.js';
declare const WebSearchInput: z.ZodObject<{
    query: z.ZodString;
    numResults: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    query: string;
    numResults?: number | undefined;
}, {
    query: string;
    numResults?: number | undefined;
}>;
export declare class WebSearchTool extends BaseTool<z.infer<typeof WebSearchInput>, SearchResult[]> {
    name: string;
    aliases: string[];
    description: string;
    inputSchema: z.ZodObject<{
        query: z.ZodString;
        numResults: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        query: string;
        numResults?: number | undefined;
    }, {
        query: string;
        numResults?: number | undefined;
    }>;
    private engines;
    constructor();
    call(args: z.infer<typeof WebSearchInput>, _context: ToolContext): Promise<ToolResult<SearchResult[]>>;
    isReadOnly(): boolean;
}
export {};
//# sourceMappingURL=web-search.d.ts.map
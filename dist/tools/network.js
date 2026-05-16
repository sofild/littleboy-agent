/**
 * Network operations tool
 */
import { z } from 'zod';
import { BaseTool } from './base.js';
const FetchInput = z.object({
    url: z.string().describe('URL to fetch'),
    method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']).optional().describe('HTTP method'),
    headers: z.record(z.string()).optional().describe('HTTP headers'),
    body: z.string().optional().describe('Request body'),
    timeout: z.number().optional().describe('Timeout in milliseconds'),
});
const SearchInput = z.object({
    query: z.string().describe('Search query'),
    engine: z.enum(['google', 'bing', 'duckduckgo']).optional().describe('Search engine to use'),
    numResults: z.number().optional().describe('Number of results to return'),
});
export class FetchTool extends BaseTool {
    name = 'Fetch';
    aliases = ['http', 'request'];
    description = 'Make HTTP requests to fetch data from the web';
    inputSchema = FetchInput;
    async call(args, _context) {
        try {
            const controller = new AbortController();
            const timeout = args.timeout || 30000;
            const timeoutId = setTimeout(() => controller.abort(), timeout);
            const response = await fetch(args.url, {
                method: args.method || 'GET',
                headers: args.headers || {},
                body: args.body,
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            const body = await response.text();
            const headers = {};
            response.headers.forEach((value, key) => {
                headers[key] = value;
            });
            return {
                success: true,
                data: {
                    status: response.status,
                    headers,
                    body,
                },
            };
        }
        catch (error) {
            return {
                success: false,
                data: { status: 0, headers: {}, body: '' },
                error: error instanceof Error ? error.message : 'Failed to fetch',
            };
        }
    }
    isReadOnly() {
        return true;
    }
}
export class SearchTool extends BaseTool {
    name = 'Search';
    aliases = ['web_search', 'google'];
    description = 'Search the web for information';
    inputSchema = SearchInput;
    async call(args, _context) {
        try {
            // For demonstration, we'll use a simple DuckDuckGo search
            // In production, you'd use a proper search API
            const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(args.query)}`;
            const response = await fetch(searchUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                },
            });
            const html = await response.text();
            // Simple parsing - in production use proper HTML parsing
            const results = [];
            // Extract results from HTML (simplified)
            const resultRegex = /<a[^>]*class="result__a"[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g;
            let match;
            let count = 0;
            const maxResults = args.numResults || 5;
            while ((match = resultRegex.exec(html)) !== null && count < maxResults) {
                results.push({
                    title: match[2],
                    url: match[1],
                    snippet: 'Search result from DuckDuckGo',
                });
                count++;
            }
            return {
                success: true,
                data: results,
            };
        }
        catch (error) {
            return {
                success: false,
                data: [],
                error: error instanceof Error ? error.message : 'Search failed',
            };
        }
    }
    isReadOnly() {
        return true;
    }
}
//# sourceMappingURL=network.js.map
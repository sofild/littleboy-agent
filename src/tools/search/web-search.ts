import { z } from 'zod';
import chalk from 'chalk';
import { BaseTool } from '../base.js';
import { ToolContext, ToolResult } from '../../types.js';
import { SearchEngine, SearchResult } from './engines/base.js';
import { BingSearchEngine } from './engines/bing.js';
import { BaiduSearchEngine } from './engines/baidu.js';
import { TavilySearchEngine } from './engines/tavily.js';

const WebSearchInput = z.object({
  query: z.string().describe('Search query'),
  numResults: z.number().optional().describe('Number of results to return (default: 10)'),
});

export class WebSearchTool extends BaseTool<z.infer<typeof WebSearchInput>, SearchResult[]> {
  name = 'WebSearch';
  aliases = ['web_search', 'search'];
  description = 'Search the web using multiple search engines with automatic fallback (Bing -> Baidu -> Tavily)';
  inputSchema = WebSearchInput;

  private engines: SearchEngine[];

  constructor() {
    super();
    this.engines = [
      new BingSearchEngine(),
      new BaiduSearchEngine(),
      new TavilySearchEngine(),
    ];
  }

  async call(args: z.infer<typeof WebSearchInput>, _context: ToolContext): Promise<ToolResult<SearchResult[]>> {
    const maxResults = args.numResults || 10;
    const errors: string[] = [];

    for (const engine of this.engines) {
      try {
        const results = await engine.search(args.query, maxResults);
        return {
          success: true,
          data: results,
          metadata: { engine: engine.name },
        };
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        console.log(chalk.gray(`[WebSearch] ${engine.name} failed: ${msg}`));
        errors.push(`${engine.name}: ${msg}`);
      }
    }

    console.log(`[WebSearch] All engines failed`);
    return {
      success: false,
      data: [],
      error: `All search engines failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`,
    };
  }

  isReadOnly(): boolean {
    return true;
  }
}
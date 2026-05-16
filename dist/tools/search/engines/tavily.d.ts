import { SearchEngine, SearchResult } from './base.js';
export declare class TavilySearchEngine implements SearchEngine {
    name: string;
    search(query: string, maxResults?: number): Promise<SearchResult[]>;
}
//# sourceMappingURL=tavily.d.ts.map
import { SearchEngine, SearchResult } from './base.js';
export declare class BingSearchEngine implements SearchEngine {
    name: string;
    search(query: string, maxResults?: number): Promise<SearchResult[]>;
}
//# sourceMappingURL=bing.d.ts.map
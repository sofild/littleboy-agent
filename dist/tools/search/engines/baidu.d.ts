import { SearchEngine, SearchResult } from './base.js';
export declare class BaiduSearchEngine implements SearchEngine {
    name: string;
    search(query: string, maxResults?: number): Promise<SearchResult[]>;
}
//# sourceMappingURL=baidu.d.ts.map
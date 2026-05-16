export interface SearchResult {
    title: string;
    url: string;
    snippet: string;
}
export interface SearchEngine {
    name: string;
    search(query: string, maxResults?: number): Promise<SearchResult[]>;
}
//# sourceMappingURL=base.d.ts.map
const API_URL = 'https://api.tavily.com/search';
export class TavilySearchEngine {
    name = 'tavily';
    async search(query, maxResults = 5) {
        const apiKey = process.env.TAVILY_API_KEY;
        if (!apiKey) {
            throw new Error('TAVILY_API_KEY environment variable not set');
        }
        const body = {
            api_key: apiKey,
            query,
            max_results: Math.min(maxResults, 20),
            search_depth: 'basic',
            include_answer: false,
        };
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
            signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!response.ok) {
            throw new Error(`Tavily API error ${response.status}`);
        }
        const data = await response.json();
        const items = data.results || [];
        return items.map((item) => ({
            title: item.title || '',
            url: item.url || '',
            snippet: (item.content || '').slice(0, 300),
        }));
    }
}
//# sourceMappingURL=tavily.js.map
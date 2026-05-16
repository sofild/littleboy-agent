import { SearchEngine, SearchResult } from './base.js';

const API_URL = 'https://qianfan.baidubce.com/v2/ai_search/web_search';

export class BaiduSearchEngine implements SearchEngine {
  name = 'baidu';

  async search(query: string, maxResults: number = 10): Promise<SearchResult[]> {
    const apiKey = process.env.BAIDU_API_KEY || process.env.BAIDU_QIANFAN_API_KEY;
    if (!apiKey) {
      throw new Error('BAIDU_API_KEY environment variable not set');
    }

    const body = {
      messages: [{ content: query, role: 'user' }],
      search_source: 'baidu_search_v2',
      resource_type_filter: [{ type: 'web', top_k: Math.min(maxResults, 50) }],
      search_filter: {},
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'X-Appbuilder-From': 'littleboy-agent',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Baidu API error ${response.status}`);
    }

    const data = await response.json() as { code?: number; message?: string; references?: Array<{ title: string; url: string; content?: string }> };

    if (data.code) {
      throw new Error(`Baidu API error: ${data.message || 'Unknown error'}`);
    }

    const references = data.references || [];
    return references.map((ref) => ({
      title: ref.title || '',
      url: ref.url || '',
      snippet: (ref.content || '').slice(0, 300),
    }));
  }
}
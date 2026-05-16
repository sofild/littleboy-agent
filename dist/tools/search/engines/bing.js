import * as cheerio from 'cheerio';
export class BingSearchEngine {
    name = 'bing';
    async search(query, maxResults = 10) {
        const url = `https://cn.bing.com/search?q=${encodeURIComponent(query)}&ensearch=0`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            },
            signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!response.ok) {
            throw new Error(`Bing search returned status ${response.status}`);
        }
        const html = await response.text();
        const $ = cheerio.load(html);
        const results = [];
        let items = $('li.b_algo').toArray();
        if (items.length === 0) {
            items = $('ol#b_results > li').toArray();
        }
        if (items.length === 0) {
            items = $('.b_algo').toArray();
        }
        for (let i = 0; i < items.length && results.length < maxResults; i++) {
            const el = items[i];
            const titleEl = $(el).find('h2 a').first();
            const title = titleEl.text().trim();
            const url = titleEl.attr('href') || '';
            let snippet = '';
            const captionEl = $(el).find('.b_caption p').first();
            if (captionEl.length) {
                snippet = captionEl.text().trim();
            }
            else {
                const capDiv = $(el).find('div.b_caption').first();
                if (capDiv.length) {
                    snippet = capDiv.text().trim();
                }
            }
            if (title && url) {
                results.push({ title, url, snippet: snippet.slice(0, 300) });
            }
        }
        if (results.length === 0) {
            throw new Error(`Bing returned no results for: ${query}`);
        }
        return results;
    }
}
//# sourceMappingURL=bing.js.map
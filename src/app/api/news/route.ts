import { NextResponse } from 'next/server';
import Parser from 'rss-parser';

interface NewsItem {
  title: string;
  link: string;
  source: string;
  pubDate: string;
  description: string;
  image: string;
}

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
    ],
  },
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractImage(item: any): string {
  // Check enclosure
  if (item.enclosure?.url) return item.enclosure.url;

  // Check media:thumbnail (custom field)
  if (item.mediaThumbnail?.$?.url) return item.mediaThumbnail.$.url;

  // Check media:content (custom field)
  if (item.mediaContent?.$?.url) return item.mediaContent.$.url;

  // Try to find image in content HTML
  const content = item['content:encoded'] || item.content || '';
  const imgMatch = String(content).match(/<img[^>]+src=["']([^"']+)["']/);
  if (imgMatch?.[1]) return imgMatch[1];

  return '';
}

const STOCK_FEEDS = [
  { url: 'https://finance.yahoo.com/news/rssindex', source: 'Yahoo Finance' },
  { url: 'https://www.ft.com/?format=rss', source: 'Financial Times' },
  { url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html', source: 'CNBC' },
];

const CRYPTO_FEEDS = [
  { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', source: 'CoinDesk' },
  { url: 'https://cointelegraph.com/rss', source: 'CoinTelegraph' },
  { url: 'https://www.theblock.co/rss.xml', source: 'The Block' },
  { url: 'https://thedefiant.io/feed', source: 'The Defiant' },
];

let cachedNews: NewsItem[] = [];
let lastFetch = 0;
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

async function fetchFeeds(feeds: { url: string; source: string }[]): Promise<NewsItem[]> {
  const allItems: NewsItem[] = [];

  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const parsed = await parser.parseURL(feed.url);
      return (parsed.items || []).map((item) => ({
        title: item.title || '',
        link: item.link || '',
        source: feed.source,
        pubDate: item.pubDate || item.isoDate || '',
        description: (item.contentSnippet || item.content || '').slice(0, 200),
        image: extractImage(item),
      }));
    })
  );

  for (const result of results) {
    if (result.status === 'fulfilled') {
      allItems.push(...result.value);
    }
  }

  allItems.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
  return allItems;
}

async function fetchAllNews(): Promise<NewsItem[]> {
  const [stockNews, cryptoNews] = await Promise.all([
    fetchFeeds(STOCK_FEEDS),
    fetchFeeds(CRYPTO_FEEDS),
  ]);

  return [...stockNews.slice(0, 6), ...cryptoNews.slice(0, 6)];
}

export async function GET() {
  const now = Date.now();

  if (cachedNews.length > 0 && now - lastFetch < CACHE_DURATION) {
    return NextResponse.json(cachedNews);
  }

  try {
    cachedNews = await fetchAllNews();
    lastFetch = now;
    return NextResponse.json(cachedNews);
  } catch {
    return NextResponse.json(cachedNews.length > 0 ? cachedNews : [], { status: cachedNews.length > 0 ? 200 : 500 });
  }
}

import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

export type ExtractedArticle = {
  title: string;
  metaDescription: string;
  content: string;
};

export async function extractArticle(url: string): Promise<ExtractedArticle> {
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 PinGeneratorBot/1.0' } });
  if (!response.ok) {
    throw new Error(`Failed to fetch URL: ${response.status}`);
  }

  const html = await response.text();
  const dom = new JSDOM(html, { url });
  const document = dom.window.document;
  const article = new Readability(document).parse();

  if (!article?.textContent?.trim()) {
    throw new Error('No readable article content found at this URL.');
  }

  const metaDescription =
    document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';

  return {
    title: article.title || document.title || 'Untitled Article',
    metaDescription,
    content: article.textContent.replace(/\s+/g, ' ').trim().slice(0, 18000)
  };
}

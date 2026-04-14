import OpenAI from 'openai';
import { metadataResponseSchema } from './validation';
import { sanitizeFilename } from './sanitizeFilename';

type Input = {
  url: string;
  articleTitle: string;
  metaDescription: string;
  articleSummary: string;
  keywords: string[];
  client: OpenAI;
};

export async function generatePinMetadata(input: Input) {
  const { url, articleTitle, metaDescription, articleSummary, keywords, client } = input;

  const response = await client.responses.create({
    model: 'gpt-4.1',
    text: { format: { type: 'json_object' } },
    input: [
      {
        role: 'system',
        content:
          'You are a Pinterest strategist and creative director. Generate one Pinterest pin package per keyword for a blog post. Each package must stay faithful to the article content. For each keyword, create a strong Pinterest title, description (200-500 chars), alt text, and a background image direction for a high CTR 9:16 vertical pin. The exact keyword entered by the user will be added later as the visible overlay text, so do not rewrite the overlay text. Output valid JSON only with shape: {"articleSummary": string, "pins": PinPackage[]}.'
      },
      {
        role: 'user',
        content: `Blog post URL: ${url}\n\nExtracted blog post title: ${articleTitle}\n\nExtracted meta description: ${metaDescription}\n\nArticle summary:\n${articleSummary}\n\nKeywords:\n${keywords.join('\n')}\n\nInstructions:\nGenerate exactly ${keywords.length} pin packages.\nEach keyword gets one package.\nReturn JSON only.`
      }
    ]
  });

  const raw = JSON.parse(response.output_text);
  const parsed = metadataResponseSchema.parse(raw);

  if (parsed.pins.length !== keywords.length) {
    throw new Error('Metadata output count mismatch with keyword count.');
  }

  const pins = parsed.pins.map((pin, i) => ({
    ...pin,
    keyword: keywords[i],
    downloadFilename: sanitizeFilename(keywords[i])
  }));

  return { articleSummary: parsed.articleSummary, pins };
}

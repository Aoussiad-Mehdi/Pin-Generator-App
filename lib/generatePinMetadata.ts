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
          'You are a Pinterest strategist and creative director. Generate one Pinterest pin package per keyword for a blog post. Each package must stay faithful to the article content. Return JSON only in this exact shape: {"articleSummary": string, "pins": [{"keyword": string, "title": string, "description": string, "altText": string, "styleDirection": string, "colorDirection": string, "visualDirection": string, "backgroundImagePrompt": string, "downloadFilename": string, "designReasoning": string}]}. Descriptions should be around 200-500 chars. Background prompt is for background only, no text rendering.'
      },
      {
        role: 'user',
        content: `Blog post URL: ${url}\n\nExtracted blog post title: ${articleTitle}\n\nExtracted meta description: ${metaDescription}\n\nArticle summary:\n${articleSummary}\n\nKeywords:\n${keywords.join('\n')}\n\nInstructions:\nGenerate exactly ${keywords.length} pin packages in the same order as the keyword list.\nEach keyword gets one package.\nThe exact keyword will be overlaid in code later.\nReturn JSON only.`
      }
    ]
  });

  const raw = JSON.parse(response.output_text);
  const parsed = metadataResponseSchema.parse(raw);

  if (parsed.pins.length !== keywords.length) {
    throw new Error('Metadata output count mismatch with keyword count.');
  }

  const pins = parsed.pins.map((pin, i) => {
    const keyword = keywords[i];
    const safePrompt =
      pin.backgroundImagePrompt?.trim() ||
      `Create a vertical Pinterest-style background image in 9:16 format for the topic "${keyword}". Keep it clean, modern, and high contrast with clear center negative space for text overlay.`;

    return {
      keyword,
      title: pin.title.trim(),
      description: pin.description.trim(),
      altText: pin.altText.trim(),
      styleDirection: pin.styleDirection?.trim() || 'Modern editorial Pinterest style with clean typography space.',
      colorDirection: pin.colorDirection?.trim() || 'High-contrast palette with clear readability for white overlay text.',
      visualDirection: pin.visualDirection?.trim() || 'Single focal composition with central negative space for keyword overlay.',
      backgroundImagePrompt: safePrompt,
      downloadFilename: sanitizeFilename(keyword),
      designReasoning: pin.designReasoning?.trim() || 'Optimized for fast scan readability and click-through performance.'
    };
  });

  return { articleSummary: parsed.articleSummary, pins };
}

import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';

const schema = z.object({
  keyword: z.string().min(1),
  articleSummary: z.string().min(20),
  articleTitle: z.string(),
  metaDescription: z.string(),
  url: z.string().url().optional().or(z.literal(''))
});

export async function POST(req: Request) {
  try {
    const input = schema.parse(await req.json());
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: 'gpt-4.1',
      text: { format: { type: 'json_object' } },
      input: [
        {
          role: 'system',
          content:
            'Return JSON only with keys: title, description, altText, styleDirection, colorDirection, visualDirection, backgroundImagePrompt, designReasoning. Use simple language, active voice, and clean punctuation. Make title and description SEO-friendly for the exact keyword. Description should be around 200-500 characters.'
        },
        {
          role: 'user',
          content: `Generate one Pinterest pin metadata package for keyword: ${input.keyword}. Article title: ${input.articleTitle}. Meta description: ${input.metaDescription}. Summary: ${input.articleSummary}. URL: ${input.url || "not provided"}. Keep language simple and active. Include the exact keyword naturally for SEO. Background prompt must be for background only and reserve central space for overlay text. Make this concept visually distinct from other pins.`
        }
      ]
    });

    const data = JSON.parse(response.output_text) as Record<string, string>;
    return NextResponse.json({
      title: data.title ?? `${input.keyword} Ideas You Need to Save`,
      description: data.description ?? `Discover actionable ${input.keyword} inspiration from this article with practical steps, visual examples, and smart tips you can apply today. Save this pin so you can revisit it whenever you need ideas and click through for the full post.`,
      altText: data.altText ?? `Pinterest-style pin background featuring the topic ${input.keyword} with bold centered keyword overlay.`,
      styleDirection: data.styleDirection ?? 'Modern Pinterest style with clean focal composition.',
      colorDirection: data.colorDirection ?? 'High-contrast color palette for easy mobile readability.',
      visualDirection: data.visualDirection ?? 'Centered composition with strong negative space for keyword text.',
      backgroundImagePrompt:
        data.backgroundImagePrompt ??
        `Create a vertical Pinterest-style background image in 9:16 format for the topic "${input.keyword}". Keep it clean, modern, high-contrast, and leave center negative space for text overlay.`,
      designReasoning: data.designReasoning ?? 'Prioritizes readability and CTR through clear hierarchy and contrast.'
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to regenerate metadata' }, { status: 400 });
  }
}

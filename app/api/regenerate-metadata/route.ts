import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';

const schema = z.object({
  keyword: z.string().min(1),
  articleSummary: z.string().min(20),
  articleTitle: z.string(),
  metaDescription: z.string(),
  url: z.string().url()
});

export async function POST(req: Request) {
  try {
    const input = schema.parse(await req.json());
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: 'gpt-4.1',
      text: { format: { type: 'json_object' } },
      input: `Generate one Pinterest pin metadata package in JSON with keys title, description(200-500 chars), altText, styleDirection, colorDirection, visualDirection, backgroundImagePrompt, designReasoning for keyword: ${input.keyword}. Article title: ${input.articleTitle}. Meta description: ${input.metaDescription}. Summary: ${input.articleSummary}. URL: ${input.url}`
    });

    const data = JSON.parse(response.output_text);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to regenerate metadata' }, { status: 400 });
  }
}

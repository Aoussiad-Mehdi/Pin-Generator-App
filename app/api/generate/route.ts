import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { generationRequestSchema } from '@/lib/validation';
import { generatePinMetadata } from '@/lib/generatePinMetadata';
import { generateBackgroundImage } from '@/lib/generateBackgroundImage';
import { composePinImage } from '@/lib/composePinImage';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = generationRequestSchema.parse(body);

    const lowered = parsed.keywords.map((k) => k.toLowerCase());
    if (new Set(lowered).size !== lowered.length) {
      return NextResponse.json({ error: 'Duplicate keywords detected. Please make each keyword unique.' }, { status: 400 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const metadata = await generatePinMetadata({
      url: parsed.url || '',
      articleTitle: '',
      metaDescription: '',
      articleSummary: 'No article summary provided. Generate high-quality Pinterest pin packages from keyword intent only.',
      keywords: parsed.keywords,
      client
    });

    const pins = await Promise.all(
      metadata.pins.map(async (pin) => {
        const bg = await generateBackgroundImage(pin.backgroundImagePrompt, client);
        const finalImage = await composePinImage(bg, pin.keyword);
        return {
          ...pin,
          pinBase64: finalImage.toString('base64')
        };
      })
    );

    return NextResponse.json({
      articleTitle: '',
      metaDescription: '',
      articleSummary: metadata.articleSummary,
      pins
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error occurred.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

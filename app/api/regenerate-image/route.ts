import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';
import { generateBackgroundImage } from '@/lib/generateBackgroundImage';
import { composePinImage } from '@/lib/composePinImage';

const schema = z.object({ keyword: z.string().min(1), backgroundImagePrompt: z.string().min(10) });

export async function POST(req: Request) {
  try {
    const { keyword, backgroundImagePrompt } = schema.parse(await req.json());
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const bg = await generateBackgroundImage(backgroundImagePrompt, client);
    const finalImage = await composePinImage(bg, keyword);
    return NextResponse.json({ pinBase64: finalImage.toString('base64') });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to regenerate image' }, { status: 400 });
  }
}

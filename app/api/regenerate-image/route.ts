import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';
import { generateBackgroundImage } from '@/lib/generateBackgroundImage';
import { composePinImage } from '@/lib/composePinImage';

const schema = z.object({ keyword: z.string().min(1), backgroundImagePrompt: z.string().min(10) });

const REMIXES = [
  'Use a fresh color palette and a new composition angle.',
  'Use different lighting mood and a distinct focal subject.',
  'Use a premium editorial look with clean geometric balance.',
  'Use a minimalist modern lifestyle scene with airy spacing.'
];

export async function POST(req: Request) {
  try {
    const { keyword, backgroundImagePrompt } = schema.parse(await req.json());
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const remix = REMIXES[Math.floor(Math.random() * REMIXES.length)];
    const prompt = `${backgroundImagePrompt} ${remix} Keep center negative space. Background only, no text.`;
    const bg = await generateBackgroundImage(prompt, client);
    const finalImage = await composePinImage(bg, keyword);
    return NextResponse.json({ pinBase64: finalImage.toString('base64') });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to regenerate image' }, { status: 400 });
  }
}

import OpenAI from 'openai';

export async function generateBackgroundImage(prompt: string, client: OpenAI): Promise<Buffer> {
  const result = await client.images.generate({
    model: 'gpt-image-1',
    prompt,
    size: '1024x1536',
    quality: 'high'
  });

  const base64 = result.data?.[0]?.b64_json;
  if (!base64) {
    throw new Error('Image generation failed: no image data returned.');
  }

  return Buffer.from(base64, 'base64');
}

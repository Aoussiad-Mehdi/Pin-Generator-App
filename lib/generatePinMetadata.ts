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

const STYLE_VARIANTS = [
  {
    style: 'Minimal editorial photo style with crisp depth and clean margins',
    color: 'Warm neutrals with one accent color',
    visual: 'Single focal subject with centered negative space'
  },
  {
    style: 'Modern flat-lay lifestyle style with soft natural shadows',
    color: 'Bright pastel palette with high contrast highlights',
    visual: 'Top-down composition with centered breathing room'
  },
  {
    style: 'Premium studio style with sharp detail and polished texture',
    color: 'Bold vibrant palette with deep contrast',
    visual: 'Hero object composition with clean center zone'
  },
  {
    style: 'Clean illustration-meets-photo hybrid style',
    color: 'Fresh seasonal tones with readable value contrast',
    visual: 'Balanced composition with a strong central text area'
  },
  {
    style: 'Elegant minimalist aesthetic with subtle gradients',
    color: 'Monochrome base plus one punchy accent hue',
    visual: 'Symmetrical composition and clear center focus'
  }
];

export async function generatePinMetadata(input: Input) {
  const { url, articleTitle, metaDescription, articleSummary, keywords, client } = input;

  const response = await client.responses.create({
    model: 'gpt-4.1',
    text: { format: { type: 'json_object' } },
    input: [
      {
        role: 'system',
        content:
          'You are a Pinterest strategist and creative director. Generate one pin package per keyword in the same order. You do not need to fetch or analyze any URL. Use simple language and active voice. Keep punctuation clean. Make title and description SEO-friendly for the exact keyword. Return JSON only with shape: {"articleSummary": string, "pins": [{"keyword": string, "title": string, "description": string, "altText": string, "styleDirection": string, "colorDirection": string, "visualDirection": string, "backgroundImagePrompt": string, "downloadFilename": string, "designReasoning": string}]}. Background prompt must ask for background only (no text on image).'
      },
      {
        role: 'user',
        content: `Optional blog URL context: ${url || "not provided"}\nOptional title context: ${articleTitle || "not provided"}\nOptional meta context: ${metaDescription || "not provided"}\nContext summary: ${articleSummary}\n\nKeywords:\n${keywords.join('\n')}\n\nInstructions:\nGenerate exactly ${keywords.length} pin packages in the same order as the keyword list.\nEach keyword gets one package.\nFor each package, reflect this design intent:\n\"design me a good-looking pin for this blog post: [target keyword]. Use bold and large text overlay in the center. Use minimal design. Follow design best practices to get the best CTR.\"\nDo not include rendered text in the background prompt; text overlay is added in code later.\nReturn JSON only.`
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
    const variant = STYLE_VARIANTS[i % STYLE_VARIANTS.length];

    const styleDirection = pin.styleDirection?.trim() || variant.style;
    const colorDirection = pin.colorDirection?.trim() || variant.color;
    const visualDirection = pin.visualDirection?.trim() || variant.visual;

    const safePrompt =
      pin.backgroundImagePrompt?.trim() ||
      `Design a good-looking Pinterest pin background for this blog keyword: "${keyword}". Use minimal modern design, strong visual quality, and high CTR best practices. Create a unique look that is distinct from other pin designs. ${styleDirection}. ${colorDirection}. ${visualDirection}. Vertical 9:16 composition, high detail, clean focal point, and large centered negative space for bold text overlay. Background only, no words, no letters, no typography.`;

    return {
      keyword,
      title: pin.title.trim(),
      description: pin.description.trim(),
      altText: pin.altText.trim(),
      styleDirection,
      colorDirection,
      visualDirection,
      backgroundImagePrompt: safePrompt,
      downloadFilename: sanitizeFilename(keyword),
      designReasoning:
        pin.designReasoning?.trim() ||
        'Uses a distinct style, color direction, and composition so each pin feels unique and remains easy to read on mobile.'
    };
  });

  return { articleSummary: parsed.articleSummary, pins };
}

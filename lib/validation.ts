import { z } from 'zod';

export const keywordsSchema = z
  .array(z.string().trim())
  .transform((keywords) => keywords.filter(Boolean))
  .refine((keywords) => keywords.length >= 1, 'At least one keyword is required.')
  .refine((keywords) => keywords.length <= 5, 'A maximum of 5 keywords is allowed.');

export const generationRequestSchema = z.object({
  url: z.string().url('Please provide a valid blog post URL.'),
  keywords: keywordsSchema
});

export const pinMetadataSchema = z.object({
  keyword: z.string(),
  title: z.string(),
  description: z.string().min(200).max(500),
  altText: z.string(),
  styleDirection: z.string(),
  colorDirection: z.string(),
  visualDirection: z.string(),
  backgroundImagePrompt: z.string(),
  downloadFilename: z.string(),
  designReasoning: z.string().optional()
});

export const metadataResponseSchema = z.object({
  articleSummary: z.string(),
  pins: z.array(pinMetadataSchema)
});

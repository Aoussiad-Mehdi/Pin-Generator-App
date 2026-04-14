import { z } from 'zod';

export const keywordsSchema = z
  .array(z.string().trim())
  .transform((keywords) => keywords.filter(Boolean))
  .refine((keywords) => keywords.length >= 1, 'At least one keyword is required.')
  .refine((keywords) => keywords.length <= 5, 'A maximum of 5 keywords is allowed.');

export const generationRequestSchema = z.object({
  url: z.string().url('Please provide a valid blog post URL.').optional().or(z.literal('')),
  keywords: keywordsSchema
});

const descriptionSchema = z
  .string()
  .transform((value) => value.trim())
  .refine((value) => value.length >= 120, 'Description must be at least 120 characters.')
  .transform((value) => (value.length > 500 ? value.slice(0, 497).trimEnd() + '...' : value));

export const pinMetadataDraftSchema = z.object({
  keyword: z.string().optional(),
  title: z.string().min(8),
  description: descriptionSchema,
  altText: z.string().min(10),
  styleDirection: z.string().optional(),
  colorDirection: z.string().optional(),
  visualDirection: z.string().optional(),
  backgroundImagePrompt: z.string().min(20).optional(),
  downloadFilename: z.string().optional(),
  designReasoning: z.string().optional()
});

export const metadataResponseSchema = z.object({
  articleSummary: z.string(),
  pins: z.array(pinMetadataDraftSchema)
});

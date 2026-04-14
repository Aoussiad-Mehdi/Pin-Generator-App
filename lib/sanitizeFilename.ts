import slugify from 'slugify';

export function sanitizeFilename(keyword: string): string {
  const clean = slugify(keyword, { lower: true, strict: true, trim: true });
  return `${clean || 'pin'}.png`;
}

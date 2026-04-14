# Pinterest Pin Generator

A Next.js + TypeScript app that turns one blog post URL and 1-5 target keywords into downloadable Pinterest-ready 9:16 pins.

## Features

- URL extraction with article cleanup (Readability)
- Dynamic keyword input (1-5)
- Exact-keyword text overlay on every pin image (centered, bold, readable)
- One pin per keyword (never more)
- Metadata generation per pin (title, description, alt text, creative directions)
- Regenerate image and regenerate metadata actions per pin
- Download image files named from sanitized keywords
- Export JSON for all generated metadata

## Stack

- Next.js App Router
- TypeScript + Tailwind CSS
- OpenAI API (`responses` for text, `gpt-image-1` for backgrounds)
- `sharp` for final image composition
- `zod` for request/response validation

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure env:

```bash
cp .env.example .env.local
```

3. Run dev server:

```bash
npm run dev
```

Open http://localhost:3000

## API flow

`POST /api/generate`
1. Validate URL + keywords
2. Fetch and extract article
3. Summarize article
4. Generate one metadata package per keyword
5. Generate one background image per keyword
6. Compose final PNGs by overlaying the **exact entered keyword** on each image
7. Return base64 previews and metadata

`POST /api/regenerate-image`
- Regenerates only the visual background + composed image for one pin.

`POST /api/regenerate-metadata`
- Regenerates only text metadata and creative direction for one pin.

## Deployment

This app is ready for Vercel deployment.
- Set `OPENAI_API_KEY` in Vercel project environment variables.
- Build command: `npm run build`
- Output: standard Next.js runtime.

## Notes

- Final image output is PNG and composed server-side in 9:16 format (1024x1536).
- Text overlay fidelity is guaranteed by composition code (not left to image model text rendering).

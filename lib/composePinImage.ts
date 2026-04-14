import sharp from 'sharp';

const WIDTH = 1024;
const HEIGHT = 1536;

function wrapKeyword(keyword: string): string[] {
  const words = keyword.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > 18 && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) lines.push(current);
  return lines.slice(0, 5);
}

export async function composePinImage(backgroundBuffer: Buffer, keyword: string): Promise<Buffer> {
  const lines = wrapKeyword(keyword);
  const fontSize = Math.max(56, 110 - lines.length * 10);
  const lineHeight = Math.round(fontSize * 1.16);
  const totalTextHeight = lineHeight * lines.length;
  const startY = Math.round((HEIGHT - totalTextHeight) / 2 + fontSize * 0.8);

  const tspans = lines
    .map((line, i) => `<tspan x="50%" y="${startY + i * lineHeight}">${escapeXml(line)}</tspan>`)
    .join('');

  const svg = `
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgba(0,0,0,0.18)" />
      <stop offset="0.4" stop-color="rgba(0,0,0,0.42)" />
      <stop offset="1" stop-color="rgba(0,0,0,0.2)" />
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="rgba(0,0,0,0.55)"/>
    </filter>
  </defs>
  <rect x="0" y="0" width="${WIDTH}" height="${HEIGHT}" fill="url(#fade)" />
  <rect x="80" y="${Math.round(HEIGHT * 0.25)}" rx="28" ry="28" width="${WIDTH - 160}" height="${Math.round(HEIGHT * 0.5)}" fill="rgba(0,0,0,0.36)"/>
  <text x="50%" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="900" fill="#ffffff" filter="url(#shadow)">${tspans}</text>
</svg>`;

  return sharp(backgroundBuffer).resize(WIDTH, HEIGHT, { fit: 'cover' }).composite([{ input: Buffer.from(svg) }]).png().toBuffer();
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

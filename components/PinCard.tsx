import { PinPackage } from '@/types/pin';

type Props = {
  pin: PinPackage;
  onRegenerateImage: () => void;
  onRegenerateMetadata: () => void;
};

function copy(value: string) {
  navigator.clipboard.writeText(value);
}

export default function PinCard({ pin, onRegenerateImage, onRegenerateMetadata }: Props) {
  const src = `data:image/png;base64,${pin.pinBase64}`;
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <img src={src} alt={pin.altText} className="h-auto w-full" />
      <div className="space-y-3 p-4">
        <p className="text-xs font-semibold uppercase text-rose-700">{pin.keyword}</p>
        <div>
          <p className="text-xs text-slate-500">Title</p>
          <p className="font-semibold">{pin.title}</p>
          <button className="text-xs text-slate-600 underline" onClick={() => copy(pin.title)}>Copy title</button>
        </div>
        <div>
          <p className="text-xs text-slate-500">Description</p>
          <p className="text-sm text-slate-700">{pin.description}</p>
          <button className="text-xs text-slate-600 underline" onClick={() => copy(pin.description)}>Copy description</button>
        </div>
        <div>
          <p className="text-xs text-slate-500">Alt text</p>
          <p className="text-sm text-slate-700">{pin.altText}</p>
          <button className="text-xs text-slate-600 underline" onClick={() => copy(pin.altText)}>Copy alt text</button>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <a href={src} download={pin.downloadFilename} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white">
            Download Image
          </a>
          <button onClick={onRegenerateImage} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">Regenerate image</button>
          <button onClick={onRegenerateMetadata} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">Regenerate metadata</button>
        </div>
      </div>
    </article>
  );
}

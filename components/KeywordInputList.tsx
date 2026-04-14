type Props = {
  keywords: string[];
  setKeywords: (keywords: string[]) => void;
  maxKeywords: number;
};

export default function KeywordInputList({ keywords, setKeywords, maxKeywords }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-700">Target Keywords (1-5)</label>
        <button
          type="button"
          onClick={() => keywords.length < maxKeywords && setKeywords([...keywords, ''])}
          disabled={keywords.length >= maxKeywords}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          Add keyword
        </button>
      </div>
      {keywords.map((keyword, idx) => (
        <div key={idx} className="flex gap-2">
          <input
            value={keyword}
            onChange={(e) => setKeywords(keywords.map((k, i) => (i === idx ? e.target.value : k)))}
            placeholder={`Keyword ${idx + 1}`}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-500"
          />
          <button
            type="button"
            onClick={() => setKeywords(keywords.filter((_, i) => i !== idx))}
            className="rounded-xl border border-slate-300 px-3 text-sm"
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

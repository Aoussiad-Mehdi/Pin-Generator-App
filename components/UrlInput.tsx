type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function UrlInput({ value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700">Blog Post URL (Optional)</label>
      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://example.com/blog-post (optional)"
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-500"
      />
    </div>
  );
}

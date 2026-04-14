'use client';

import { useMemo, useState } from 'react';
import UrlInput from '@/components/UrlInput';
import KeywordInputList from '@/components/KeywordInputList';
import GenerateButton from '@/components/GenerateButton';
import LoadingSteps from '@/components/LoadingSteps';
import ResultGrid from '@/components/ResultGrid';
import type { GenerationResponse, PinPackage } from '@/types/pin';

const MAX = 5;

export default function Page() {
  const [url, setUrl] = useState('');
  const [keywords, setKeywords] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [data, setData] = useState<GenerationResponse | null>(null);

  const cleanedKeywords = useMemo(() => keywords.map((k) => k.trim()).filter(Boolean), [keywords]);

  const validate = () => {
    setWarning('');
    if (!url.trim()) return 'Blog post URL is required.';
    try {
      new URL(url);
    } catch {
      return 'Please enter a valid URL.';
    }
    if (cleanedKeywords.length < 1) return 'At least one keyword is required.';
    if (cleanedKeywords.length > MAX) return 'Maximum 5 keywords allowed.';
    const lowered = cleanedKeywords.map((k) => k.toLowerCase());
    if (new Set(lowered).size !== lowered.length) setWarning('Duplicate keywords detected. Remove duplicates for best results.');
    return '';
  };

  const onGenerate = async () => {
    const inputError = validate();
    if (inputError) {
      setError(inputError);
      return;
    }

    setError('');
    setLoading(true);
    setData(null);
    setProgress(0);
    const timer = window.setInterval(() => setProgress((p) => Math.min(p + 1, 3)), 900);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, keywords: cleanedKeywords })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to generate pins');
      setData(json);
      setProgress(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error');
    } finally {
      window.clearInterval(timer);
      setLoading(false);
    }
  };

  const onRegenerateImage = async (index: number) => {
    if (!data) return;
    const pin = data.pins[index];
    const res = await fetch('/api/regenerate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keyword: pin.keyword, backgroundImagePrompt: pin.backgroundImagePrompt })
    });
    const json = await res.json();
    if (!res.ok) return setError(json.error || 'Failed image regeneration');

    const updatedPins = [...data.pins];
    updatedPins[index] = { ...pin, pinBase64: json.pinBase64 };
    setData({ ...data, pins: updatedPins });
  };

  const onRegenerateMetadata = async (index: number) => {
    if (!data) return;
    const pin = data.pins[index];
    const res = await fetch('/api/regenerate-metadata', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        keyword: pin.keyword,
        articleSummary: data.articleSummary,
        articleTitle: data.articleTitle,
        metaDescription: data.metaDescription,
        url
      })
    });
    const json = await res.json();
    if (!res.ok) return setError(json.error || 'Failed metadata regeneration');

    const updatedPins: PinPackage[] = [...data.pins];
    updatedPins[index] = { ...pin, ...json };
    setData({ ...data, pins: updatedPins });
  };

  const exportJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = 'pinterest-pin-metadata.json';
    a.click();
    URL.revokeObjectURL(href);
  };

  const clear = () => {
    setUrl('');
    setKeywords(['']);
    setError('');
    setWarning('');
    setData(null);
  };

  return (
    <main className="mx-auto max-w-7xl space-y-8 p-6 md:p-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight">Pinterest Pin Generator</h1>
        <p className="text-slate-600">Generate high-CTR Pinterest-ready 9:16 pin images from a blog post URL and up to 5 target keywords.</p>
      </header>

      <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-2">
        <div className="space-y-4">
          <UrlInput value={url} onChange={setUrl} />
          <KeywordInputList keywords={keywords} setKeywords={setKeywords} maxKeywords={MAX} />
          <div className="grid gap-3 sm:grid-cols-2">
            <GenerateButton loading={loading} onClick={onGenerate} />
            <button onClick={clear} className="rounded-xl border border-slate-300 px-4 py-3 font-bold">Clear form</button>
          </div>
          {warning && <p className="text-sm text-amber-700">{warning}</p>}
          {error && <p className="text-sm text-rose-700">{error}</p>}
        </div>
        <LoadingSteps active={progress} />
      </section>

      {data && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Generated Pins ({data.pins.length})</h2>
            <button onClick={exportJson} className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white">Export JSON</button>
          </div>
          <ResultGrid pins={data.pins} onRegenerateImage={onRegenerateImage} onRegenerateMetadata={onRegenerateMetadata} />
        </section>
      )}
    </main>
  );
}

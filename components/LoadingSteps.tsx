const steps = ['Extracting article', 'Generating pin metadata', 'Creating backgrounds', 'Composing final 9:16 pins'];

export default function LoadingSteps({ active }: { active: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-2 text-sm font-semibold">Progress</p>
      <ul className="space-y-1 text-sm">
        {steps.map((step, idx) => (
          <li key={step} className={idx <= active ? 'text-emerald-700' : 'text-slate-400'}>
            {idx <= active ? '●' : '○'} {step}
          </li>
        ))}
      </ul>
    </div>
  );
}

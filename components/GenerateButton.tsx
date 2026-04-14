type Props = { loading: boolean; disabled?: boolean; onClick: () => void };

export default function GenerateButton({ loading, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className="w-full rounded-xl bg-rose-600 px-4 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? 'Generating Pins...' : 'Generate Pins'}
    </button>
  );
}

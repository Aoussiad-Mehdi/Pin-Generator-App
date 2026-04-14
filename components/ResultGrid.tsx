import { PinPackage } from '@/types/pin';
import PinCard from './PinCard';

type Props = {
  pins: PinPackage[];
  onRegenerateImage: (index: number) => void;
  onRegenerateMetadata: (index: number) => void;
};

export default function ResultGrid({ pins, onRegenerateImage, onRegenerateMetadata }: Props) {
  return (
    <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {pins.map((pin, idx) => (
        <PinCard
          key={`${pin.keyword}-${idx}`}
          pin={pin}
          onRegenerateImage={() => onRegenerateImage(idx)}
          onRegenerateMetadata={() => onRegenerateMetadata(idx)}
        />
      ))}
    </section>
  );
}

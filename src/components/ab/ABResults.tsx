import type { ABVariant } from '../../types/ab-test';
import type { RenderStreamResult } from '../../types/script';
import { VideoCell } from './VideoCell';

interface ABResultsProps {
  variants: ABVariant[];
  streams: RenderStreamResult[];
  variantIndexMap: Map<string, number>;
  winnerId: string | null;
  onSetWinner: (variantId: string | null) => void;
}

export function ABResults({ variants, streams, variantIndexMap, winnerId, onSetWinner }: ABResultsProps) {
  return (
    <div className={`grid gap-3 ${variants.length <= 2 ? 'grid-cols-2' : 'grid-cols-2'}`}>
      {variants.map((variant) => {
        const scriptIndex = variantIndexMap.get(variant.id);
        const stream = streams.find((s) => s.scriptIndex === scriptIndex);

        return (
          <VideoCell
            key={variant.id}
            label={variant.label}
            videoUrl={stream?.videoUrl ?? null}
            thumbnailUrl={stream?.thumbnailUrl ?? null}
            isWinner={winnerId === variant.id}
            onMarkWinner={() => onSetWinner(winnerId === variant.id ? null : variant.id)}
          />
        );
      })}
    </div>
  );
}

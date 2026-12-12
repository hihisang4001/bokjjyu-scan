import { useEffect, useRef } from 'react';
import type { Collectible } from '../data/collection';
import { drawCollectible } from '../pixel/collectionArt';
import { drawFish } from '../pixel/oceanArt';

export function CollectibleIcon({ item, fish }: { item?: Collectible; fish?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 48, 48);
    if (item) drawCollectible(ctx, item);
    if (fish !== undefined) {
      ctx.save();
      ctx.scale(2, 2);
      drawFish(ctx, 12, 12, fish);
      ctx.restore();
    }
  }, [item, fish]);
  return <canvas className="collect-icon" ref={ref} width={48} height={48} aria-hidden="true" />;
}

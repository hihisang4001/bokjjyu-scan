import { dreamExtras } from '../data/collection';
import { CollectibleIcon } from './CollectibleIcon';

export function DreamGifts() {
  return (
    <span className="dream-gifts">
      {dreamExtras.map((item) => (
        <span key={item.id}>
          <CollectibleIcon item={item} />
          <b>{item.name}</b>
          <small>{item.shelf === 'outfit' ? '옷장' : '인형'}</small>
        </span>
      ))}
    </span>
  );
}

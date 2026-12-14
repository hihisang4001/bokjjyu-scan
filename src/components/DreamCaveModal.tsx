import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { scannerSound } from '../utils/sound';
import { drawDream, DREAM_HEIGHT, DREAM_WIDTH } from '../pixel/dreamCave';
import { dreamCave } from '../data/collection';

interface Props {
  placed: boolean;
  onClose: () => void;
  onPlace: () => void;
}

export default function DreamCaveModal({ placed, onClose, onPlace }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // The room opens on pointerup. Its synthetic click can land on the new sheet.
  const pressStartedHere = useRef(false);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let frame = 0,
      last = -100;
    function paint(now: number) {
      if (!still) frame = requestAnimationFrame(paint);
      if (now - last < 50) return;
      last = now;
      const time = (now - start) / 1000;
      const progress = still ? 1 : Math.min(1, time / 0.95);
      drawDream(ctx!, time, revealed ? progress * progress * (3 - 2 * progress) : 0);
    }
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [revealed]);
  function turnPage() {
    scannerSound.play(revealed ? 'click' : 'milestone');
    setRevealed(!revealed);
  }
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="외할머니가 꿔 주신 태몽"
      onPointerDownCapture={() => {
        pressStartedHere.current = true;
      }}
      onPointerCancelCapture={() => {
        pressStartedHere.current = false;
      }}
      onClickCapture={(e) => {
        if (e.detail && !pressStartedHere.current) e.stopPropagation();
        pressStartedHere.current = false;
      }}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <section className="modal-sheet dream-sheet" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div>
            <span>외할머니가 꿔 주신 복쮸의 태몽</span>
            <h3>{dreamCave.name}</h3>
          </div>
          <button autoFocus className="icon-close-btn" type="button" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </header>
        <div className="modal-scroll dream-story">
          <button
            className="dream-picture"
            type="button"
            onClick={turnPage}
            aria-label={revealed ? '태몽 처음부터 보기' : '빛나는 수풀 열기'}
          >
            <canvas
              ref={canvas}
              width={DREAM_WIDTH}
              height={DREAM_HEIGHT}
              role="img"
              aria-label={
                revealed
                  ? '나란한 두 굴에 어미돼지 한 마리씩, 줄무늬 아기돼지 다섯 마리씩 누워 있어요.'
                  : '굴 안에 어미돼지와 줄무늬 아기돼지 다섯 마리가 자고 있고 옆 수풀이 반짝여요.'
              }
            />
          </button>
          <div aria-live="polite">
            {revealed ? (
              <>
                <strong>어머, 옆에도 굴이 하나 더!</strong>
                <p>그 안에도 어미돼지 한 마리와 아기돼지 다섯 마리가 똑같이 누워 있었대요.</p>
                <p className="dream-quote">“복쮸야, 네가 오려고 복이 두 배로 찾아왔나 봐.”</p>
              </>
            ) : (
              <>
                <strong>수풀 사이로 작은 굴이 보였어요.</strong>
                <p>어미돼지 품에 검정과 하양 줄무늬 아기돼지 다섯 마리가 포근히 잠들어 있었대요.</p>
                <p className="dream-quote">“아이, 귀여워라. 다 데려가고 싶은데 다섯은 너무 많네…”</p>
              </>
            )}
          </div>
          <button type="button" className={revealed ? 'secondary-btn' : 'primary-btn'} onClick={turnPage}>
            {revealed ? '처음부터 다시 보기' : '옆 수풀도 살짝 들춰 볼까요?'}
          </button>
          <button
            type="button"
            className={revealed ? 'primary-btn' : 'secondary-btn'}
            onClick={placed ? onClose : onPlace}
          >
            {placed ? '복쮸 방으로' : '복동굴을 방에 놓기'}
          </button>
        </div>
      </section>
    </div>
  );
}

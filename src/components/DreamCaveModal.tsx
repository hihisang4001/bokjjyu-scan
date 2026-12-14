import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { scannerSound } from '../utils/sound';
import { drawDream, DREAM_HEIGHT, DREAM_WIDTH } from '../pixel/dreamCave';
import { dreamCave } from '../data/collection';

interface Props {
  placed: boolean;
  onClose: () => void;
  onPlace?: () => void;
}

export default function DreamCaveModal({ placed, onClose, onPlace }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // The room opens on pointerup. Its synthetic click can land on the new sheet.
  const pressStartedHere = useRef(false);
  const [phase, setPhase] = useState<'entry' | 'pan' | 'family'>('entry');
  const revealed = phase === 'family';
  const moving = phase === 'pan';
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
      const progress = still || !moving ? 1 : Math.min(1, time / 1.9);
      if (moving && progress === 1) {
        setPhase('family');
        return;
      }
      drawDream(ctx!, time, revealed || moving ? progress * progress * (3 - 2 * progress) : 0);
    }
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [revealed, moving]);
  function turnPage() {
    scannerSound.play(revealed ? 'click' : 'milestone');
    setPhase(revealed ? 'entry' : moving ? 'family' : 'pan');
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
            <span>외할머니가 꿔 주신 복쮸의 태몽{!onPlace && ' · 미리보기'}</span>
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
            aria-label={revealed ? '태몽 처음부터 보기' : '동굴 그림 눌러 보기'}
          >
            <canvas
              ref={canvas}
              width={DREAM_WIDTH}
              height={DREAM_HEIGHT}
              role="img"
              aria-label={
                revealed
                  ? '굴 안 볏짚 위에 어미돼지 한 마리와 줄무늬 아기돼지 다섯 마리가 누워 있어요.'
                  : '수풀 사이로 굴 하나가 보이고, 금빛 볏짚이 굴 안쪽으로 이어져요.'
              }
            />
          </button>
          <div aria-live="polite">
            {revealed ? (
              <>
                <strong>하나, 둘, 셋, 넷… 다섯!</strong>
                <p>
                  어미돼지 한 마리 품에 검정과 하양 줄무늬 아기돼지 다섯 마리가 나란히 잠들어 있었대요.
                </p>
                <p className="dream-quote">“아이, 귀여워라. 다 데려가고 싶은데 다섯은 너무 많네…”</p>
              </>
            ) : (
              <>
                <strong>수풀 사이로 작은 굴이 보였어요.</strong>
                <p>외할머니가 꿈속에서 발견한 굴이에요. 금빛 볏짚이 굴 안쪽까지 이어져 있었대요.</p>
                <p className="dream-quote">볏짚을 따라 천천히 시선을 옮겨 보세요.</p>
              </>
            )}
          </div>
          <button type="button" className={revealed ? 'secondary-btn' : 'primary-btn'} onClick={turnPage}>
            {revealed ? '처음부터 다시 보기' : moving ? '바로 보기' : '굴 안쪽 바라보기'}
          </button>
          <button
            type="button"
            className={revealed ? 'primary-btn' : 'secondary-btn'}
            onClick={placed || !onPlace ? onClose : onPlace}
          >
            {!onPlace ? '미리보기 닫기' : placed ? '복쮸 방으로' : '복동굴을 방에 놓기'}
          </button>
        </div>
      </section>
    </div>
  );
}

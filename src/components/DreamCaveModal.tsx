import { DreamGifts } from './DreamGifts';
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

const scenes = [
  {
    title: '수풀 사이로 작은 굴이 보였어요.',
    story: '외할머니가 꿈속에서 발견한 굴이에요. 금빛 볏짚이 굴 안쪽까지 이어져 있었대요.',
    note: '볏짚을 따라 오른쪽을 바라보세요.',
    action: '오른쪽 바라보기',
    alt: '수풀 사이로 굴 하나가 보이고 금빛 볏짚이 안쪽으로 이어져요.',
  },
  {
    title: '오른쪽에 하나, 둘, 셋, 넷… 다섯!',
    story: '어미돼지 한 마리 품에 검정과 하양 줄무늬 아기돼지 다섯 마리가 나란히 잠들어 있었대요.',
    note: '“아이, 귀여워라. 다 데려가고 싶은데 다섯은 너무 많네…”',
    action: '왼쪽 바라보기',
    alt: '굴 오른쪽에 어미돼지 한 마리와 아기돼지 다섯 마리가 자고 있어요.',
  },
  {
    title: '어머, 왼쪽에도 다섯 마리!',
    story:
      '같은 굴 안에서 왼쪽으로 고개를 돌리니, 또 다른 어미돼지 한 마리와 아기돼지 다섯 마리가 누워 있었어요.',
    note: '“이쪽에도 똑같이 다섯 마리가 있네!”',
    action: '두 가족 함께 보기',
    alt: '굴 왼쪽에 또 다른 어미돼지 한 마리와 아기돼지 다섯 마리가 자고 있어요.',
  },
  {
    title: '복쮸에게 찾아온 두 배의 복',
    story: '한 굴 안에 어미돼지 두 마리와 아기돼지 열 마리. 외할머니가 꿔 주신 복쮸의 태몽이에요.',
    note: '“복쮸야, 네가 오려고 복이 두 배로 찾아왔나 봐.”',
    action: '처음부터 다시 보기',
    alt: '한 굴 안에 두 가족이 나란히 누워 있어요. 왼쪽 여섯 마리, 오른쪽 여섯 마리예요.',
  },
] as const;

export default function DreamCaveModal({ placed, onClose, onPlace }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // The room opens on pointerup. Its synthetic click can land on the new sheet.
  const pressStartedHere = useRef(false);
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState(0);
  const moving = step !== target;
  const current = scenes[step];
  const action = moving ? '바로 보기' : current.action;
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
      const duration = step === 0 ? 1900 : target === 3 ? 1000 : 1550;
      const progress = still || !moving ? 1 : Math.min(1, (now - start) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      drawDream(ctx!, now / 1000, step + (target - step) * eased);
      if (moving && progress === 1) setStep(target);
    }
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [step, target, moving]);

  function turnPage() {
    if (moving) {
      setStep(target);
    } else if (step === scenes.length - 1) {
      scannerSound.play('click');
      setStep(0);
      setTarget(0);
    } else {
      scannerSound.play(step === 1 ? 'sparkle' : 'milestone');
      setTarget(step + 1);
    }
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
            aria-label={'그림 눌러 ' + action}
          >
            <canvas
              ref={canvas}
              width={DREAM_WIDTH}
              height={DREAM_HEIGHT}
              role="img"
              aria-label={current.alt}
            />
          </button>
          <div aria-live="polite" aria-atomic="true">
            <strong>{current.title}</strong>
            <p>{current.story}</p>
            <p className="dream-quote">{current.note}</p>
          </div>
          {step === 3 && <DreamGifts />}
          <div className="dream-turns">
            {step === 2 && !moving && (
              <button type="button" className="secondary-btn" onClick={() => setTarget(1)}>
                오른쪽 다시 보기
              </button>
            )}
            <button
              type="button"
              className={step === 3 ? 'secondary-btn' : 'primary-btn'}
              onClick={turnPage}
            >
              {action}
            </button>
          </div>
          <button
            type="button"
            className={step === 3 ? 'primary-btn' : 'secondary-btn'}
            onClick={placed || !onPlace ? onClose : onPlace}
          >
            {!onPlace ? '미리보기 닫기' : placed ? '복쮸 방으로' : '복동굴을 방에 놓기'}
          </button>
        </div>
      </section>
    </div>
  );
}

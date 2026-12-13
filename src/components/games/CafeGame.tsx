import { useRef, useState } from 'react';
import { findItem } from '../../data/collection';
import { drawHiResBaby } from '../../pixel/babyHiRes';
import { brush, IVORY, SUN } from '../../pixel/brush';
import {
  drawSprite,
  PROP_CAKE,
  PROP_HEART,
  PROP_MILK_BOTTLE,
  PROP_STRAWBERRY,
  PROP_TANGERINE,
  PROP_WATER_CUP,
} from '../../pixel/sprites';
import { scannerSound } from '../../utils/sound';
import { orderSeconds, ramp } from './difficulty';
import { useRun, PlayButton, StartCard, useGame, useGameFrame, type GameProps } from './arcade';

const pantry = [
  { label: '딸기', icon: '🍓', sprite: PROP_STRAWBERRY, color: '#f4808c' },
  { label: '귤', icon: '🍊', sprite: PROP_TANGERINE, color: '#ffab45' },
  { label: '우유', icon: '🥛', sprite: PROP_MILK_BOTTLE, color: '#fff9eb' },
  { label: '물', icon: '💧', sprite: PROP_WATER_CUP, color: '#9adbe9' },
  { label: '시트', icon: '🍰', sprite: PROP_CAKE, color: '#ebbb84' },
];
const recipes = [
  { name: '딸기 우유', items: [0, 2] },
  { name: '상큼한 귤 주스', items: [1, 3] },
  { name: '딸기 생크림 케이크', items: [0, 2, 4] },
  { name: '귤 크림 케이크', items: [1, 2, 4] },
  { name: '두 가지 과일 펀치', items: [0, 1, 3] },
];
const phases = ['재료', '썰기', '섞기', '완성'] as const;
type Phase = (typeof phases)[number];

export function CafeGame({ onComplete, bestScore }: GameProps) {
  const [playing, setPlaying] = useState(false);
  const { clock } = useGame(playing, () => {
    gesture.current.pointer = -1;
  });
  const [phase, setPhase] = useState<Phase>('재료');
  const [orders, setOrders] = useState(recipes);
  const [dish, setDish] = useState(0);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(orderSeconds(0));
  const deadline = useRef(0);
  const [errors, setErrors] = useState(0);
  const [amount, setAmount] = useState(0);
  const [hint, setHint] = useState('주문에 적힌 순서대로 골라 주세요.');
  const canvas = useRef<HTMLCanvasElement>(null);
  const gesture = useRef({
    pointer: -1,
    x: 0,
    y: 0,
    angle: 0,
    progress: 0,
    count: 0,
    gauge: 0,
    lastChop: 0,
  });
  const order = orders[dish % orders.length];
  const ingredients = order.items.map((i) => pantry[i]);
  const target = (phase === '썰기' ? 3 : 6) + Math.min(2, dish);
  const g = gesture.current;
  const center = [46, 58, 37, 64, 50][dish % 5];
  const zone = 15 - 8 * ramp(dish, 5);
  function finish() {
    onComplete({
      gameId: 'cafe',
      score,
      scoreUnit: '점',
      heartsEarned: dish >= 3 ? 3 : dish ? 1 : 0,
      nutritionEarned: dish ? 18 : 0,
      bonus: Math.floor(score / 45),
      prizes: dish >= 3 ? ['cart'] : [],
      summaryText: dish + '접시 완성 · ' + score + '점',
      detail: dish
        ? '마지막 요리는 ' + orders[(dish - 1) % orders.length].name + '!'
        : '재료를 고르고 썰기와 젓기 버튼을 눌러 보세요.',
      bokjjyuReaction: dish
        ? '냠냠! 엄마랑 같이 만든 간식은 세상에서 제일 맛있어요.'
        : '우리 다음엔 같이 만들어 봐요!',
    });
  }
  useRun(score, finish);

  useGameFrame(playing, clock, (t) => {
    const left = Math.ceil((deadline.current - clock.now()) / 1000);
    if (left <= 0) {
      finish();
      return;
    }
    if (left !== seconds) setSeconds(left);
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const { rect, box, oval, gleam } = brush(ctx);
    rect(0, 0, 180, 108, '#d9efdc');
    for (let x = 0; x < 180; x += 12) rect(x, 0, 1, 70, '#a1cfbc');
    for (let y = 0; y < 70; y += 12) rect(0, y, 180, 1, '#a1cfbc');
    for (let x = 0; x < 180; x += 15) {
      const color = x % 30 === 0 ? '#f58779' : IVORY;
      rect(x, 0, 15, 9, color);
      oval(x + 7, 9, 7, 4, color);
    }
    box(9, 37, 54, 6, '#ca8359');
    pantry.forEach((item, i) => drawSprite(ctx, item.sprite, 11 + i * 10, 28));
    drawHiResBaby(
      ctx,
      121,
      66,
      2,
      'idle',
      phase === '완성' ? 'happy' : 'workUp',
      'happy',
      t % 3 > 2.8,
      false,
      findItem('chef')?.outfit
    );
    rect(0, 61, 180, 47, '#d39064');
    rect(0, 62, 180, 3, '#ffdc97');
    for (let k = 0; k < 6; k++) rect(0, 68 + k * 8, 180, 1, '#bd7458');
    box(42, 68, 96, 34, '#ffe7b6');
    if (phase === '재료') {
      ingredients.slice(0, amount).forEach((ing, i) => {
        ctx.save();
        ctx.translate(57 + i * 22, 75);
        ctx.scale(2, 2);
        drawSprite(ctx, ing.sprite, 0, 0);
        ctx.restore();
      });
    } else if (phase === '썰기') {
      for (let i = 0; i < target; i++) {
        const x = 56 + i * 15;
        if (i < amount) {
          oval(x, 84, 3, 6, ingredients[0].color);
          oval(x + 7, 86, 3, 6, ingredients[0].color);
        } else oval(x + 3, 85, 6, 7, ingredients[0].color);
      }
      const x = 61 + amount * 15;
      const y = clock.now() - g.lastChop < 180 ? 79 : 59;
      box(x - 1, y - 14, 5, 14, '#7da39e');
      box(x - 2, y - 1, 6, 15, '#eef4ff');
    } else {
      oval(90, 80, 34, 19, '#704834');
      oval(90, 79, 32, 18, IVORY);
      oval(90, 78, 27, 14, ingredients[0].color);
      if (phase === '섞기') {
        for (let j = 0; j < 7; j++) {
          const angle = t * 2 + (j * 6.28) / 7 + amount;
          oval(90 + 18 * Math.sin(angle), 77 + 9 * Math.cos(angle), 3, 2, IVORY);
        }
        const spoon = 90 + Math.sin(amount + t * 2) * 18;
        box(spoon, 46, 5, 31, '#ab7557');
        oval(spoon + 2, 77, 5, 5, '#c58a5c');
      } else {
        for (let j = 0; j < 4; j++) drawSprite(ctx, ingredients[0].sprite, 67 + j * 13, 74);
        drawSprite(ctx, PROP_HEART, 114, 23 + Math.round(Math.sin(t * 4)));
        g.gauge = 50 + 48 * Math.sin(t * (2.4 + 2.6 * ramp(dish, 6)));
        box(9, 45, 108, 13, '#fff4de');
        rect(13 + center - zone, 47, zone * 2, 9, '#50b786');
        gleam(13 + center, 51, SUN);
        box(11 + g.gauge, 43, 5, 17, '#f35c52');
      }
    }
  });

  function advance() {
    if (clock.paused) return;
    // One circular swipe can cross several quarter-turns before React paints.
    const next = ++g.count;
    const goal = phase === '재료' ? ingredients.length : target;
    scannerSound.play(phase === '썰기' ? 'hammer' : 'bubble');
    if (next < goal) {
      setAmount(next);
      return;
    }
    setAmount(0);
    g.count = 0;
    g.progress = 0;
    g.pointer = -1;
    if (phase === '재료') {
      setPhase('썰기');
      setHint('도마 위를 위에서 아래로 쓱 그어요.');
    } else if (phase === '썰기') {
      setPhase('섞기');
      setHint('그릇을 손가락으로 빙글빙글 저어요.');
    } else {
      setPhase('완성');
      setHint('빨간 바늘이 초록 칸에 오면 완성!');
    }
  }
  function serve() {
    if (clock.paused || clock.now() >= deadline.current) return;
    const delta = Math.abs(g.gauge - center);
    const earned = Math.max(40, 100 - errors * 10) + (delta <= zone ? 60 : delta <= zone * 2 ? 30 : 0);
    const total = score + earned;
    deadline.current = clock.now() + orderSeconds(dish + 1) * 1000;
    setSeconds(orderSeconds(dish + 1));
    g.gauge = 0;
    scannerSound.play('milestone');
    setHint(
      dish === 2
        ? '디저트 카트 획득! 다음 주문도 부탁해요.'
        : '방금 요리 +' + earned + '점! 다음 재료를 골라 주세요.'
    );
    setScore(total);
    setDish(dish + 1);
    setPhase('재료');
    setErrors(0);
  }
  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    return { x, y, angle: Math.atan2((y - 0.72) * 0.6, x - 0.5) };
  }
  if (!playing)
    return (
      <StartCard
        icon="🍳"
        title="복쮸의 작은 식당"
        onStart={() => {
          const start = Math.floor(Math.random() * recipes.length);
          setOrders([...recipes.slice(start), ...recipes.slice(0, start)]);
          deadline.current = clock.now() + orderSeconds(0) * 1000;
          setPlaying(true);
        }}
      >
        <p>
          제한 시간 안에 재료를 고르고 썰고 섞은 뒤 초록 칸에서 마무리해요. 세 접시를 내면 카트를 받아요!
        </p>
        <p>주문마다 시간이 짧아져요. 쓸어 썰고 원을 그려 젓거나 아래 버튼을 누르세요.</p>
        {bestScore !== undefined && <small>최고 {bestScore}점</small>}
      </StartCard>
    );
  return (
    <div className="minigame-stage cafe-stage">
      <div className="minigame-hud">
        <span>
          {dish + 1}번 · {order.name}
        </span>
        <span>{score}점</span>
        <span className={seconds <= 5 ? 'low-time' : ''}>{seconds}초</span>
      </div>
      <div className="arc-steps">
        {phases.map((p) => (
          <span key={p} className={p === phase ? 'current' : ''}>
            {p}
          </span>
        ))}
      </div>
      <canvas
        ref={canvas}
        width={180}
        height={108}
        className="play-canvas"
        aria-label="요리 도마와 그릇"
        onPointerDown={(e) => {
          if (clock.paused || !e.isPrimary || (phase !== '썰기' && phase !== '섞기')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          Object.assign(g, point(e), { pointer: e.pointerId });
        }}
        onPointerMove={(e) => {
          if (clock.paused || e.pointerId !== g.pointer) return;
          const p = point(e);
          if (phase === '썰기' && p.y - g.y > 0.21) {
            g.pointer = -1;
            g.lastChop = clock.now();
            advance();
          }
          if (phase === '섞기') {
            const delta = Math.abs(p.angle - g.angle);
            g.angle = p.angle;
            g.progress += Math.min(delta, Math.PI * 2 - delta);
            if (g.progress >= Math.PI / 2) {
              g.progress -= Math.PI / 2;
              advance();
            }
          }
        }}
        onLostPointerCapture={(e) => {
          if (e.pointerId === g.pointer) g.pointer = -1;
        }}
      />
      <div className="arc-mission" aria-live="polite">
        {hint}
      </div>
      {phase === '재료' ? (
        <>
          <div className="dish-order">
            {ingredients.map((ing, i) => (
              <strong key={ing.label} className={i === amount ? 'order-next' : ''}>
                {i < amount ? '✓' : ing.icon} {ing.label}
              </strong>
            ))}
          </div>
          <div className="arc-choices pantry">
            {pantry.map((ing) => (
              <button
                key={ing.label}
                type="button"
                onClick={() => {
                  if (clock.paused) return;
                  if (ingredients[amount] === ing) {
                    setHint('잘 골랐어요! 다음 재료는요?');
                    advance();
                  } else {
                    setErrors((n) => n + 1);
                    setHint('한 번 더 확인해요. ' + ingredients[amount].label + ' 차례예요.');
                  }
                }}
              >
                <span>{ing.icon}</span>
                {ing.label}
              </button>
            ))}
          </div>
        </>
      ) : phase === '완성' ? (
        <PlayButton key="serve" className="primary-btn" onPress={serve}>
          지금 완성하기
        </PlayButton>
      ) : (
        <PlayButton
          key={phase}
          className="arc-btn"
          onPress={() => {
            g.lastChop = clock.now();
            advance();
          }}
        >
          {phase === '썰기' ? '한 번 썰기' : '한 번 젓기'} · {amount}/{target}
        </PlayButton>
      )}
    </div>
  );
}

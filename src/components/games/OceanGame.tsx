import { useRef, useState } from 'react';
import { FISH } from '../../data/collection';
import { brush } from '../../pixel/brush';
import { drawFish, drawReef } from '../../pixel/oceanArt';
import { drawHiResBaby } from '../../pixel/babyHiRes';
import { scannerSound } from '../../utils/sound';
import { StartCard, useGame, useGameFrame, useRun, type GameProps } from './arcade';
import { oceanPace } from './difficulty';
import { clamp } from './fruitBoard';

const zones = ['햇살 산호초', '보랏빛 동굴', '은하수 심해'];
const water = ['#369fb6', '#406da3', '#273b73'];
const sand = ['#9bdfc5', '#86bcc8', '#7273ac'];

interface Passage {
  x: number;
  y: number;
  gap: number;
  kind: number;
  seen: boolean;
  sway: number;
}

export function OceanGame({
  onComplete,
  bestScore,
  bestDistance = 0,
}: GameProps & { bestDistance?: number }) {
  const [playing, setPlaying] = useState(false);
  const { clock, outfit, collection } = useGame(playing, () => {
    state.current.held = false;
  });
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    y: 95,
    vy: 0,
    held: false,
    air: 4,
    distance: 0,
    next: 0,
    hits: 0,
    invincible: 0,
    passages: [] as Passage[],
    fish: new Set<string>(),
    done: false,
    last: 95,
    messageUntil: 0,
    message: '',
    index: 0,
  });
  const [hud, setHud] = useState({ air: 4, distance: 0, hits: 0, message: '' });
  const pace = oceanPace(hud.distance);
  const score = hud.distance + hud.hits * 12;
  function finish() {
    const s = state.current;
    if (s.done) return;
    s.done = true;
    const distance = Math.floor(s.distance);
    onComplete({
      gameId: 'ocean',
      score: distance + s.hits * 12,
      oceanDistance: distance,
      scoreUnit: '점',
      bonus: s.fish.size + Math.floor(distance / 80) * 2,
      fish: [...s.fish],
      prizes: distance >= 80 ? ['tank'] : [],
      heartsEarned: 2 + Number(distance >= 240),
      nutritionEarned: 12,
      summaryText: '바닷속 ' + distance + 'm 탐험 · ' + (distance + s.hits * 12) + '점',
      detail:
        (distance > bestDistance ? '최장 거리 갱신!' : '최장 ' + bestDistance + 'm') +
        ' · 물고기 ' +
        s.hits +
        '번 발견',
      bokjjyuReaction: '보글보글, 파도 밑에는 정말 많은 친구가 살아요!',
    });
  }
  useRun(score, finish);
  useGameFrame(playing, clock, (t, dt) => {
    const ctx = ref.current?.getContext('2d');
    const s = state.current;
    if (!ctx || s.done) return;
    const { zone, speed, gap, spacing, sway, shift } = oceanPace(s.distance);
    const dx = speed * dt;
    const previous = Math.floor(s.distance);
    s.distance += dx * 0.14;
    s.vy += (s.held ? -225 : 177) * dt;
    s.vy = clamp(s.vy, -74, 68);
    s.y = clamp(s.y + s.vy * dt, 16, 174);
    if (s.y <= 16 || s.y >= 174) s.vy = 0;
    if (s.distance >= s.next) {
      const center = clamp(s.last + (Math.random() * 2 - 1) * shift, 64, 126);
      s.last = center;
      s.passages.push({
        x: 199,
        y: center,
        gap,
        sway,
        kind: zone * 2 + (s.index++ % 2),
        seen: false,
      });
      s.next = s.distance + spacing;
    }
    const { rect, oval, gleam } = brush(ctx);
    rect(0, 0, 180, 190, water[zone]);
    for (let i = 0; i < 11; i++) {
      rect(0, i * 9, 180, 9, 'rgba(180,252,240,' + (11 - i) * 0.026 + ')');
      const x = 180 - ((i * 41 + t * 7) % 191);
      oval(x, 187, 18, 6 + (i % 4), sand[zone]);
      const y = 184 - ((t * 18 + i * 33) % 185);
      oval(x, y, 2, 2, '#cef3ff84');
      oval(x, y, 1, 1, water[zone]);
      if (i % 3 === 0) gleam(x + 6, y + 10, '#ebf7ffad');
    }
    let message = '';
    for (const p of s.passages) {
      p.x -= dx;
      const center = p.y + p.sway * Math.sin(t * 2);
      const diff = Math.abs(center - s.y);
      drawReef(ctx, p.x, center - p.gap / 2, center + p.gap / 2, zone);
      if (!p.seen) {
        drawFish(ctx, p.x, center, p.kind, t);
        if (Math.abs(p.x - 40) < 15 && diff < Math.min(21, p.gap / 2 - 9)) {
          p.seen = true;
          s.hits++;
          s.fish.add(FISH[p.kind]);
          message = FISH[p.kind] + ' 발견!';
          scannerSound.play('bubble');
        }
      }
      if (t > s.invincible && Math.abs(p.x - 40) < 17 && diff > p.gap / 2 - 9) {
        s.air--;
        s.invincible = t + Math.min(1.35, (0.85 * spacing) / (speed * 0.14));
        message = '산호에 톡! 공기 방울 -1';
        scannerSound.play('alert');
      }
    }
    s.passages = s.passages.filter((p) => p.x > -20);
    if (t < s.invincible) oval(40, s.y, 18, 18, '#ffffff66');
    ctx.save();
    ctx.translate(40, Math.round(s.y));
    ctx.scale(0.76, 0.76);
    drawHiResBaby(ctx, -16, 18, 4, 'idle', 'swim', s.held ? 'happy' : 'normal', false, false, outfit);
    ctx.restore();
    if (previous !== Math.floor(s.distance) || message) {
      if (message) {
        s.message = message;
        s.messageUntil = t + 0.8;
      }
      setHud({
        air: s.air,
        distance: Math.floor(s.distance),
        hits: s.hits,
        message: t < s.messageUntil ? s.message : '',
      });
    }
    if (s.air <= 0) finish();
  });
  if (!playing)
    return (
      <StartCard icon="🐠" title="바닷속 탐험" onStart={() => setPlaying(true)}>
        <p>누르면 올라가고 떼면 내려가요. 갈수록 물살이 빨라지고 산호 사이가 좁아져요.</p>
        <p>80m에 수족관을 받고 공기가 다할 때까지 헤엄쳐요. 물고기 한 마리당 12점!</p>
        <small>
          도감 {collection.fish.length}/6 · 최장 {bestDistance}m · 최고 {bestScore ?? 0}점
        </small>
      </StartCard>
    );
  return (
    <div className="minigame-stage ocean-stage">
      <div className="minigame-hud">
        <span>{hud.distance}m</span>
        <span>공기 {'●'.repeat(hud.air)}</span>
        <span>{score}점</span>
      </div>
      <div className="arc-mission">
        {pace.level + 1}구역 · {hud.message || zones[pace.zone]} · {(pace.speed / 44).toFixed(1)}배
      </div>
      <div
        className="ocean-surface"
        onPointerDown={(e) => {
          if (clock.paused) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          state.current.held = true;
          state.current.vy = Math.min(state.current.vy, -30);
        }}
        onPointerUp={() => {
          state.current.held = false;
        }}
        onPointerCancel={() => {
          state.current.held = false;
        }}
        onLostPointerCapture={() => {
          state.current.held = false;
        }}
      >
        <canvas
          ref={ref}
          width={180}
          height={190}
          className="play-canvas"
          aria-label="산호 사이를 헤엄치는 복쮸"
        />
        <button
          type="button"
          className="arc-btn"
          onKeyDown={(e) => {
            if (e.key === ' ') state.current.held = true;
          }}
          onKeyUp={() => {
            state.current.held = false;
          }}
        >
          {hud.distance >= 80
            ? '🐠 ' +
              hud.hits +
              '마리 · ' +
              (hud.distance > bestDistance ? '최장 거리 갱신 중!' : '최장 ' + bestDistance + 'm')
            : '꾹 누르면 위로 · 떼면 아래로'}
        </button>
      </div>
    </div>
  );
}

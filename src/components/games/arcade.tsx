import React, { createContext, useContext, useLayoutEffect, useRef } from 'react';
import type { Collection } from '../../data/collection';
import type { Outfit } from '../../data/playroom';
import type { MiniGameResult } from './types';

// All game timers and animation frames use the same clock. Time spent in another
// app or on the pause sheet does not count, even on browsers that throttle RAF.
export class GameClock {
  private stoppedAt: number | null = null;
  private offset = 0;
  get paused() {
    return this.stoppedAt !== null;
  }
  now() {
    return (this.stoppedAt ?? performance.now()) - this.offset;
  }
  stop() {
    this.stoppedAt ??= performance.now();
  }
  resume() {
    if (this.stoppedAt !== null) this.offset += performance.now() - this.stoppedAt;
    this.stoppedAt = null;
  }
}

export interface Run {
  score: number;
  finish: () => void;
}

interface Arcade {
  run: React.RefObject<Run | null>;
  setLiveScore: (score: number) => void;
  clock: GameClock;
  paused: boolean;
  setPlaying: (playing: boolean) => void;
  collection: Collection;
  outfit: Outfit;
  week: number;
}

export const ArcadeContext = createContext<Arcade | null>(null);

// Keep only the latest round's callback. The pause sheet banks the same
// score and prizes as a natural end, without saving on every render.
export function useRun(score: number, finish: () => void) {
  const { run, setLiveScore } = useContext(ArcadeContext)!;
  useLayoutEffect(() => {
    run.current = { score, finish };
    return () => {
      run.current = null;
    };
  });
  useLayoutEffect(() => setLiveScore(score), [score, setLiveScore]);
}

export function useGame(playing: boolean, cancelInput?: () => void) {
  const arcade = useContext(ArcadeContext)!;
  const { setPlaying, paused } = arcade;
  // Switching apps can swallow pointerup and keyup. Never resume a gesture
  // that started before a phone call, a lock screen or a manual pause.
  const cancel = useRef(cancelInput);
  useLayoutEffect(() => {
    cancel.current = cancelInput;
  });
  useLayoutEffect(() => {
    if (paused) cancel.current?.();
  }, [paused]);
  useLayoutEffect(() => {
    setPlaying(playing);
    return () => setPlaying(false);
  }, [playing, setPlaying]);
  return arcade;
}

export function useGameFrame(
  playing: boolean,
  clock: GameClock,
  tick: (elapsed: number, dt: number) => void
) {
  const callback = useRef(tick);
  useLayoutEffect(() => {
    callback.current = tick;
  });
  useLayoutEffect(() => {
    if (!playing) return;
    let id: number;
    const start = clock.now();
    let last = start;
    const render = () => {
      id = requestAnimationFrame(render);
      if (clock.paused) return;
      const now = clock.now();
      callback.current((now - start) / 1000, Math.min(0.05, (now - last) / 1000));
      last = now;
    };
    render();
    return () => cancelAnimationFrame(id);
  }, [playing, clock]);
}

export interface GameProps {
  bestScore?: number;
  onComplete: (result: MiniGameResult) => void;
}

// On a phone, the first tap after a drag can have pointerup but no click.
// Count a press only if it started and ended on the same control. Keyboard
// and accessibility activation still use the browser's zero-detail click.
export function PlayButton({
  onPress,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  onPress: () => void;
}) {
  const pointer = useRef<number | null>(null);
  return (
    <button
      {...props}
      type="button"
      onPointerDown={(event) => {
        if (event.isPrimary && !event.button && !event.currentTarget.disabled)
          pointer.current = event.pointerId;
      }}
      onPointerCancel={() => {
        pointer.current = null;
      }}
      onPointerUp={(event) => {
        if (pointer.current !== event.pointerId) return;
        pointer.current = null;
        const { left, top, bottom, right } = event.currentTarget.getBoundingClientRect();
        if (
          !event.currentTarget.disabled &&
          event.clientX >= left &&
          event.clientX <= right &&
          event.clientY >= top &&
          event.clientY <= bottom
        )
          onPress();
      }}
      onClick={(event) => {
        if (event.detail === 0) onPress();
      }}
    />
  );
}

export function StartCard({
  icon,
  title,
  children,
  onStart,
  label = '시작하기',
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
  onStart: () => void;
  label?: string;
}) {
  return (
    <div className="arc-intro">
      <span className="intro-icon" aria-hidden="true">
        {icon}
      </span>
      <h4>{title}</h4>
      {children}
      <button type="button" className="primary-btn" onClick={onStart}>
        {label}
      </button>
    </div>
  );
}

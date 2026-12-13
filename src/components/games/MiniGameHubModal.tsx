import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Pause, X, Shirt, Coins } from 'lucide-react';
import type { StageId } from '../../types';
import { scannerSound } from '../../utils/sound';
import type { Collection, Reward } from '../../data/collection';
import type { Outfit } from '../../data/playroom';
import { CollectibleIcon } from '../CollectibleIcon';
import { SnackCatchGame } from './SnackCatchGame';
import { BubblePopGame } from './BubblePopGame';
import { MemoryMatchGame } from './MemoryMatchGame';
import { HouseTowerGame } from './HouseTowerGame';
import { HeartbeatRhythmGame } from './HeartbeatRhythmGame';
import { PenguinJumpGame } from './PenguinJumpGame';
import { FruitMergeGame } from './FruitMergeGame';
import { OceanGame } from './OceanGame';
import { CafeGame } from './CafeGame';
import { ClawGame } from './ClawGame';
import { ArcadeContext, GameClock, type Run } from './arcade';
import { GameTileArt } from './GameTileArt';
import type { MiniGameBestScores, MiniGameId, MiniGameResult } from './types';
import { memoryRecordKey } from './types';

interface HubProps {
  stage: StageId;
  week: number;
  outfit: Outfit;
  collection: Collection;
  bestScores: MiniGameBestScores;
  onCompleteGame: (result: MiniGameResult) => Reward;
  onClose: () => void;
  onShop: () => void;
}
const games: Record<MiniGameId, [title: string, control: string, unit: string]> = {
  fruit: ['과일 합치기', '밀고 놓기', '점'],
  claw: ['인형뽑기', '집게 조절', '점'],
  ocean: ['바닷속 탐험', '꾹 누르기', '점'],
  cafe: ['작은 식당', '썰고 섞기', '점'],
  runner: ['빙판 대모험', '두 번 점프', 'm'],
  catch: ['영양 간식 받기', '좌우로 밀기', '점'],
  bubbles: ['오르골 방울 잇기', '이어 그리기', '점'],
  memory: ['추억 짝맞추기', '카드 선택', '점'],
  tower: ['집 높이 쌓기', '타이밍 탭', '층'],
  rhythm: ['두근두근 리듬', '박자 맞추기', '점'],
};
type End = { result: MiniGameResult; reward: Reward };

export function MiniGameHubModal({
  stage,
  week,
  outfit,
  collection,
  bestScores: best,
  onCompleteGame,
  onClose,
  onShop,
}: HubProps) {
  const [active, setActive] = useState<MiniGameId | null>(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [end, setEnd] = useState<End | null>(null);
  const [clock] = useState(() => new GameClock());
  const run = useRef<Run | null>(null);
  const [liveScore, setLiveScore] = useState(0);
  const high = (id: MiniGameId) => best[id === 'memory' ? 'memory-points' : id] ?? 0;
  const completed = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const savedScroll = useRef(0);
  const finishRef = useRef(onCompleteGame);
  useLayoutEffect(() => {
    finishRef.current = onCompleteGame;
  });

  const started = useRef(0);
  useLayoutEffect(() => {
    if (playing) started.current = clock.now();
  }, [playing, clock]);
  const complete = useCallback(
    (result: MiniGameResult) => {
      if (completed.current) return;
      completed.current = true;
      const reward = finishRef.current({
        ...result,
        playSeconds: (clock.now() - started.current) / 1000,
      });
      setEnd({ result, reward });
      setPlaying(false);
    },
    [clock]
  );
  const pause = useCallback(() => {
    if (!playing || completed.current) return;
    clock.stop();
    setPaused(true);
  }, [clock, playing]);

  useEffect(() => {
    const check = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pagehide', pause);
    window.addEventListener('blur', pause);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('blur', pause);
    };
  }, [pause]);
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = active ? 0 : savedScroll.current;
  }, [active, end, playing]);

  const open = (id: MiniGameId | null) => {
    if (!active) savedScroll.current = scroller.current?.scrollTop ?? 0;
    completed.current = false;
    setLiveScore(0);
    setPaused(false);
    setEnd(null);
    clock.resume();
    setPlaying(false);
    setActive(id);
    scannerSound.play('click');
  };
  function renderGame(id: MiniGameId) {
    const props = { onComplete: complete, bestScore: best[id] };
    switch (id) {
      case 'runner':
        return <PenguinJumpGame stage={stage} bestDistance={best.runner} onComplete={complete} />;
      case 'catch':
        return <SnackCatchGame stage={stage} {...props} />;
      case 'bubbles':
        return <BubblePopGame {...props} />;
      case 'memory':
        return <MemoryMatchGame bestScores={best} onComplete={complete} />;
      case 'tower':
        return <HouseTowerGame bestFloors={best.tower} onComplete={complete} />;
      case 'rhythm':
        return <HeartbeatRhythmGame stage={stage} {...props} />;
      case 'fruit':
        return <FruitMergeGame {...props} />;
      case 'ocean':
        return <OceanGame {...props} bestDistance={best['ocean-distance']} />;
      case 'claw':
        return <ClawGame {...props} />;
      case 'cafe':
        return <CafeGame {...props} />;
    }
  }
  const leave = () => (playing ? pause() : onClose());
  return (
    <div
      className="modal-backdrop arcade-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="복쮸 오락실"
      onClick={() => {
        if (!active) onClose();
        else pause();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') leave();
      }}
    >
      <section
        className={'modal-sheet arcade' + (active ? ' game-open' : '')}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          {active && (
            <button
              type="button"
              className="icon-close-btn"
              aria-label="게임 목록으로"
              onClick={() => (playing ? pause() : open(null))}
            >
              <ArrowLeft size={19} />
            </button>
          )}
          <div className="arc-title">
            <h3>{active ? games[active][0] : '복쮸 오락실'}</h3>
            {playing && active && (
              <small className={liveScore > high(active) ? 'breaking-best' : ''}>
                {liveScore > high(active) ? '★ 신기록 ' : high(active) ? '최고 ' : '첫 기록 도전'}
                {Math.max(liveScore, high(active)) > 0 &&
                  Math.max(liveScore, high(active)) + games[active][2]}
              </small>
            )}
          </div>
          {!playing && (
            <span className="arc-cash">
              <Coins size={15} /> {collection.coins}
            </span>
          )}
          <button
            type="button"
            className="icon-close-btn"
            onClick={leave}
            aria-label={playing ? '일시정지' : '닫기'}
          >
            {playing ? <Pause size={18} /> : <X size={18} />}
          </button>
        </header>
        <div className="modal-scroll arcade-scroll" ref={scroller}>
          {!active ? (
            <>
              <div className="arc-lobby-top">
                <span>일시정지에서 기록을 저장할 수 있어요.</span>
                <button type="button" onClick={onShop}>
                  <Shirt size={15} /> 꾸미기
                </button>
              </div>
              <div className="game-shelf">
                {(Object.keys(games) as MiniGameId[]).map((id) => {
                  const [title, control, unit] = games[id];
                  const pairs =
                    id === 'memory'
                      ? [8, 6, 4].find((n) => best[memoryRecordKey(n)] !== undefined)
                      : undefined;
                  const score = high(id);
                  return (
                    <button
                      type="button"
                      key={id}
                      className="game-tile"
                      data-game={id}
                      onClick={() => open(id)}
                    >
                      <GameTileArt id={id} />
                      <strong>{title}</strong>
                      <small>
                        {score
                          ? '최고 ' + score + unit
                          : pairs
                            ? pairs + '쌍 최소 ' + best[memoryRecordKey(pairs)] + '번'
                            : control}
                      </small>
                    </button>
                  );
                })}
              </div>
            </>
          ) : end ? (
            <div className="arc-result">
              <strong className="arc-ribbon">{end.reward.record ? '★ 새 기록!' : '한 판 완료'}</strong>
              <h4>{end.result.summaryText}</h4>
              <small>
                최고 기록 {high(active)}
                {games[active][2]}
              </small>
              {end.result.detail && <p>{end.result.detail}</p>}
              <div className="arc-prizes">
                <span>코인 +{end.reward.coins}</span>
                <span>❤️ +{end.result.heartsEarned}</span>
                <span>🍼 +{end.result.nutritionEarned}%</span>
              </div>
              {end.reward.recordCoins > 0 && (
                <small>신기록 보너스 {end.reward.recordCoins}코인 포함</small>
              )}
              {end.reward.duplicateCoins > 0 && (
                <small>중복 인형 보너스 {end.reward.duplicateCoins}코인 포함</small>
              )}
              {end.reward.unlocked.map((item) => (
                <div key={item.id} className="arc-unlock">
                  <CollectibleIcon item={item} />
                  <span>새 선물 · {item.name}</span>
                </div>
              ))}
              {end.reward.discoveries.length > 0 && (
                <p>새 물고기 · {end.reward.discoveries.join(', ')}</p>
              )}
              <p>“{end.result.bokjjyuReaction}”</p>
              <div className="arc-choices">
                <button type="button" onClick={() => open(active)}>
                  한 번 더
                </button>
                <button type="button" onClick={onShop}>
                  방 꾸미기
                </button>
              </div>
              <button type="button" className="primary-btn" onClick={onClose}>
                복쮸 보러 가기
              </button>
            </div>
          ) : (
            <ArcadeContext.Provider
              value={{ clock, paused, setPlaying, collection, outfit, week, run, setLiveScore }}
            >
              <div className={'arc-board game-' + active + (playing ? ' is-playing' : '')} inert={paused}>
                {renderGame(active)}
              </div>
            </ArcadeContext.Provider>
          )}
        </div>
        {paused && (
          <div className="pause-screen">
            <div className="arc-intro" role="alertdialog" aria-label="게임 일시정지">
              <Pause size={32} />
              <h4>잠깐 쉬는 중</h4>
              <p>
                {active && liveScore > 0
                  ? '현재 ' + liveScore + games[active][2] + ' · 바로 나가면 기록이 사라져요.'
                  : '잠시 쉬었다가 이어서 놀아요.'}
              </p>
              <button
                type="button"
                autoFocus
                className="primary-btn"
                onClick={() => {
                  clock.resume();
                  setPaused(false);
                }}
              >
                계속하기
              </button>
              {liveScore > 0 && (
                <button
                  type="button"
                  className="arc-btn bank-score"
                  onClick={() => {
                    const current = run.current;
                    if (!current || current.score <= 0 || completed.current) return;
                    clock.resume();
                    setPaused(false);
                    current.finish();
                  }}
                >
                  기록 저장하고 마치기
                </button>
              )}
              <div className="arc-choices">
                <button type="button" onClick={() => open(null)}>
                  게임 목록
                </button>
                <button type="button" onClick={onClose}>
                  방으로
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

import React, { useState } from 'react';
import { ArrowLeft, Gamepad2, X } from 'lucide-react';
import type { StageId } from '../../types';
import { scannerSound } from '../../utils/sound';
import { SnackCatchGame } from './SnackCatchGame';
import { BubblePopGame } from './BubblePopGame';
import { MemoryMatchGame } from './MemoryMatchGame';
import { HouseTowerGame } from './HouseTowerGame';
import { HeartbeatRhythmGame } from './HeartbeatRhythmGame';
import { PenguinJumpGame } from './PenguinJumpGame';
import type { MiniGameBestScores, MiniGameId, MiniGameResult } from './types';

interface MiniGameHubModalProps {
  open: boolean;
  stage: StageId;
  bestScores: MiniGameBestScores;
  onCompleteGame: (result: MiniGameResult) => void;
  onClose: () => void;
}

const GAME_CATALOG: {
  id: MiniGameId;
  emoji: string;
  title: string;
  desc: string;
  tag: string;
  bestPrefix: string;
  bestUnit: string;
}[] = [
  {
    id: 'runner',
    emoji: '🐧',
    title: '복쮸의 빙판 대모험',
    desc: '2단 점프로 장애물 피하며 앞으로 쭉쭉 달리기!',
    tag: '🏃 NEW 러너',
    bestPrefix: '최고',
    bestUnit: 'm',
  },
  {
    id: 'catch',
    emoji: '🍓',
    title: '영양 간식 받기',
    desc: '복쮸를 좌우로 움직여 간식·물·엽산 받아먹기!',
    tag: '🍼 영양 대폭 충전',
    bestPrefix: '최고',
    bestUnit: '점',
  },
  {
    id: 'bubbles',
    emoji: '🫧',
    title: '비눗방울 톡톡',
    desc: '둥실둥실 방울을 톡톡 터뜨려 오르골 연주하기',
    tag: '🎵 힐링 팝',
    bestPrefix: '최고',
    bestUnit: '점',
  },
  {
    id: 'memory',
    emoji: '🃏',
    title: '복쮸네 짝맞추기',
    desc: '우리 추억 사진 & 도트 아이템 6쌍 카드 찾기',
    tag: '🧠 두뇌 태교',
    bestPrefix: '최소',
    bestUnit: '번',
  },
  {
    id: 'tower',
    emoji: '🧱',
    title: '복쮸 집 높이 쌓기',
    desc: '크레인 벽돌을 타이밍 맞춰 차곡차곡 쌓기!',
    tag: '🏗️ 타워 건축',
    bestPrefix: '최고',
    bestUnit: '층',
  },
  {
    id: 'rhythm',
    emoji: '💓',
    title: '두근두근 리듬 태교',
    desc: '3레인 고속 오르골 박자 + 동시타 도전 모드!',
    tag: '🔥 3레인 리듬',
    bestPrefix: '최고',
    bestUnit: '점',
  },
];

export const MiniGameHubModal: React.FC<MiniGameHubModalProps> = ({
  open,
  stage,
  bestScores,
  onCompleteGame,
  onClose,
}) => {
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(null);

  if (!open) return null;

  const currentMeta = GAME_CATALOG.find((g) => g.id === activeGame) ?? null;

  const handleClose = () => {
    setActiveGame(null);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="복쮸 미니 오락실"
    >
      <div
        className="modal-sheet minigame-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="minigame-header-left">
            {activeGame && (
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => {
                  scannerSound.play('click');
                  setActiveGame(null);
                }}
                aria-label="게임 목록으로"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div>
              <h3>
                {currentMeta
                  ? `${currentMeta.emoji} ${currentMeta.title}`
                  : '🎮 복쮸 미니 오락실'}
              </h3>
              <p className="modal-sub">
                {currentMeta
                  ? currentMeta.desc
                  : '한 손으로 편하게 즐겨요! 끝날 때마다 ❤️ 하트 & 🍼 영양이 차올라요'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-close-btn"
            onClick={handleClose}
            aria-label="닫기"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll minigame-body">
          {activeGame === null ? (
            <div className="minigame-list">
              {GAME_CATALOG.map((game) => {
                const best = bestScores[game.id];
                return (
                  <button
                    key={game.id}
                    type="button"
                    className="minigame-card-btn"
                    onClick={() => {
                      scannerSound.play('click');
                      setActiveGame(game.id);
                    }}
                  >
                    <span className="minigame-card-emoji" aria-hidden="true">
                      {game.emoji}
                    </span>
                    <div className="minigame-card-info">
                      <div className="minigame-card-top">
                        <strong>{game.title}</strong>
                        <span className="minigame-card-tag">{game.tag}</span>
                      </div>
                      <p>{game.desc}</p>
                      <span className="minigame-card-best">
                        {best !== undefined
                          ? `🏆 내 기록: ${game.bestPrefix} ${best}${game.bestUnit}`
                          : '✨ 아직 첫 도전 전!'}
                      </span>
                    </div>
                  </button>
                );
              })}

              <div className="minigame-hub-tip">
                <Gamepad2 size={14} />
                <span>모든 미니게임은 게임오버 스트레스 없이 편안하게 즐길 수 있어요!</span>
              </div>
            </div>
          ) : activeGame === 'runner' ? (
            <PenguinJumpGame
              stage={stage}
              bestDistance={bestScores.runner}
              onComplete={onCompleteGame}
            />
          ) : activeGame === 'catch' ? (
            <SnackCatchGame
              stage={stage}
              bestScore={bestScores.catch}
              onComplete={onCompleteGame}
            />
          ) : activeGame === 'bubbles' ? (
            <BubblePopGame
              bestScore={bestScores.bubbles}
              onComplete={onCompleteGame}
            />
          ) : activeGame === 'memory' ? (
            <MemoryMatchGame
              bestMoves={bestScores.memory}
              onComplete={onCompleteGame}
            />
          ) : activeGame === 'tower' ? (
            <HouseTowerGame
              bestFloors={bestScores.tower}
              onComplete={onCompleteGame}
            />
          ) : (
            <HeartbeatRhythmGame
              stage={stage}
              bestScore={bestScores.rhythm}
              onComplete={onCompleteGame}
            />
          )}
        </div>
      </div>
    </div>
  );
};

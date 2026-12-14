import { useEffect, useRef, useState } from 'react';
import { Coins, X } from 'lucide-react';
import {
  CATALOG,
  dreamCave,
  dreamGifts,
  equip,
  FISH,
  findItem,
  previousOutfits,
  type Collectible,
  type Collection,
  type Shelf,
} from '../data/collection';
import { achievements, arrivals, available, rankOf } from '../data/shop';
import type { MiniGameBestScores } from './games/types';
import { ROOMS } from '../data/playroom';
import { WEEKLY_PHOTO_ALBUM } from '../data/weeklyPhotos';
import type { WeekData } from '../types';
import { drawPixelRoom } from '../pixel/rooms';
import { drawHiResBaby } from '../pixel/babyHiRes';
import { drawDisplay } from '../pixel/collectionArt';
import { CollectibleIcon } from './CollectibleIcon';
import { scannerSound } from '../utils/sound';

const tabs = {
  outfit: '옷장',
  decor: '가구',
  paper: '벽지',
  frame: '액자',
  doll: '인형',
  fish: '물고기',
  photos: '사진',
};
type Tab = keyof typeof tabs;
const tabFor = (shelf: Shelf): Tab => (shelf === 'pet' ? 'doll' : shelf);

function Preview({
  week,
  collection,
  item,
  together,
}: {
  week: WeekData;
  collection: Collection;
  item: Collectible;
  together: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    // Only draw the trial. Never add preview items to the player's collection.
    const trial = { ...collection, equipped: { ...collection.equipped } };
    let outfit = findItem(collection.wear[week.week])?.outfit ?? ROOMS[week.week].outfit;
    for (const piece of together ? dreamGifts : [item]) {
      if (piece.outfit) outfit = piece.outfit;
      else trial.equipped[piece.shelf] = piece.id;
    }
    drawPixelRoom(ctx, week.week, week.stage, 1, false, false, trial.equipped.paper);
    drawDisplay(ctx, trial, ROOMS[week.week], 0);
    drawHiResBaby(
      ctx,
      64,
      123,
      week.stage,
      'idle',
      week.stage === 4 ? 'swim' : 'happy',
      'happy',
      false,
      false,
      outfit
    );
  }, [week, collection, item, together]);
  return item.shelf === 'frame' ? (
    <CollectibleIcon item={item} />
  ) : (
    <canvas className="try-room" width={160} height={144} ref={ref} aria-label="미리 꾸며 본 방" />
  );
}

export function CollectionModal({
  collection,
  week,
  unlockedWeek,
  dreamPreviewWeek,
  scores,
  onChange,
  onClose,
  onGame,
  onPlay,
}: {
  collection: Collection;
  week: WeekData;
  unlockedWeek: number;
  dreamPreviewWeek?: number;
  scores: MiniGameBestScores;
  onChange: (next: Collection) => void;
  onClose: () => void;
  onGame: () => void;
  onPlay: (id: string) => void;
}) {
  const [tab, setTab] = useState<Tab>('outfit');
  const [showPast, setShowPast] = useState(
    () => !dreamPreviewWeek && !!findItem(collection.wear[week.week])?.fromWeek
  );
  const [together, setTogether] = useState(false);
  const previewGift = (i: Collectible) =>
    dreamPreviewWeek !== undefined && dreamGifts.includes(i) && !collection.owned.includes(i.id);
  const [choice, setChoice] = useState<string>();
  const [feedback, setFeedback] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const past = previousOutfits(week.week, unlockedWeek);
  const weekly = showPast && tab === 'outfit' && past.length > 0;
  const items = weekly
    ? past
    : CATALOG.filter(
        (i) =>
          tabFor(i.shelf) === tab &&
          (!dreamGifts.includes(i) || dreamPreviewWeek !== undefined || collection.owned.includes(i.id))
      ).sort((a, b) => {
        const weight = (i: Collectible) =>
          dreamGifts.includes(i)
            ? -1
            : collection.owned.includes(i.id)
              ? 0
              : !available(i, unlockedWeek)
                ? 3
                : i.price
                  ? 1
                  : 2;
        return weight(a) - weight(b);
      });
  const owned = (i: Collectible) => !!i.fromWeek || collection.owned.includes(i.id);
  const active = (i: Collectible) =>
    (i.shelf === 'outfit' ? collection.wear[week.week] : collection.equipped[i.shelf]) === i.id;
  const selected =
    items.find((i) => i.id === choice) ??
    items.find(previewGift) ??
    items.find(active) ??
    items.find(owned) ??
    items[0];
  const isWorn = selected && active(selected);
  const previewOnly = !!selected && previewGift(selected);
  const buying = selected && !previewOnly && !owned(selected);
  const locked = buying && !available(selected, unlockedWeek);
  const goal = achievements.find((a) => a.id === selected?.id);
  const featured = arrivals.find((i) => i.release === Math.max(5, unlockedWeek));
  const canBuy = selected && !locked && (selected.price ?? Infinity) <= collection.coins;
  const photos = WEEKLY_PHOTO_ALBUM.filter((p) => collection.photos.includes(p.id));

  function apply(item: Collectible) {
    const next = equip(collection, week.week, item, unlockedWeek);
    if (next === collection) return;
    onChange(next);
    scannerSound.play(owned(item) ? 'click' : 'unlock');
    setFeedback(
      active(item)
        ? '기본 모습으로 돌아왔어요.'
        : item.shelf === 'outfit'
          ? week.week + '주 옷으로 입었어요!'
          : item.shelf === 'pet'
            ? '꿀이가 놀러 왔어요!'
            : '방에 놓았어요!'
    );
  }
  function label(shelf: Shelf) {
    if (shelf === 'pet') return '방에 초대하기';
    if (shelf === 'outfit') return '입기';
    if (shelf === 'frame' || shelf === 'paper') return '적용하기';
    return '방에 놓기';
  }
  return (
    <div
      className="modal-backdrop arcade-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="방 꾸미기"
      onClick={onClose}
    >
      <section className="modal-sheet closet" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h3>복쮸네 꾸미기</h3>
          <span className="arc-cash">
            <Coins size={15} /> {collection.coins}
          </span>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={17} />
          </button>
        </header>
        <div className="shop-tabs">
          {(Object.keys(tabs) as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => {
                setTogether(false);
                setTab(t);
                setChoice(undefined);
                setFeedback('');
                if (list.current) list.current.scrollTop = 0;
              }}
            >
              {tabs[t]}
            </button>
          ))}
        </div>
        {selected ? (
          <div className="try-box" aria-live="polite">
            <Preview
              week={week}
              collection={collection}
              item={selected}
              together={previewOnly && together}
            />
            <div>
              <strong>
                <span className="rank-badge" data-rank={rankOf(selected)}>
                  {rankOf(selected)}
                </span>{' '}
                {selected.name}
              </strong>
              <small>
                {previewOnly
                  ? `실제 ${dreamPreviewWeek}주차에 무료로 받아요.`
                  : feedback ||
                    (selected.shelf === 'pet' && '인형 옆에 따로 놀러 와요. 꿀이를 톡 눌러 보세요.') ||
                    (selected === dreamCave && '외할머니가 꿔 주신 복쮸의 태몽이에요.') ||
                    (buying
                      ? locked
                        ? selected.release + '주에 열려요 · ' + selected.price + '코인'
                        : goal
                          ? goal.title + ' ' + (scores[goal.key] ?? 0) + ' / ' + goal.goal + goal.unit
                          : (selected.hint ??
                            (canBuy
                              ? '구매하면 바로 적용돼요.'
                              : selected.price! - collection.coins + '코인이 더 필요해요.'))
                      : selected.shelf === 'outfit'
                        ? week.week + '주에만 입어요. 다음 주에는 새 옷이 열려요.'
                        : selected.line
                          ? '방에 놓고 톡 눌러 보세요.'
                          : '방에 적용하면 계속 유지돼요.')}
              </small>
              {previewOnly ? (
                <button
                  className="arc-btn"
                  type="button"
                  aria-pressed={together}
                  onClick={() => setTogether(!together)}
                >
                  {together ? '하나만 보기' : '함께 보기'}
                </button>
              ) : locked ? (
                <button type="button" disabled className="arc-btn">
                  {selected.release}주에 구매 가능
                </button>
              ) : buying && !canBuy ? (
                <button className="arc-btn" type="button" onClick={onGame}>
                  게임으로 얻기
                </button>
              ) : (
                <button className="arc-btn" type="button" onClick={() => apply(selected)}>
                  {buying
                    ? selected.price + '코인으로 구매'
                    : isWorn
                      ? '기본으로'
                      : label(selected.shelf)}
                </button>
              )}
              {(isWorn || selected === dreamCave) && selected.line && (
                <button type="button" className="try-play" onClick={() => onPlay(selected.id)}>
                  {selected === dreamCave ? '태몽 보기' : '같이 놀기'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="arc-mission">
            {tab === 'photos'
              ? '짝맞추기로 모은 추억 ' + photos.length + '/' + WEEKLY_PHOTO_ALBUM.length
              : '바닷속에서 만난 친구 ' + collection.fish.length + '/' + FISH.length}
          </div>
        )}
        <div className="modal-scroll shop-scroll" ref={list}>
          {tab === 'photos' ? (
            <div className="photo-shelf">
              {WEEKLY_PHOTO_ALBUM.map((photo, index) => (
                <div key={photo.id}>
                  {photos.includes(photo) ? (
                    <>
                      <img src={photo.src} alt={photo.title} />
                      <strong>{photo.title}</strong>
                    </>
                  ) : (
                    <span>
                      사진 {index + 1}
                      <br />
                      아직 못 찾았어요
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : tab === 'fish' ? (
            <div className="item-shelf">
              {FISH.map((fish, i) => (
                <div
                  className={'shop-tile' + (collection.fish.includes(fish) ? '' : ' locked-item')}
                  key={fish}
                >
                  <CollectibleIcon fish={i} />
                  {collection.fish.includes(fish) ? fish : Math.floor(i / 2) + 1 + '구역'}
                </div>
              ))}
            </div>
          ) : (
            <>
              {tab === 'outfit' && past.length > 0 && (
                <div className="arc-choices outfit-tabs">
                  {['특별 의상', '지난 옷'].map((title, index) => (
                    <button
                      key={title}
                      type="button"
                      aria-pressed={weekly === (index === 1)}
                      onClick={() => {
                        setShowPast(index === 1);
                        setChoice(undefined);
                        setFeedback('');
                        if (list.current) list.current.scrollTop = 0;
                      }}
                    >
                      {title}
                    </button>
                  ))}
                </div>
              )}
              {!weekly && featured && (
                <button
                  className="shop-feature"
                  type="button"
                  onClick={() => {
                    setTab(tabFor(featured.shelf));
                    setShowPast(false);
                    setChoice(featured.id);
                    setFeedback('');
                    requestAnimationFrame(() =>
                      list.current
                        ?.querySelector('[aria-pressed="true"].shop-tile')
                        ?.scrollIntoView({ block: 'nearest' })
                    );
                  }}
                >
                  <span>{unlockedWeek < 5 ? '다음 주' : '이번 주'} 신상품</span> {featured.name} ›
                </button>
              )}
              <div className="shop-count">
                {weekly
                  ? '지난 옷 · ' + past.length + '벌'
                  : tabs[tab] + ' · ' + items.filter(owned).length + '/' + items.length + '개 보유'}
                {tab === 'outfit' && <span>기본 · {ROOMS[week.week].outfit.name}</span>}
              </div>
              <div className="item-shelf">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    data-item={item.id}
                    data-future={!previewGift(item) && !owned(item) && !available(item, unlockedWeek)}
                    aria-pressed={item.id === selected.id}
                    className="shop-tile"
                    onClick={() => {
                      setTogether(false);
                      setChoice(item.id);
                      setFeedback('');
                      scannerSound.play('click');
                    }}
                  >
                    {!weekly && (
                      <span className="rank-badge" data-rank={rankOf(item)}>
                        {rankOf(item)}
                      </span>
                    )}
                    <CollectibleIcon item={item} />
                    <span>{item.name}</span>
                    <small>
                      {previewGift(item)
                        ? dreamPreviewWeek + '주 태몽 선물'
                        : active(item)
                          ? '✓ 사용 중'
                          : item.fromWeek
                            ? item.fromWeek + '주'
                            : owned(item)
                              ? dreamGifts.includes(item)
                                ? '태몽 선물'
                                : '보유 중'
                              : !available(item, unlockedWeek)
                                ? item.release + '주 공개'
                                : item.price
                                  ? item.price + '코인'
                                  : item.rank === '전설'
                                    ? '업적 선물'
                                    : '게임 선물'}
                    </small>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="arc-choices shop-footer">
          <button type="button" onClick={onGame}>
            오락실
          </button>
          <button type="button" onClick={onClose}>
            내 방 보기
          </button>
        </div>
      </section>
    </div>
  );
}

import { COLLECTION_KEY, findItem, FISH, type Collection } from './collection';
import { WEEKLY_PHOTO_ALBUM } from './weeklyPhotos';
import type { ChatTurn } from '../utils/aiChat';
import type { MiniGameBestScores } from '../components/games/types';

export const LS_EDD_KEY = 'bokjjyu_edd_iso_v1';
export const LS_SOUND_KEY = 'bokjjyu_sound_enabled_v1';
export const LS_LAST_WEEK_KEY = 'bokjjyu_last_seen_week_v1';
export const LS_HEARTS_KEY = 'bokjjyu_bond_hearts_v1';
export const LS_NUTRITION_KEY = 'bokjjyu_nutrition_daily_v1';
export const LS_GAME_BEST_KEY = 'bokjjyu_minigame_best_v1';
export const LS_TALK_HISTORY_KEY = 'bokjjyu_talk_history_v1';
export const LS_TALK_MEMORY_KEY = 'bokjjyu_talk_memories_v1';
export const UNDO_KEY = 'bokjjyu_before_restore_v1';
export const MAX_BACKUP_BYTES = 1024 * 1024;

export interface Progress {
  edd: string;
  sound: boolean;
  lastWeek: number;
  hearts: number;
  nutrition: { date: string; value: number };
  scores: MiniGameBestScores;
  collection: Collection;
  talk?: { history: ChatTurn[]; memories: string[] };
}
interface Backup {
  format: 'bokjjyu';
  version: 1;
  savedAt: string;
  data: Progress;
}

function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('백업 형식이 올바르지 않아요.');
}
function object(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}
function isDate(s: string) {
  return (
    typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && new Date(s).toISOString().slice(0, 10) === s
  );
}
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
function ids(values: string[], valid: (v: string) => boolean) {
  check(
    Array.isArray(values) &&
      values.length === new Set(values).size &&
      values.every((v) => typeof v === 'string' && valid(v))
  );
}

// Never accept storage key names, asset paths or executable content from an imported file.
export function parseBackup(text: string): Backup {
  check(text.length <= MAX_BACKUP_BYTES);
  const file = JSON.parse(text) as Backup;
  check(
    file?.format === 'bokjjyu' &&
      file.version === 1 &&
      typeof file.savedAt === 'string' &&
      new Date(file.savedAt).toISOString() === file.savedAt
  );
  const d = file.data;
  check(
    isDate(d.edd) &&
      typeof d.sound === 'boolean' &&
      natural(d.hearts) &&
      Number.isInteger(d.lastWeek) &&
      d.lastWeek >= 4 &&
      d.lastWeek <= 40
  );
  check(isDate(d.nutrition.date) && natural(d.nutrition.value) && d.nutrition.value <= 100);
  check(object(d.scores));
  for (const [key, value] of Object.entries(d.scores)) {
    check(
      /^(catch|bubbles|memory(-4|-8|-points)?|tower|rhythm(-combo)?|runner|fruit|ocean(-distance)?|claw|cafe)$/.test(
        key
      ) &&
        typeof value === 'number' &&
        natural(value)
    );
  }
  const c = d.collection;
  check(natural(c.coins) && object(c.equipped) && object(c.wear));
  ids(c.owned, (id) => !!findItem(id) && !findItem(id)?.fromWeek);
  ids(c.photos, (id) => WEEKLY_PHOTO_ALBUM.some((p) => p.id === id));
  ids(c.fish, (id) => FISH.includes(id));
  for (const [shelf, id] of Object.entries(c.equipped)) {
    check(typeof id === 'string' && c.owned.includes(id) && findItem(id)?.shelf === shelf);
  }
  for (const [week, id] of Object.entries(c.wear)) {
    check(typeof id === 'string' && /^([4-9]|[1-3]\d|40)$/.test(week));
    const item = findItem(id);
    check(item?.outfit && (c.owned.includes(id) || (item.fromWeek && item.fromWeek < Number(week))));
  }
  if (d.talk !== undefined) {
    const { history, memories } = d.talk;
    check(
      Array.isArray(history) &&
        history.length <= 16 &&
        history.every(
          (t) =>
            ['user', 'model'].includes(t.role) &&
            typeof t.text === 'string' &&
            (t.at === undefined || typeof t.at === 'string')
        )
    );
    check(
      Array.isArray(memories) && memories.length <= 15 && memories.every((m) => typeof m === 'string')
    );
  }
  return file;
}

export function encodeBackup(progress: Progress, withTalk: boolean) {
  const data = { ...progress, talk: withTalk ? progress.talk : undefined };
  const text = JSON.stringify({ format: 'bokjjyu', version: 1, savedAt: new Date().toISOString(), data });
  parseBackup(text);
  check(new Blob([text]).size <= MAX_BACKUP_BYTES);
  return text;
}

export function restoreBackup(storage: Storage, text: string, current: Progress) {
  const { data } = parseBackup(text);
  // Write the recovery copy first. Leave conversations alone for game-only transfers.
  const changes = new Map<string, string>([
    [UNDO_KEY, encodeBackup(current, !!data.talk)],
    [COLLECTION_KEY, JSON.stringify(data.collection)],
    [LS_GAME_BEST_KEY, JSON.stringify(data.scores)],
    [LS_EDD_KEY, data.edd],
    [LS_SOUND_KEY, String(data.sound)],
    [LS_LAST_WEEK_KEY, String(data.lastWeek)],
    [LS_HEARTS_KEY, String(data.hearts)],
    [LS_NUTRITION_KEY, JSON.stringify(data.nutrition)],
  ]);
  if (data.talk) {
    changes.set(LS_TALK_HISTORY_KEY, JSON.stringify(data.talk.history));
    changes.set(LS_TALK_MEMORY_KEY, JSON.stringify(data.talk.memories));
  }
  const before = new Map<string, string | null>();
  try {
    for (const [key, value] of changes) {
      const old = storage.getItem(key);
      storage.setItem(key, value);
      before.set(key, old);
    }
  } catch (error) {
    // Free the newly written values before restoring, even when quota is full.
    for (const key of before.keys()) storage.removeItem(key);
    for (const [key, value] of before) if (value !== null) storage.setItem(key, value);
    throw error;
  }
}

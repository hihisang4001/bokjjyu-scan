import type { PregnancyStatus, Trimester } from '../types';

// 오늘(2026-12-08) 기준 5주 2일차 -> D-243 -> 기본 출산 예정일 2027-08-08
export const DEFAULT_EDD_ISO = '2027-08-08';
export const TOTAL_GESTATION_DAYS = 280; // 40주 0일

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toLocalMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function parseIsoDate(iso: string): Date {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const fallback = DEFAULT_EDD_ISO.split('-').map(Number);
    return new Date(fallback[0], fallback[1] - 1, fallback[2]);
  }
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(iso: string): string {
  return iso.replace(/-/g, '.');
}

export function getTrimesterForWeek(week: number): Trimester {
  if (week <= 12) return 'early';
  if (week <= 27) return 'mid';
  return 'late';
}

export function getTrimesterLabel(trimester: Trimester): string {
  if (trimester === 'early') return '초기';
  if (trimester === 'mid') return '중기';
  return '후기';
}

export function computeEddFromCurrentGA(weeks: number, days: number, now = new Date()): string {
  const today = toLocalMidnight(now);
  const elapsed = weeks * 7 + days;
  const remaining = TOTAL_GESTATION_DAYS - elapsed;
  const edd = new Date(today.getTime() + remaining * MS_PER_DAY);
  return formatIsoDate(edd);
}

export function calculatePregnancyStatus(eddIso: string, now = new Date()): PregnancyStatus {
  const today = toLocalMidnight(now);
  const edd = toLocalMidnight(parseIsoDate(eddIso));
  const dDay = Math.round((edd.getTime() - today.getTime()) / MS_PER_DAY);
  const totalDays = TOTAL_GESTATION_DAYS - dDay;

  const clampedDays = Math.max(28, Math.min(287, totalDays));
  const weeks = Math.floor(clampedDays / 7);
  const days = clampedDays % 7;
  const daysToNextWeek = days === 0 ? 7 : 7 - days;
  const unlockedMaxWeek = Math.max(4, Math.min(40, weeks));
  const trimester = getTrimesterForWeek(unlockedMaxWeek);
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((totalDays / TOTAL_GESTATION_DAYS) * 100))
  );

  return {
    eddIso,
    weeks,
    days,
    totalDays,
    dDay,
    daysToNextWeek,
    unlockedMaxWeek,
    trimester,
    progressPercent,
  };
}

import type { EmotionId, MoodCheckIn, StatsRange } from '../types/moodmate';
import { EMOTION_MAP } from './constants';

export interface DailyMoodPoint {
  dateKey: string;
  label: string;
  avgScore: number;
  count: number;
  topEmotionId: EmotionId;
}

export interface EmotionStatItem {
  emotionId: EmotionId;
  label: string;
  emoji: string;
  color: string;
  count: number;
  percentage: number;
}

export interface FactorStatItem {
  factor: string;
  count: number;
  avgScore: number;
}

export interface MoodAnalyticsSummary {
  totalCheckIns: number;
  uniqueCheckInDays: number;
  averageScore: number;
  scoreTrendDelta: number; // recent half vs earlier half
  mostFrequentEmotion: EmotionStatItem | null;
  emotionBreakdown: EmotionStatItem[];
  dailySeries: DailyMoodPoint[];
  topFactors: FactorStatItem[];
}

export function toLocalDateKey(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDateLabel(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export function filterCheckInsByRange(
  checkIns: MoodCheckIn[],
  range: StatsRange,
  now: Date = new Date()
): MoodCheckIn[] {
  if (range === 'all') {
    return [...checkIns].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }
  const days = range === '7d' ? 7 : 30;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));

  return checkIns
    .filter((item) => new Date(item.createdAt).getTime() >= start.getTime())
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function computeMoodAnalytics(
  allCheckIns: MoodCheckIn[],
  range: StatsRange,
  now: Date = new Date()
): MoodAnalyticsSummary {
  const filtered = filterCheckInsByRange(allCheckIns, range, now);
  if (filtered.length === 0) {
    return {
      totalCheckIns: 0,
      uniqueCheckInDays: 0,
      averageScore: 0,
      scoreTrendDelta: 0,
      mostFrequentEmotion: null,
      emotionBreakdown: [],
      dailySeries: [],
      topFactors: [],
    };
  }

  const totalScore = filtered.reduce((sum, item) => sum + item.score, 0);
  const averageScore = Math.round((totalScore / filtered.length) * 10) / 10;

  // Trend delta: compare second half vs first half
  let scoreTrendDelta = 0;
  if (filtered.length >= 2) {
    const mid = Math.floor(filtered.length / 2);
    const firstHalf = filtered.slice(0, mid);
    const secondHalf = filtered.slice(mid);
    const avgFirst = firstHalf.reduce((s, c) => s + c.score, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((s, c) => s + c.score, 0) / secondHalf.length;
    scoreTrendDelta = Math.round((avgSecond - avgFirst) * 10) / 10;
  }

  // Emotion frequencies
  const emotionCounts = new Map<EmotionId, number>();
  for (const item of filtered) {
    emotionCounts.set(item.emotionId, (emotionCounts.get(item.emotionId) ?? 0) + 1);
  }

  const emotionBreakdown: EmotionStatItem[] = Array.from(emotionCounts.entries())
    .map(([emotionId, count]) => {
      const meta = EMOTION_MAP[emotionId];
      return {
        emotionId,
        label: meta?.label ?? emotionId,
        emoji: meta?.emoji ?? '🙂',
        color: meta?.color ?? '#6B4EE6',
        count,
        percentage: Math.round((count / filtered.length) * 100),
      };
    })
    .sort((a, b) => b.count - a.count);

  const mostFrequentEmotion = emotionBreakdown[0] ?? null;

  // Daily series grouped by local date key
  const byDay = new Map<string, MoodCheckIn[]>();
  for (const item of filtered) {
    const key = toLocalDateKey(item.createdAt);
    if (!key) continue;
    const list = byDay.get(key) ?? [];
    list.push(item);
    byDay.set(key, list);
  }

  const dailySeries: DailyMoodPoint[] = Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, items]) => {
      const avg = Math.round((items.reduce((s, i) => s + i.score, 0) / items.length) * 10) / 10;
      const latest = items[items.length - 1];
      return {
        dateKey,
        label: formatShortDateLabel(dateKey),
        avgScore: avg,
        count: items.length,
        topEmotionId: latest.emotionId,
      };
    });

  // Factors
  const factorMap = new Map<string, { count: number; scoreSum: number }>();
  for (const item of filtered) {
    for (const rawFactor of item.factors) {
      const factor = rawFactor.trim();
      if (!factor) continue;
      const prev = factorMap.get(factor) ?? { count: 0, scoreSum: 0 };
      prev.count += 1;
      prev.scoreSum += item.score;
      factorMap.set(factor, prev);
    }
  }

  const topFactors: FactorStatItem[] = Array.from(factorMap.entries())
    .map(([factor, stats]) => ({
      factor,
      count: stats.count,
      avgScore: Math.round((stats.scoreSum / stats.count) * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalCheckIns: filtered.length,
    uniqueCheckInDays: byDay.size,
    averageScore,
    scoreTrendDelta,
    mostFrequentEmotion,
    emotionBreakdown,
    dailySeries,
    topFactors,
  };
}

export function detectCrisisSignals(text: string): boolean {
  if (!text) return false;
  return /(tự\s*tử|tự\s*sát|tự\s*làm\s*hại|muốn\s*chết|không\s*muốn\s*sống|kết\s*thúc\s*cuộc\s*đời|rạch\s*tay|nhảy\s*lầu|biến\s*mất\s*mãi\s*mãi)/i.test(
    text
  );
}

export function formatTimeSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const whole = Math.floor(sec);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

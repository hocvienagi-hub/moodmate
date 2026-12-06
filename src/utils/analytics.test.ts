import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMoodAnalytics,
  detectCrisisSignals,
  filterCheckInsByRange,
  formatTimeSec,
} from './analytics';
import type { MoodCheckIn } from '../types/moodmate';

const sampleCheckIns: MoodCheckIn[] = [
  {
    id: '1',
    userId: 'u1',
    emotionId: 'anxious',
    score: 4,
    note: 'Lo lắng trước bài kiểm tra Toán',
    factors: ['Học tập & kiểm tra', 'Giấc ngủ'],
    createdAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: '2',
    userId: 'u1',
    emotionId: 'peaceful',
    score: 7,
    note: 'Nghe nhạc và ngủ sớm hơn',
    factors: ['Giấc ngủ'],
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: '3',
    userId: 'u1',
    emotionId: 'happy',
    score: 8,
    note: 'Làm bài tốt',
    factors: ['Học tập & kiểm tra', 'Bạn bè'],
    createdAt: '2026-12-02T09:00:00.000Z',
  },
  {
    id: '4',
    userId: 'u1',
    emotionId: 'happy',
    score: 9,
    note: 'Đi ăn vặt cùng nhóm bạn',
    factors: ['Bạn bè'],
    createdAt: '2026-12-03T15:00:00.000Z',
  },
];

test('filterCheckInsByRange filters 7d vs 30d vs all accurately', () => {
  const now = new Date('2026-12-04T12:00:00.000Z');
  assert.equal(filterCheckInsByRange(sampleCheckIns, '7d', now).length, 3);
  assert.equal(filterCheckInsByRange(sampleCheckIns, '30d', now).length, 4);
  assert.equal(filterCheckInsByRange(sampleCheckIns, 'all', now).length, 4);
});

test('computeMoodAnalytics returns accurate averages, dominant emotion, and positive trend', () => {
  const now = new Date('2026-12-04T12:00:00.000Z');
  const summary = computeMoodAnalytics(sampleCheckIns, 'all', now);
  assert.equal(summary.totalCheckIns, 4);
  assert.equal(summary.uniqueCheckInDays, 4);
  assert.equal(summary.averageScore, 7);
  assert.equal(summary.mostFrequentEmotion?.emotionId, 'happy');
  assert.equal(summary.mostFrequentEmotion?.count, 2);
  assert.ok(summary.scoreTrendDelta > 0);
  assert.equal(summary.dailySeries.length, 4);
  assert.equal(summary.topFactors.length, 3);
});

test('computeMoodAnalytics handles empty input safely', () => {
  const summary = computeMoodAnalytics([], '7d');
  assert.equal(summary.totalCheckIns, 0);
  assert.equal(summary.uniqueCheckInDays, 0);
  assert.equal(summary.averageScore, 0);
  assert.equal(summary.mostFrequentEmotion, null);
});

test('detectCrisisSignals catches Vietnamese distress phrases and ignores benign school stress', () => {
  assert.equal(detectCrisisSignals('Mình thấy áp lực bài kiểm tra Toán ngày mai'), false);
  assert.equal(detectCrisisSignals('Mình chỉ muốn tự làm hại bản thân thôi'), true);
  assert.equal(detectCrisisSignals('Mình không muốn sống nữa'), true);
});

test('formatTimeSec formats mm:ss cleanly', () => {
  assert.equal(formatTimeSec(0), '0:00');
  assert.equal(formatTimeSec(65), '1:05');
  assert.equal(formatTimeSec(180), '3:00');
  assert.equal(formatTimeSec(-5), '0:00');
});

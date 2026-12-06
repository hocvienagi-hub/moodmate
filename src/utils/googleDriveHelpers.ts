import type { JournalEntry, MoodCheckIn, Playlist } from '../types/moodmate';
import { EMOTION_MAP } from './constants';

export interface MoodMateBackupPayload {
  version: number;
  exportedAt: string;
  studentName: string;
  className: string;
  checkIns: MoodCheckIn[];
  journals: JournalEntry[];
  playlists: Playlist[];
}

export function formatDriveBytes(size?: string | number): string {
  const bytes = typeof size === 'string' ? Number(size) : size;
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildDriveAudioQuery(searchTerm = ''): string {
  const base = "mimeType contains 'audio/' and trashed = false";
  const cleaned = searchTerm.trim().replace(/'/g, "\\'");
  if (!cleaned) return base;
  return `${base} and name contains '${cleaned}'`;
}

export function formatJournalAsTextDocument(entry: JournalEntry): string {
  const emotion = EMOTION_MAP[entry.emotionId];
  const dateLabel = new Date(entry.createdAt).toLocaleString('vi-VN');
  const lines = [
    `MOODMATE – NHẬT KÝ CẢM XÚC CÁ NHÂN`,
    `==================================================`,
    `Tiêu đề: ${entry.title}`,
    `Thời gian: ${dateLabel}`,
    `Cảm xúc: ${emotion ? `${emotion.emoji} ${emotion.label}` : entry.emotionId}`,
    `Chế độ: ${entry.visibility === 'seek_support' ? 'Đánh dấu muốn nhận hỗ trợ' : 'Riêng tư hoàn toàn'}`,
    entry.promptUsed ? `Câu hỏi gợi ý: ${entry.promptUsed}` : '',
    `--------------------------------------------------`,
    '',
    entry.content,
    '',
  ].filter((line, idx, arr) => !(line === '' && idx > 0 && arr[idx - 1] === ''));

  return lines.join('\n');
}

export function parseMoodMateBackup(
  raw: unknown,
  targetUserId: string
): { ok: true; checkIns: MoodCheckIn[]; journals: JournalEntry[]; playlists: Playlist[] } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Tệp sao lưu không đúng định dạng JSON của MoodMate.' };
  }

  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.checkIns) || !Array.isArray(obj.journals)) {
    return { ok: false, error: 'Tệp này thiếu dữ liệu check-in hoặc nhật ký hợp lệ.' };
  }

  const checkIns: MoodCheckIn[] = obj.checkIns
    .filter(
      (item): item is MoodCheckIn =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as MoodCheckIn).id === 'string' &&
        typeof (item as MoodCheckIn).emotionId === 'string' &&
        typeof (item as MoodCheckIn).score === 'number'
    )
    .map((item) => ({
      ...item,
      userId: targetUserId,
      factors: Array.isArray(item.factors) ? item.factors : [],
      note: typeof item.note === 'string' ? item.note : '',
    }));

  const journals: JournalEntry[] = obj.journals
    .filter(
      (item): item is JournalEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as JournalEntry).id === 'string' &&
        typeof (item as JournalEntry).content === 'string'
    )
    .map((item) => ({
      ...item,
      userId: targetUserId,
      title: typeof item.title === 'string' && item.title.trim() ? item.title : 'Nhật ký đã khôi phục',
      visibility: item.visibility === 'seek_support' ? 'seek_support' : 'private',
    }));

  const playlists: Playlist[] = Array.isArray(obj.playlists)
    ? obj.playlists
        .filter(
          (item): item is Playlist =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as Playlist).id === 'string' &&
            typeof (item as Playlist).name === 'string'
        )
        .map((item) => ({
          ...item,
          userId: targetUserId,
          trackIds: Array.isArray(item.trackIds) ? item.trackIds : [],
        }))
    : [];

  return { ok: true, checkIns, journals, playlists };
}

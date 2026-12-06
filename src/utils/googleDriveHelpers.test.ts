import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDriveAudioQuery,
  formatDriveBytes,
  formatJournalAsTextDocument,
  parseMoodMateBackup,
} from './googleDriveHelpers';

test('formatDriveBytes formats B, KB, MB cleanly', () => {
  assert.equal(formatDriveBytes(0), '—');
  assert.equal(formatDriveBytes('512'), '512 B');
  assert.equal(formatDriveBytes(2048), '2.0 KB');
  assert.equal(formatDriveBytes(3 * 1024 * 1024), '3.0 MB');
});

test('buildDriveAudioQuery escapes quotes and appends search terms', () => {
  assert.equal(buildDriveAudioQuery(), "mimeType contains 'audio/' and trashed = false");
  assert.equal(
    buildDriveAudioQuery("lofi's chill"),
    "mimeType contains 'audio/' and trashed = false and name contains 'lofi\\'s chill'"
  );
});

test('formatJournalAsTextDocument includes title, emotion label, and body', () => {
  const txt = formatJournalAsTextDocument({
    id: 'j1',
    userId: 'u1',
    title: 'Chiều mưa nhẹ',
    content: 'Hôm nay mình thấy khá bình yên.',
    emotionId: 'peaceful',
    visibility: 'private',
    createdAt: '2026-12-03T10:00:00.000Z',
    updatedAt: '2026-12-03T10:00:00.000Z',
  });
  assert.ok(txt.includes('Chiều mưa nhẹ'));
  assert.ok(txt.includes('Bình yên'));
  assert.ok(txt.includes('Hôm nay mình thấy khá bình yên.'));
});

test('parseMoodMateBackup validates payload and re-scopes userId', () => {
  assert.equal(parseMoodMateBackup(null, 'u2').ok, false);
  assert.equal(parseMoodMateBackup({ checkIns: 'bad' }, 'u2').ok, false);

  const parsed = parseMoodMateBackup(
    {
      checkIns: [
        {
          id: 'c1',
          userId: 'old-user',
          emotionId: 'happy',
          score: 8,
          note: 'Vui',
          factors: ['Bạn bè'],
          createdAt: '2026-12-01T08:00:00.000Z',
        },
      ],
      journals: [
        {
          id: 'j1',
          userId: 'old-user',
          title: 'Một ngày vui',
          content: 'Mình học nhóm rất hiệu quả.',
          emotionId: 'happy',
          visibility: 'private',
          createdAt: '2026-12-01T09:00:00.000Z',
          updatedAt: '2026-12-01T09:00:00.000Z',
        },
      ],
      playlists: [],
    },
    'new-user'
  );

  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.checkIns[0].userId, 'new-user');
    assert.equal(parsed.journals[0].userId, 'new-user');
  }
});

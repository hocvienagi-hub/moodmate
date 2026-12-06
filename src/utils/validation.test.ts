import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAudioUpload,
  validateCheckInInput,
  validateJournalInput,
  validatePlaylistName,
  validateRegistrationInput,
} from './validation';

test('validateRegistrationInput rejects invalid email and short password', () => {
  assert.equal(
    validateRegistrationInput({ name: 'An', email: 'invalid-email', password: 'secret', className: '10A1' }).valid,
    false
  );
  assert.equal(
    validateRegistrationInput({ name: 'An', email: 'an@school.vn', password: '123', className: '10A1' }).valid,
    false
  );
  assert.equal(
    validateRegistrationInput({ name: 'Minh Anh', email: 'minhanh@school.vn', password: 'password123', className: '10A2' }).valid,
    true
  );
});

test('validateCheckInInput enforces score 1-10 and required emotion', () => {
  assert.equal(validateCheckInInput({ emotionId: '', score: 7, note: '' }).valid, false);
  assert.equal(validateCheckInInput({ emotionId: 'happy', score: 0, note: '' }).valid, false);
  assert.equal(validateCheckInInput({ emotionId: 'happy', score: 11, note: '' }).valid, false);
  assert.equal(validateCheckInInput({ emotionId: 'happy', score: 8, note: 'Tốt' }).valid, true);
});

test('validateJournalInput enforces non-empty content', () => {
  assert.equal(validateJournalInput({ title: 'Ngày mới', content: '   ' }).valid, false);
  assert.equal(validateJournalInput({ title: 'Ngày mới', content: 'Hôm nay mình thấy khá ổn.' }).valid, true);
});

test('validateAudioUpload requires copyright confirmation and valid audio format', () => {
  assert.equal(
    validateAudioUpload({
      fileName: 'song.mp3',
      mimeType: 'audio/mpeg',
      sizeBytes: 1024000,
      hasRightsConfirmed: false,
    }).valid,
    false
  );
  assert.equal(
    validateAudioUpload({
      fileName: 'document.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
      hasRightsConfirmed: true,
    }).valid,
    false
  );
  assert.equal(
    validateAudioUpload({
      fileName: 'lofi-chill.wav',
      mimeType: 'audio/wav',
      sizeBytes: 2048000,
      hasRightsConfirmed: true,
    }).valid,
    true
  );
});

test('validatePlaylistName catches duplicates case-insensitively', () => {
  assert.equal(validatePlaylistName('Ôn bài tối', ['ôn bài tối']).valid, false);
  assert.equal(validatePlaylistName('Thư giãn cuối tuần', ['ôn bài tối']).valid, true);
});

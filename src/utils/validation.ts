export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const ALLOWED_AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.webm'];
const MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

export function validateRegistrationInput(input: {
  name: string;
  email: string;
  password: string;
  className: string;
}): ValidationResult {
  if (!input.name.trim() || input.name.trim().length < 2) {
    return { valid: false, error: 'Vui lòng nhập họ và tên từ 2 ký tự trở lên.' };
  }
  const email = input.email.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, error: 'Email chưa đúng định dạng (ví dụ: minhanh@truonghoc.vn).' };
  }
  if (!input.password || input.password.length < 6) {
    return { valid: false, error: 'Mật khẩu cần tối thiểu 6 ký tự để bảo vệ nhật ký của bạn.' };
  }
  if (!input.className.trim()) {
    return { valid: false, error: 'Vui lòng nhập tên lớp học (ví dụ: 9A1 hoặc 11B2).' };
  }
  return { valid: true };
}

export function validateLoginInput(email: string, password: string): ValidationResult {
  if (!email.trim()) {
    return { valid: false, error: 'Vui lòng nhập email đăng nhập.' };
  }
  if (!password) {
    return { valid: false, error: 'Vui lòng nhập mật khẩu.' };
  }
  return { valid: true };
}

export function validateCheckInInput(input: {
  emotionId: string;
  score: number;
  note: string;
}): ValidationResult {
  if (!input.emotionId) {
    return { valid: false, error: 'Hãy chọn biểu tượng cảm xúc thể hiện tâm trạng hiện tại của bạn.' };
  }
  if (!Number.isInteger(input.score) || input.score < 1 || input.score > 10) {
    return { valid: false, error: 'Điểm tâm trạng phải nằm trong thang từ 1 đến 10.' };
  }
  if (input.note.length > 600) {
    return { valid: false, error: 'Ghi chú check-in tối đa 600 ký tự. Nếu muốn viết dài hơn, hãy dùng Nhật ký nhé!' };
  }
  return { valid: true };
}

export function validateJournalInput(input: { title: string; content: string }): ValidationResult {
  if (!input.content.trim() || input.content.trim().length < 5) {
    return { valid: false, error: 'Hãy viết ít nhất vài chữ chia sẻ cảm xúc của bạn trước khi lưu nhé.' };
  }
  if (input.title.trim().length > 120) {
    return { valid: false, error: 'Tiêu đề nhật ký không nên dài quá 120 ký tự.' };
  }
  return { valid: true };
}

export function validateAudioUpload(input: {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  hasRightsConfirmed: boolean;
}): ValidationResult {
  if (!input.hasRightsConfirmed) {
    return {
      valid: false,
      error: 'Vui lòng xác nhận bạn có quyền sử dụng tệp âm thanh này trước khi tải lên.',
    };
  }
  const lower = input.fileName.toLowerCase();
  const hasAllowedExt = ALLOWED_AUDIO_EXTENSIONS.some((ext) => lower.endsWith(ext));
  const isAudioMime = input.mimeType.startsWith('audio/');
  if (!hasAllowedExt && !isAudioMime) {
    return {
      valid: false,
      error: 'Định dạng chưa được hỗ trợ. Vui lòng chọn tệp MP3, WAV, M4A, OGG hoặc FLAC.',
    };
  }
  if (input.sizeBytes <= 0) {
    return { valid: false, error: 'Tệp âm thanh trống hoặc bị lỗi.' };
  }
  if (input.sizeBytes > MAX_AUDIO_SIZE_BYTES) {
    return { valid: false, error: 'Tệp âm thanh vượt quá giới hạn 25MB trên trình duyệt.' };
  }
  return { valid: true };
}

export function validatePlaylistName(name: string, existingNames: string[]): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length < 2) {
    return { valid: false, error: 'Tên playlist cần có ít nhất 2 ký tự.' };
  }
  if (trimmed.length > 60) {
    return { valid: false, error: 'Tên playlist không vượt quá 60 ký tự.' };
  }
  const duplicate = existingNames.some((n) => n.trim().toLowerCase() === trimmed.toLowerCase());
  if (duplicate) {
    return { valid: false, error: 'Bạn đã có một playlist với tên này rồi.' };
  }
  return { valid: true };
}

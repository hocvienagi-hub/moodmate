import { useMemo, useState, type FormEvent } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Edit3,
  HeartHandshake,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { EmotionId, JournalEntry, JournalVisibility } from '../types/moodmate';
import { EMOTIONS, EMOTION_MAP, JOURNAL_PROMPTS } from '../utils/constants';
import { toLocalDateKey } from '../utils/analytics';
import { validateJournalInput } from '../utils/validation';
import type { DriveConfirmRequest } from './DriveConfirmDialog';
import { DriveAuthExpiredError, exportJournalEntryToDrive, MOODMATE_FOLDER_NAME } from '../utils/googleDrive';

interface JournalPageProps {
  journals: JournalEntry[];
  googleConnected: boolean;
  onSaveJournal: (entry: {
    id?: string;
    title: string;
    content: string;
    emotionId: EmotionId;
    visibility: JournalVisibility;
    promptUsed?: string;
  }) => void;
  onDeleteJournal: (id: string) => void;
  onGoSupport: () => void;
  onRequestConfirm: (req: DriveConfirmRequest) => void;
  onAuthExpired: () => void;
}

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function JournalPage({
  journals,
  googleConnected,
  onSaveJournal,
  onDeleteJournal,
  onGoSupport,
  onRequestConfirm,
  onAuthExpired,
}: JournalPageProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [emotionId, setEmotionId] = useState<EmotionId>('peaceful');
  const [visibility, setVisibility] = useState<JournalVisibility>('private');
  const [promptUsed, setPromptUsed] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Calendar & filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | JournalVisibility>('all');
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const journalDatesSet = useMemo(() => {
    const set = new Set<string>();
    for (const j of journals) {
      set.add(toLocalDateKey(j.createdAt));
    }
    return set;
  }, [journals]);

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateKey: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(day).padStart(2, '0');
      cells.push({ day, dateKey: `${year}-${mStr}-${dStr}` });
    }
    return cells;
  }, [calendarMonth]);

  const filteredJournals = useMemo(() => {
    return [...journals]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((entry) => {
        if (visibilityFilter !== 'all' && entry.visibility !== visibilityFilter) return false;
        if (selectedDateKey && toLocalDateKey(entry.createdAt) !== selectedDateKey) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            entry.title.toLowerCase().includes(q) ||
            entry.content.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [journals, visibilityFilter, selectedDateKey, searchQuery]);

  const resetEditor = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setEmotionId('peaceful');
    setVisibility('private');
    setPromptUsed(undefined);
    setError(null);
  };

  const handleApplyPrompt = (prompt: string) => {
    setPromptUsed(prompt);
    setContent((prev) => (prev.trim() ? `${prev.trim()}\n\n${prompt}\n` : `${prompt}\n`));
  };

  const handleEditEntry = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setEmotionId(entry.emotionId);
    setVisibility(entry.visibility);
    setPromptUsed(entry.promptUsed);
    setError(null);
    setStatusMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestExportToDrive = (entry: JournalEntry) => {
    setError(null);
    setStatusMessage(null);
    onRequestConfirm({
      title: `Lưu bản sao nhật ký "${entry.title}" lên Google Drive?`,
      description: `Một tệp văn bản (.txt) sẽ được tạo trong thư mục riêng tư "${MOODMATE_FOLDER_NAME}" trên Google Drive của bạn. Nội dung chỉ thuộc về tài khoản Google của bạn.`,
      confirmLabel: 'Lưu lên Google Drive',
      onConfirm: async () => {
        try {
          const uploaded = await exportJournalEntryToDrive(entry);
          setStatusMessage(`Đã lưu bản sao "${uploaded.name}" vào Google Drive của bạn.`);
        } catch (err) {
          if (err instanceof DriveAuthExpiredError) onAuthExpired();
          setError(err instanceof Error ? err.message : 'Không thể xuất nhật ký lên Google Drive.');
        }
      },
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const check = validateJournalInput({ title, content });
    if (!check.valid) {
      setError(check.error ?? 'Vui lòng nhập nội dung nhật ký.');
      return;
    }

    const finalTitle =
      title.trim() ||
      `Nhật ký ngày ${new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`;

    onSaveJournal({
      id: editingId ?? undefined,
      title: finalTitle,
      content: content.trim(),
      emotionId,
      visibility,
      promptUsed,
    });

    setStatusMessage(
      editingId
        ? 'Đã cập nhật trang nhật ký của bạn.'
        : 'Đã lưu trang nhật ký an toàn vào không gian riêng tư của bạn.'
    );
    resetEditor();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1F1B2E]">Nhật ký của tôi</h1>
          <p className="mt-1 text-sm text-[#5C5470]">
            Nơi bạn được tự do viết ra mọi suy nghĩ của mình. Nội dung luôn được bảo mật và chỉ mình bạn có quyền quyết định chia sẻ.
          </p>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={resetEditor}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#DFD8F2] bg-white text-sm font-medium text-[#1F1B2E] hover:bg-[#F3EFFB] flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Viết trang mới
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Free-writing Editor */}
        <section className="lg:col-span-7 rounded-3xl glass-card p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#6B4EE6] mb-2.5">
              Câu hỏi gợi ý (chạm để thêm vào trang viết)
            </p>
            <div className="flex flex-wrap gap-2">
              {JOURNAL_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleApplyPrompt(prompt)}
                  className="text-left text-xs px-3 py-2 rounded-xl bg-[#F6F3FD] text-[#3D2E78] hover:bg-[#EAE2FA] transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="journal-title" className="block text-sm font-semibold text-[#1F1B2E] mb-1.5">
                  Tiêu đề trang nhật ký
                </label>
                <input
                  id="journal-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Một ngày nhiều cảm xúc..."
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm text-[#1F1B2E] focus:bg-white focus:border-[#6B4EE6]"
                />
              </div>
              <div>
                <label htmlFor="journal-emotion" className="block text-sm font-semibold text-[#1F1B2E] mb-1.5">
                  Cảm xúc đính kèm
                </label>
                <select
                  id="journal-emotion"
                  value={emotionId}
                  onChange={(e) => setEmotionId(e.target.value as EmotionId)}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm text-[#1F1B2E] focus:bg-white focus:border-[#6B4EE6]"
                >
                  {EMOTIONS.map((em) => (
                    <option key={em.id} value={em.id}>
                      {em.emoji} {em.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="journal-content" className="block text-sm font-semibold text-[#1F1B2E] mb-1.5">
                Nội dung chia sẻ tự do
              </label>
              <textarea
                id="journal-content"
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Viết bất cứ điều gì đang ở trong lòng bạn hôm nay..."
                className="w-full px-4 py-3.5 rounded-2xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm sm:text-base text-[#1F1B2E] leading-relaxed focus:bg-white focus:border-[#6B4EE6]"
              />
            </div>

            {/* Privacy Toggle */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#1F1B2E]">Chế độ bảo mật trang viết</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={visibility === 'private'}
                  onClick={() => setVisibility('private')}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-colors flex items-start gap-3 ${
                    visibility === 'private'
                      ? 'border-[#6B4EE6] bg-[#F4F0FF]'
                      : 'border-[#EAE4F6] bg-[#FAF9FD] hover:bg-white'
                  }`}
                >
                  <Lock className="w-4 h-4 text-[#6B4EE6] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="block text-sm font-semibold text-[#1F1B2E]">Riêng tư hoàn toàn</span>
                    <span className="block text-xs text-[#5C5470]">Chỉ lưu cho riêng mình bạn đọc lại</span>
                  </div>
                </button>

                <button
                  type="button"
                  aria-pressed={visibility === 'seek_support'}
                  onClick={() => setVisibility('seek_support')}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-colors flex items-start gap-3 ${
                    visibility === 'seek_support'
                      ? 'border-[#D1477A] bg-[#FDF2F6]'
                      : 'border-[#EAE4F6] bg-[#FAF9FD] hover:bg-white'
                  }`}
                >
                  <HeartHandshake className="w-4 h-4 text-[#D1477A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="block text-sm font-semibold text-[#1F1B2E]">Đánh dấu cần hỗ trợ</span>
                    <span className="block text-xs text-[#5C5470]">Ghi nhớ để chủ động trao đổi khi sẵn sàng</span>
                  </div>
                </button>
              </div>
              <p className="text-xs text-[#5C5470] flex items-center gap-1.5 pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#6B4EE6] shrink-0" aria-hidden="true" />
                MoodMate không bao giờ tự động gửi nhật ký cho giáo viên hay phụ huynh khi chưa có sự đồng ý của bạn.
              </p>
            </div>

            {error && (
              <p role="alert" className="text-sm text-[#B83566] bg-[#FDF2F6] border border-[#F6CADB] rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}

            {statusMessage && (
              <div role="status" className="rounded-xl bg-[#F3EFFB] px-4 py-3 text-sm text-[#39248A] flex items-center justify-between gap-3">
                <span>{statusMessage}</span>
                <button
                  type="button"
                  onClick={onGoSupport}
                  className="text-xs font-semibold text-[#6B4EE6] hover:underline whitespace-nowrap"
                >
                  Xem kênh hỗ trợ
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#6B4EE6] text-white text-sm font-semibold hover:bg-[#583BD1] transition-colors"
              >
                {editingId ? 'Lưu chỉnh sửa nhật ký' : 'Lưu nhật ký'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetEditor}
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-[#DFD8F2] text-sm font-medium text-[#5C5470] hover:bg-[#F3EFFB]"
                >
                  Hủy chỉnh sửa
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Calendar + Saved Entries */}
        <div className="lg:col-span-5 space-y-6">
          {/* Interactive Monthly Calendar */}
          <section className="rounded-3xl glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#6B4EE6]" aria-hidden="true" />
                <h2 className="text-sm font-bold text-[#1F1B2E]">
                  Lịch nhật ký · Tháng {calendarMonth.getMonth() + 1}/{calendarMonth.getFullYear()}
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Tháng trước"
                  onClick={() =>
                    setCalendarMonth(
                      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                    )
                  }
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-[#F3EFFB] text-[#5C5470]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Tháng sau"
                  onClick={() =>
                    setCalendarMonth(
                      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                    )
                  }
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-[#F3EFFB] text-[#5C5470]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#5C5470] mb-1.5">
              {WEEKDAY_LABELS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.dateKey) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }
                const hasEntry = journalDatesSet.has(cell.dateKey);
                const isSelected = selectedDateKey === cell.dateKey;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() =>
                      setSelectedDateKey((prev) => (prev === cell.dateKey ? null : cell.dateKey))
                    }
                    className={`h-9 rounded-xl text-xs font-mono tabular-nums flex flex-col items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#6B4EE6] text-white font-semibold'
                        : hasEntry
                          ? 'bg-[#F3EFFB] text-[#4C2EC2] font-semibold hover:bg-[#EAE2FA]'
                          : 'text-[#5C5470] hover:bg-[#FAF9FD]'
                    }`}
                  >
                    <span>{cell.day}</span>
                  </button>
                );
              })}
            </div>

            {selectedDateKey && (
              <div className="mt-3 pt-3 border-t border-[#F0ECF8] flex items-center justify-between text-xs">
                <span className="text-[#5C5470]">Đang lọc ngày {selectedDateKey}</span>
                <button
                  type="button"
                  onClick={() => setSelectedDateKey(null)}
                  className="font-semibold text-[#6B4EE6] hover:underline"
                >
                  Xem tất cả ngày
                </button>
              </div>
            )}
          </section>

          {/* Saved Entries List */}
          <section className="rounded-3xl glass-card p-5 space-y-4">
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#7A7194] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Tìm kiếm trong nhật ký"
                  placeholder="Tìm kiếm theo tiêu đề hoặc nội dung..."
                  className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm text-[#1F1B2E] focus:bg-white focus:border-[#6B4EE6]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F3EFFB] rounded-xl">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'private', label: 'Riêng tư' },
                    { id: 'seek_support', label: 'Cần hỗ trợ' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVisibilityFilter(tab.id)}
                    className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      visibilityFilter === tab.id
                        ? 'bg-white text-[#1F1B2E] shadow-xs'
                        : 'text-[#5C5470] hover:text-[#1F1B2E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredJournals.length === 0 ? (
              <div className="py-8 text-center space-y-1.5">
                <p className="text-sm font-medium text-[#1F1B2E]">Chưa tìm thấy trang nhật ký nào</p>
                <p className="text-xs text-[#5C5470]">
                  Hãy thử viết vài dòng chia sẻ cảm xúc của bạn ở khung bên cạnh nhé.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F0ECF8] max-h-[460px] overflow-y-auto pr-1">
                {filteredJournals.map((entry) => {
                  const emotion = EMOTION_MAP[entry.emotionId];
                  const dt = new Date(entry.createdAt).toLocaleString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <article key={entry.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#1F1B2E] truncate">
                            {emotion?.emoji} {entry.title}
                          </h3>
                          <p className="text-xs text-[#5C5470] mt-0.5 font-mono tabular-nums">
                            {dt} ·{' '}
                            <span
                              className={
                                entry.visibility === 'seek_support'
                                  ? 'text-[#B83566] font-sans font-medium'
                                  : 'font-sans'
                              }
                            >
                              {entry.visibility === 'seek_support' ? 'Đánh dấu cần hỗ trợ' : 'Riêng tư'}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {googleConnected && (
                            <button
                              type="button"
                              onClick={() => handleRequestExportToDrive(entry)}
                              aria-label={`Lưu bản sao nhật ký ${entry.title} lên Google Drive`}
                              title="Lưu bản sao lên Google Drive"
                              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#5C5470] hover:bg-[#EEF2FD] hover:text-[#2B51B3]"
                            >
                              <CloudUpload className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleEditEntry(entry)}
                            aria-label={`Chỉnh sửa nhật ký ${entry.title}`}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#5C5470] hover:bg-[#F3EFFB] hover:text-[#4C2EC2]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteJournal(entry.id)}
                            aria-label={`Xóa nhật ký ${entry.title}`}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7A7194] hover:bg-[#FDF2F6] hover:text-[#B83566]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#3F3954] leading-relaxed whitespace-pre-line line-clamp-4">
                        {entry.content}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

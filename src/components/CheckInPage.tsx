import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircleHeart, Trash2 } from 'lucide-react';
import type { EmotionId, MoodCheckIn } from '../types/moodmate';
import { EMOTIONS, EMOTION_MAP, MOOD_FACTORS } from '../utils/constants';
import { validateCheckInInput } from '../utils/validation';

interface CheckInPageProps {
  checkIns: MoodCheckIn[];
  onAddCheckIn: (input: {
    emotionId: EmotionId;
    score: number;
    note: string;
    factors: string[];
  }) => void;
  onDeleteCheckIn: (id: string) => void;
  onTalkToAIWithMood: (summary: string) => void;
}

function getScoreMeaning(score: number): string {
  if (score <= 2) return 'Đang rất nặng nề, cần được vỗ về';
  if (score <= 4) return 'Hơi chùng xuống một chút';
  if (score <= 6) return 'Ở mức bình thường, ổn định';
  if (score <= 8) return 'Khá tích cực và dễ chịu';
  return 'Rất rạng rỡ và tràn đầy năng lượng';
}

export function CheckInPage({
  checkIns,
  onAddCheckIn,
  onDeleteCheckIn,
  onTalkToAIWithMood,
}: CheckInPageProps) {
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionId | ''>('');
  const [score, setScore] = useState<number>(7);
  const [note, setNote] = useState('');
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const toggleFactor = (factor: string) => {
    setSelectedFactors((prev) =>
      prev.includes(factor) ? prev.filter((item) => item !== factor) : [...prev, factor]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedFeedback(null);

    const check = validateCheckInInput({ emotionId: selectedEmotion, score, note });
    if (!check.valid || !selectedEmotion) {
      setError(check.error ?? 'Vui lòng chọn cảm xúc trước khi lưu.');
      return;
    }

    const emotionMeta = EMOTION_MAP[selectedEmotion];
    onAddCheckIn({
      emotionId: selectedEmotion,
      score,
      note: note.trim(),
      factors: selectedFactors,
    });

    setSavedFeedback(
      `Đã lưu check-in "${emotionMeta?.label ?? selectedEmotion}" (${score}/10). Cảm ơn bạn đã lắng nghe chính mình hôm nay!`
    );
    setNote('');
    setSelectedFactors([]);
  };

  const sortedHistory = [...checkIns].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Check-in Form */}
      <section className="lg:col-span-7 rounded-3xl glass-card p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-[#1F1B2E]">Check-in cảm xúc hằng ngày</h1>
          <p className="mt-1.5 text-sm text-[#5C5470]">
            Chọn cảm xúc gần nhất với lòng bạn ngay lúc này. Không có cảm xúc nào là “đúng” hay “sai” cả.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* 8 Emotions Grid */}
          <fieldset>
            <legend className="text-sm font-semibold text-[#1F1B2E] mb-3">
              1. Chọn biểu tượng cảm xúc của bạn
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {EMOTIONS.map((emotion) => {
                const isSelected = selectedEmotion === emotion.id;
                return (
                  <button
                    key={emotion.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedEmotion(emotion.id);
                      setError(null);
                    }}
                    className={`min-h-[84px] p-3 rounded-2xl border text-left transition-all duration-150 flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#C084FC] bg-gradient-to-br from-[#F3E8FF] via-[#FFF5FB] to-[#FEF9E7] ring-2 ring-[#C084FC]/45 shadow-[0_14px_30px_-10px_rgba(168,85,247,0.45),0_6px_16px_-6px_rgba(236,72,153,0.28)] -translate-y-1'
                        : 'border-[#EAE4F6] bg-white/75 hover:border-[#D8B4FE] hover:bg-white hover:shadow-[0_10px_24px_-12px_rgba(139,92,246,0.25)] hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {emotion.emoji}
                    </span>
                    <div className="mt-2">
                      <span className="block text-sm font-semibold text-[#1F1B2E]">
                        {emotion.label}
                      </span>
                      <span className="block text-[11px] text-[#5C5470] truncate">
                        {emotion.shortDesc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 1-10 Mood Score Slider */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="mood-score-range" className="text-sm font-semibold text-[#1F1B2E]">
                2. Mức độ tâm trạng hôm nay (1 – 10)
              </label>
              <span className="text-xl font-extrabold text-brand-luminous font-mono tabular-nums">
                {score}/10
              </span>
            </div>
            <input
              id="mood-score-range"
              type="range"
              min={1}
              max={10}
              step={1}
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="w-full mood-slider"
            />
            <div className="flex items-center justify-between text-xs text-[#5C5470]">
              <span>1 · Rất khó khăn</span>
              <span className="font-medium text-[#1F1B2E]">{getScoreMeaning(score)}</span>
              <span>10 · Tuyệt vời</span>
            </div>
          </div>

          {/* Optional Factors */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#1F1B2E]">
              3. Điều gì đang ảnh hưởng tới tâm trạng? <span className="font-normal text-[#5C5470]">(tự chọn)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {MOOD_FACTORS.map((factor) => {
                const active = selectedFactors.includes(factor);
                return (
                  <button
                    key={factor}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFactor(factor)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#6B4EE6] text-white border-[#6B4EE6]'
                        : 'bg-[#FAF9FD] text-[#4C4563] border-[#E4DDF5] hover:bg-[#F3EFFB]'
                    }`}
                  >
                    {factor}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Short Note */}
          <div>
            <label htmlFor="checkin-note" className="block text-sm font-semibold text-[#1F1B2E] mb-2">
              4. Ghi chú ngắn về cảm xúc của bạn
            </label>
            <textarea
              id="checkin-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={600}
              placeholder="Ví dụ: Hôm nay mình hơi hồi hộp trước giờ kiểm tra Văn, nhưng bạn ngồi cùng bàn đã động viên mình..."
              className="w-full px-4 py-3 rounded-2xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm text-[#1F1B2E] focus:bg-white focus:border-[#6B4EE6] resize-none"
            />
            <p className="mt-1 text-right text-xs text-[#5C5470] font-mono tabular-nums">
              {note.length}/600
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-[#B83566] bg-[#FDF2F6] border border-[#F6CADB] rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          {savedFeedback && (
            <div
              role="status"
              className="rounded-2xl bg-[#F3EFFB] border border-[#DBD0F7] p-4 space-y-2.5"
            >
              <p className="text-sm font-medium text-[#2E1E6B] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#6B4EE6] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{savedFeedback}</span>
              </p>
              {selectedEmotion && (
                <button
                  type="button"
                  onClick={() => {
                    const meta = EMOTION_MAP[selectedEmotion];
                    onTalkToAIWithMood(
                      `Hôm nay mình vừa check-in cảm xúc ${meta?.label ?? selectedEmotion} với điểm ${score}/10.`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#583BD1] hover:underline"
                >
                  <MessageCircleHeart className="w-3.5 h-3.5" aria-hidden="true" />
                  Nhận gợi ý thư giãn từ MoodMate AI cho tâm trạng này
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl btn-luminous text-sm font-semibold"
          >
            Lưu check-in cảm xúc
          </button>
        </form>
      </section>

      {/* Check-in History */}
      <section className="lg:col-span-5 rounded-3xl glass-card p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-[#1F1B2E]">Lịch sử check-in</h2>
          <span className="text-xs text-[#5C5470] font-mono tabular-nums">
            {sortedHistory.length} lượt ghi
          </span>
        </div>

        {sortedHistory.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#1F1B2E]">Chưa có lượt check-in nào</p>
            <p className="text-xs text-[#5C5470]">
              Hãy chọn biểu tượng cảm xúc đầu tiên ở bên cạnh để bắt đầu theo dõi hành trình của bạn.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0ECF8] max-h-[620px] overflow-y-auto pr-1">
            {sortedHistory.map((item) => {
              const emotion = EMOTION_MAP[item.emotionId];
              const dt = new Date(item.createdAt);
              const timeStr = dt.toLocaleString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <article key={item.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {emotion?.emoji ?? '🙂'}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#1F1B2E]">
                          {emotion?.label ?? item.emotionId}{' '}
                          <span className="text-[#5C5470] font-normal">·</span>{' '}
                          <span className="font-mono tabular-nums text-[#6B4EE6]">{item.score}/10</span>
                        </p>
                        <p className="text-xs text-[#5C5470] font-mono tabular-nums">{timeStr}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCheckIn(item.id)}
                      aria-label={`Xóa check-in ${emotion?.label ?? ''} lúc ${timeStr}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7A7194] hover:text-[#B83566] hover:bg-[#FDF2F6] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {item.note && (
                    <p className="text-sm text-[#3F3954] leading-relaxed pl-9">{item.note}</p>
                  )}
                  {item.factors.length > 0 && (
                    <p className="text-xs text-[#5C5470] pl-9">
                      Yếu tố: {item.factors.join(' · ')}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

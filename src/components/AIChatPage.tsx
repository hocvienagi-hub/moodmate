import { apiUrl } from '../utils/api';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  HeartHandshake,
  Music,
  Send,
  Trash2,
  Wind,
} from 'lucide-react';
import type { ChatMessage, MoodCheckIn } from '../types/moodmate';
import { AI_QUICK_STARTERS, EMOTION_MAP, GENERATED_IMAGES } from '../utils/constants';
import { detectCrisisSignals } from '../utils/analytics';
import { ResilientImage } from './ResilientImage';

interface AIChatPageProps {
  studentName: string;
  latestCheckIn?: MoodCheckIn;
  messages: ChatMessage[];
  initialDraft?: string;
  onClearInitialDraft?: () => void;
  onAppendMessages: (msgs: ChatMessage[]) => void;
  onClearChat: () => void;
  onOpenBreathing: () => void;
  onGoSupport: () => void;
  onGoMusic: () => void;
}

export function AIChatPage({
  studentName,
  latestCheckIn,
  messages,
  initialDraft,
  onClearInitialDraft,
  onAppendMessages,
  onClearChat,
  onOpenBreathing,
  onGoSupport,
  onGoMusic,
}: AIChatPageProps) {
  const [input, setInput] = useState('');
  const [shareMoodContext, setShareMoodContext] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showCrisisBanner, setShowCrisisBanner] = useState(false);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialDraft) {
      setInput(initialDraft);
      onClearInitialDraft?.();
    }
  }, [initialDraft, onClearInitialDraft]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, loading]);

  const sendMessageText = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setApiError(null);
    if (detectCrisisSignals(trimmed)) {
      setShowCrisisBanner(true);
    }

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    onAppendMessages([userMsg]);
    setInput('');
    setLoading(true);

    const moodContext =
      shareMoodContext && latestCheckIn
        ? `Cảm xúc gần nhất: ${EMOTION_MAP[latestCheckIn.emotionId]?.label ?? latestCheckIn.emotionId} (${latestCheckIn.score}/10)${
            latestCheckIn.note ? ` - Ghi chú: ${latestCheckIn.note}` : ''
          }`
        : undefined;

    try {
      const response = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          moodContext,
          studentName,
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        detectedEmotion?: string;
        suggestions?: string[];
        isCrisis?: boolean;
        error?: string;
      };

      if (!response.ok) {
        setApiError(data.error ?? 'MoodMate AI đang gặp sự cố kết nối. Bạn thử lại sau ít phút nhé.');
        return;
      }

      if (data.isCrisis) {
        setShowCrisisBanner(true);
      }

      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply ?? 'Mình vẫn đang lắng nghe bạn đây.',
        detectedEmotion: data.detectedEmotion,
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        isCrisis: Boolean(data.isCrisis),
        createdAt: new Date().toISOString(),
      };

      onAppendMessages([aiMsg]);
    } catch {
      setApiError('Không thể kết nối tới máy chủ MoodMate AI. Vui lòng kiểm tra kết nối mạng và thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessageText(input);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Chat Panel */}
      <section className="lg:col-span-8 rounded-3xl glass-card flex flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#EFEAF8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <ResilientImage
              src={GENERATED_IMAGES.aiAvatar}
              alt="Biểu tượng MoodMate AI"
              fallbackTitle="AI"
              className="w-11 h-11 rounded-2xl object-cover border border-[#E8E2F4] shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#1F1B2E] truncate">
                Trợ lý MoodMate AI
              </h1>
              <p className="text-xs text-[#5C5470] line-clamp-2 sm:truncate">
                Lắng nghe dịu dàng · Không phán xét · Không thay thế chuyên gia tâm lý
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClearChat}
            aria-label="Bắt đầu cuộc trò chuyện mới"
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#5C5470] hover:bg-[#F3EFFB] hover:text-[#1F1B2E] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Làm mới</span>
          </button>
        </div>

        {/* Safety Crisis Notice when triggered */}
        {showCrisisBanner && (
          <div
            role="alert"
            className="mx-6 mt-4 rounded-2xl bg-[#FDF2F6] border border-[#F2BED2] p-4 space-y-2"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-[#B83566] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#7A1B42]">
                  Bạn không phải vượt qua cảm giác này một mình
                </p>
                <p className="text-xs text-[#5E243C] leading-relaxed">
                  Hãy liên hệ ngay với cha mẹ, thầy cô chủ nhiệm, phòng tư vấn tâm lý trường hoặc gọi miễn phí 24/7 tới Tổng đài Quốc gia Bảo vệ Trẻ em <strong>111</strong> (hoặc Cấp cứu <strong>115</strong>).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoSupport}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#D1477A] text-white text-xs font-semibold hover:bg-[#B83566] transition-colors"
            >
              Mở trang hỗ trợ khẩn cấp ngay
            </button>
          </div>
        )}

        {/* Messages Thread */}
        <div className="flex-1 p-6 space-y-4 min-h-[380px] max-h-[520px] overflow-y-auto bg-[#FCFBFD]">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#6B4EE6] text-white rounded-br-md'
                      : 'bg-white border border-[#E8E2F4] text-[#1F1B2E] rounded-bl-md'
                  }`}
                >
                  {!isUser && msg.detectedEmotion && (
                    <p className="text-[11px] font-semibold text-[#6B4EE6] mb-1">
                      Cảm nhận: {msg.detectedEmotion}
                    </p>
                  )}
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {!isUser && msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#F0ECF8] space-y-1.5">
                      <p className="text-xs font-semibold text-[#5C5470]">Gợi ý nhẹ nhàng cho bạn:</p>
                      <ol className="list-decimal list-inside space-y-1 text-xs text-[#3C3554]">
                        {msg.suggestions.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[11px] text-[#7A7194] font-mono tabular-nums px-1">
                  {new Date(msg.createdAt).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start">
              <div className="rounded-2xl rounded-bl-md bg-white border border-[#E8E2F4] px-4 py-3 text-sm text-[#5C5470]">
                MoodMate AI đang lắng nghe và suy nghĩ câu trả lời dịu dàng cho bạn...
              </div>
            </div>
          )}

          {apiError && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FDF2F6] border border-[#F6CADB] p-4 text-sm text-[#8F214C]"
            >
              {apiError}
            </div>
          )}
          <div ref={listEndRef} />
        </div>

        {/* Input Composer */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 border-t border-[#EFEAF8] bg-white space-y-3">
          {latestCheckIn && (
            <label className="flex items-center gap-2 text-xs text-[#5C5470] cursor-pointer">
              <input
                type="checkbox"
                checked={shareMoodContext}
                onChange={(e) => setShareMoodContext(e.target.checked)}
                className="w-4 h-4 accent-[#6B4EE6]"
              />
              <span>
                Tự nguyện gửi kèm tâm trạng check-in gần nhất ({EMOTION_MAP[latestCheckIn.emotionId]?.label} ·{' '}
                {latestCheckIn.score}/10)
              </span>
            </label>
          )}

          <div className="flex items-end gap-2.5">
            <label htmlFor="ai-chat-input" className="sr-only">
              Chia sẻ điều bạn đang nghĩ với MoodMate AI
            </label>
            <textarea
              id="ai-chat-input"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessageText(input);
                }
              }}
              placeholder="Bạn muốn tâm sự điều gì với MoodMate hôm nay?"
              className="flex-1 px-4 py-2.5 rounded-2xl border border-[#DFD8F2] bg-[#FAF9FD] text-sm text-[#1F1B2E] focus:bg-white focus:border-[#6B4EE6] resize-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Gửi tin nhắn cho MoodMate AI"
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#6B4EE6] text-white text-sm font-semibold hover:bg-[#583BD1] disabled:opacity-50 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              Gửi
            </button>
          </div>
        </form>
      </section>

      {/* Right Side Helpers */}
      <aside className="lg:col-span-4 space-y-5">
        <section className="rounded-3xl glass-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#1F1B2E]">Gợi ý bắt đầu câu chuyện</h2>
          <div className="space-y-2">
            {AI_QUICK_STARTERS.map((starter) => (
              <button
                key={starter.label}
                type="button"
                disabled={loading}
                onClick={() => void sendMessageText(starter.message)}
                className="w-full text-left px-4 py-3 rounded-2xl bg-[#FAF9FD] border border-[#ECE7F7] hover:border-[#CFC2F4] hover:bg-[#F4F0FF] transition-colors"
              >
                <span className="block text-xs font-semibold text-[#4C2EC2]">{starter.label}</span>
                <span className="block text-xs text-[#5C5470] mt-0.5 line-clamp-2">
                  {starter.message}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-3xl glass-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#1F1B2E]">Hoạt động thư giãn ngay</h2>
          <button
            type="button"
            onClick={onOpenBreathing}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#EEF2FD] text-[#2B51B3] text-sm font-semibold hover:bg-[#E1E9FC] transition-colors flex items-center gap-2.5"
          >
            <Wind className="w-4 h-4 shrink-0" aria-hidden="true" />
            Bài tập hít thở sâu 4-4-4
          </button>
          <button
            type="button"
            onClick={onGoMusic}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F3EFFB] text-[#4C2EC2] text-sm font-semibold hover:bg-[#EAE2FA] transition-colors flex items-center gap-2.5"
          >
            <Music className="w-4 h-4 shrink-0" aria-hidden="true" />
            Nghe nhạc nhẹ & âm thanh mưa
          </button>
          <button
            type="button"
            onClick={onGoSupport}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FDF2F6] text-[#B83566] text-sm font-semibold hover:bg-[#FBE4EE] transition-colors flex items-center gap-2.5"
          >
            <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
            Kết nối người lớn đáng tin cậy
          </button>
        </section>

        <p className="text-xs text-[#5C5470] leading-relaxed px-2">
          Lưu ý an toàn: MoodMate AI là người bạn lắng nghe và gợi ý thư giãn hằng ngày, không đưa ra chẩn đoán y khoa và không thay thế chuyên gia tâm lý.
        </p>
      </aside>
    </div>
  );
}

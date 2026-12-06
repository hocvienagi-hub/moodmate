import {
  ArrowRight,
  BarChart3,
  BookOpen,
  HeartHandshake,
  MessageCircleHeart,
  Music,
  SmilePlus,
  Wind,
} from 'lucide-react';
import type { AppPage, JournalEntry, MoodCheckIn, StudentAccount } from '../types/moodmate';
import { APP_SLOGAN, EMOTION_MAP, GENERATED_IMAGES } from '../utils/constants';
import { computeMoodAnalytics, toLocalDateKey } from '../utils/analytics';
import { ResilientImage } from './ResilientImage';

interface HomePageProps {
  student: StudentAccount;
  checkIns: MoodCheckIn[];
  journals: JournalEntry[];
  onNavigate: (page: AppPage) => void;
  onOpenBreathing: () => void;
}

function getGreetingByHour(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Chào buổi sáng';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export function HomePage({
  student,
  checkIns,
  journals,
  onNavigate,
  onOpenBreathing,
}: HomePageProps) {
  const todayKey = toLocalDateKey(new Date().toISOString());
  const sortedCheckIns = [...checkIns].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const todayCheckIn = sortedCheckIns.find((c) => toLocalDateKey(c.createdAt) === todayKey);
  const latestCheckIn = sortedCheckIns[0];
  const weekStats = computeMoodAnalytics(checkIns, '7d');

  const todayEmotion = todayCheckIn ? EMOTION_MAP[todayCheckIn.emotionId] : null;
  const latestEmotion = latestCheckIn ? EMOTION_MAP[latestCheckIn.emotionId] : null;

  return (
    <div className="space-y-8">
      {/* Hero Banner Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="relative overflow-hidden lg:col-span-7 rounded-3xl hero-aurora-card p-6 sm:p-8 flex flex-col justify-between gap-6">
          {/* Sparkling starlight cluster in hero corner */}
          <div aria-hidden="true" className="pointer-events-none absolute top-4 right-5 flex items-start gap-1.5">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 text-[#A78BFA] starlight-twinkle"
              style={{ filter: 'drop-shadow(0 0 8px rgba(167,139,250,0.85))' }}
            >
              <path
                d="M12 1C12.9 7.2 16.8 11.1 23 12C16.8 12.9 12.9 16.8 12 23C11.1 16.8 7.2 12.9 1 12C7.2 11.1 11.1 7.2 12 1Z"
                fill="currentColor"
              />
            </svg>
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 mt-4 text-[#F472B6] starlight-twinkle"
              style={{ animationDelay: '0.8s', filter: 'drop-shadow(0 0 6px rgba(244,114,182,0.85))' }}
            >
              <path
                d="M12 1C12.9 7.2 16.8 11.1 23 12C16.8 12.9 12.9 16.8 12 23C11.1 16.8 7.2 12.9 1 12C7.2 11.1 11.1 7.2 12 1Z"
                fill="currentColor"
              />
            </svg>
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5 mt-1 text-[#FBBF24] starlight-twinkle"
              style={{ animationDelay: '1.6s', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.9))' }}
            >
              <path
                d="M12 1C12.9 7.2 16.8 11.1 23 12C16.8 12.9 12.9 16.8 12 23C11.1 16.8 7.2 12.9 1 12C7.2 11.1 11.1 7.2 12 1Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="space-y-3 relative z-10">
            <p className="text-sm font-semibold text-brand-luminous inline-block">
              {getGreetingByHour()}, {student.name} · Lớp {student.className}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1B2E] leading-tight">
              Hôm nay tâm trạng của bạn thế nào?
            </h1>
            <p className="text-sm sm:text-base text-[#5C5470] leading-relaxed">
              {APP_SLOGAN}. Dành 1 phút lắng nghe bản thân nhé — mọi cảm xúc của bạn hôm nay đều đáng được trân trọng.
            </p>
          </div>

          {todayCheckIn && todayEmotion ? (
            <div className="relative z-10 rounded-2xl bg-white/80 backdrop-blur-sm border border-[#E6DFFA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3.5">
                <span className="text-3xl" aria-hidden="true">
                  {todayEmotion.emoji}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1F1B2E]">
                    Check-in hôm nay: {todayEmotion.label} ·{' '}
                    <span className="font-mono tabular-nums text-[#6B4EE6]">{todayCheckIn.score}/10</span>
                  </p>
                  <p className="text-xs text-[#5C5470] mt-0.5 line-clamp-1">
                    {todayCheckIn.note || 'Bạn đã ghi nhận cảm xúc cho hôm nay rồi.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('checkin')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#DFD8F2] text-sm font-semibold text-[#4C2EC2] hover:bg-[#FAF9FD] transition-colors whitespace-nowrap shrink-0"
              >
                Check-in thêm
              </button>
            </div>
          ) : (
            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('checkin')}
                className="min-h-[48px] px-6 py-3 rounded-xl btn-luminous text-sm font-semibold flex items-center gap-2 whitespace-nowrap"
              >
                <SmilePlus className="w-4 h-4" aria-hidden="true" />
                Check-in cảm xúc ngay
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-white/85 border border-[#DFD6F8] text-[#4C2EC2] text-sm font-semibold hover:bg-white hover:border-[#C5B3F7] transition-all flex items-center gap-2 whitespace-nowrap shadow-xs"
              >
                <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                Tâm sự với MoodMate AI
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl p-1.5 prismatic-frame">
          <div className="overflow-hidden rounded-[20px] bg-white h-full">
            <ResilientImage
              src={GENERATED_IMAGES.heroCompanion}
              alt="Không gian học tập yên bình của MoodMate"
              fallbackTitle="MoodMate – Góc bình yên của bạn"
              className="w-full h-56 lg:h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Quiet Summary Metrics Strip */}
      <section aria-label="Tổng quan tuần qua" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative overflow-hidden rounded-2xl glass-card p-4 sm:p-5">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#8B5CF6] to-[#C084FC]" />
          <p className="text-xs font-medium text-[#5C5470]">Ngày đã check-in (7 ngày)</p>
          <p className="mt-2 text-2xl font-bold text-[#1F1B2E] font-mono tabular-nums">
            {weekStats.uniqueCheckInDays} <span className="text-sm font-sans font-normal text-[#5C5470]">ngày</span>
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl glass-card p-4 sm:p-5">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#EC4899] to-[#F59E0B]" />
          <p className="text-xs font-medium text-[#5C5470]">Điểm tâm trạng trung bình</p>
          <p className="mt-2 text-2xl font-bold text-brand-luminous font-mono tabular-nums inline-block">
            {weekStats.averageScore > 0 ? `${weekStats.averageScore}/10` : '—'}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl glass-card p-4 sm:p-5">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F472B6] to-[#A78BFA]" />
          <p className="text-xs font-medium text-[#5C5470]">Cảm xúc gần nhất</p>
          <p className="mt-2 text-lg font-bold text-[#1F1B2E] truncate">
            {latestEmotion ? `${latestEmotion.emoji} ${latestEmotion.label}` : 'Chưa ghi nhận'}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl glass-card p-4 sm:p-5">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#60A5FA] to-[#818CF8]" />
          <p className="text-xs font-medium text-[#5C5470]">Trang nhật ký đã lưu</p>
          <p className="mt-2 text-2xl font-bold text-[#1F1B2E] font-mono tabular-nums">
            {journals.length} <span className="text-sm font-sans font-normal text-[#5C5470]">bài</span>
          </p>
        </div>
      </section>

      {/* Primary Spaces Grid */}
      <section aria-labelledby="home-spaces-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="home-spaces-heading" className="text-xl font-bold text-[#1F1B2E]">
            Bạn muốn làm gì lúc này?
          </h2>
          <button
            type="button"
            onClick={onOpenBreathing}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EEF2FD] text-[#2E54B3] text-xs sm:text-sm font-semibold hover:bg-[#E1E9FC] transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Wind className="w-4 h-4" aria-hidden="true" />
            Thở chậm 1 phút
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('checkin')}
            className="text-left rounded-2xl glass-card-interactive p-4 sm:p-5 group grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 sm:block"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7C5CFA] to-[#B06AF9] text-white flex items-center justify-center row-span-2 sm:mb-4 shadow-[0_8px_18px_-6px_rgba(124,92,250,0.65)]">
              <SmilePlus className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1F1B2E] flex items-center justify-between gap-2">
              Check-in cảm xúc
              <ArrowRight className="w-4 h-4 text-[#6B4EE6] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </h3>
            <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-[#5C5470] leading-relaxed">
              Chọn 1 trong 8 trạng thái cảm xúc, chấm điểm 1–10 và lưu ghi chú ngắn theo ngày giờ.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="text-left rounded-2xl glass-card-interactive p-4 sm:p-5 group grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 sm:block"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white flex items-center justify-center row-span-2 sm:mb-4 shadow-[0_8px_18px_-6px_rgba(236,72,153,0.6)]">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1F1B2E] flex items-center justify-between gap-2">
              Nhật ký của tôi
              <ArrowRight className="w-4 h-4 text-[#C23F72] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </h3>
            <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-[#5C5470] leading-relaxed">
              Viết tự do với các câu hỏi gợi ý dịu dàng, xem lại theo lịch và giữ riêng tư tuyệt đối.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai')}
            className="text-left rounded-2xl glass-card-interactive p-4 sm:p-5 group grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 sm:block"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#4F6AF5] to-[#7C5CFA] text-white flex items-center justify-center row-span-2 sm:mb-4 shadow-[0_8px_18px_-6px_rgba(79,106,245,0.62)]">
              <MessageCircleHeart className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1F1B2E] flex items-center justify-between gap-2">
              Trợ lý MoodMate AI
              <ArrowRight className="w-4 h-4 text-[#355CC7] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </h3>
            <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-[#5C5470] leading-relaxed">
              Chia sẻ áp lực học tập hay chuyện bạn bè để nhận lời động viên và gợi ý thư giãn phù hợp.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('music')}
            className="text-left rounded-2xl glass-card-interactive p-4 sm:p-5 group grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 sm:block"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#9333EA] to-[#EC4899] text-white flex items-center justify-center row-span-2 sm:mb-4 shadow-[0_8px_18px_-6px_rgba(147,51,234,0.6)]">
              <Music className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1F1B2E] flex items-center justify-between gap-2">
              Góc âm nhạc yêu thích
              <ArrowRight className="w-4 h-4 text-[#7A49D9] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </h3>
            <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-[#5C5470] leading-relaxed">
              Tải lên bài hát MP3/WAV của riêng bạn, tạo playlist cá nhân và nghe nhạc thư giãn.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('stats')}
            className="text-left rounded-2xl glass-card-interactive p-4 sm:p-5 group grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 sm:block"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#6366F1] text-white flex items-center justify-center row-span-2 sm:mb-4 shadow-[0_8px_18px_-6px_rgba(99,102,241,0.58)]">
              <BarChart3 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1F1B2E] flex items-center justify-between gap-2">
              Hành trình cảm xúc
              <ArrowRight className="w-4 h-4 text-[#355CC7] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </h3>
            <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-[#5C5470] leading-relaxed">
              Xem biểu đồ tâm trạng theo tuần, tháng và khám phá những điều giúp bạn vui hơn.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="text-left rounded-2xl bg-gradient-to-br from-[#FFF2F8]/95 via-[#FFF6FA]/92 to-[#FEF3E6]/90 backdrop-blur-md border border-[#F6C8DC] p-4 sm:p-5 grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 sm:block shadow-[0_12px_28px_-12px_rgba(236,72,153,0.26)] hover:-translate-y-1 hover:border-[#EA95BB] hover:shadow-[0_18px_36px_-12px_rgba(236,72,153,0.36)] transition-all group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#E11D74] to-[#FB7185] text-white flex items-center justify-center row-span-2 sm:mb-4 shadow-[0_8px_18px_-6px_rgba(225,29,116,0.55)]">
              <HeartHandshake className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1F1B2E] flex items-center justify-between gap-2">
              Bạn không đơn độc
              <ArrowRight className="w-4 h-4 text-[#D1477A] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </h3>
            <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-[#5C5470] leading-relaxed">
              Kết nối thầy cô chủ nhiệm, phòng tư vấn tâm lý học đường hoặc người thân đáng tin cậy.
            </p>
          </button>
        </div>
      </section>

      {/* Recent Check-in History Preview */}
      {sortedCheckIns.length > 0 && (
        <section aria-labelledby="recent-checkins-heading" className="rounded-3xl glass-card p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 id="recent-checkins-heading" className="text-lg font-bold text-[#1F1B2E]">
              Nhịp cảm xúc gần đây
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="text-sm font-semibold text-[#6B4EE6] hover:underline whitespace-nowrap"
            >
              Xem biểu đồ chi tiết
            </button>
          </div>
          <div className="divide-y divide-[#F0ECF8]">
            {sortedCheckIns.slice(0, 3).map((item) => {
              const emotion = EMOTION_MAP[item.emotionId];
              const dt = new Date(item.createdAt);
              const dateLabel = dt.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div key={item.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="text-2xl leading-none mt-0.5" aria-hidden="true">
                      {emotion?.emoji ?? '🙂'}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F1B2E]">
                        {emotion?.label ?? item.emotionId}{' '}
                        <span className="font-normal text-[#5C5470]">·</span>{' '}
                        <span className="font-mono tabular-nums text-[#6B4EE6]">{item.score}/10</span>
                      </p>
                      <p className="text-sm text-[#5C5470] mt-0.5 line-clamp-1">
                        {item.note || 'Không có ghi chú thêm'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#5C5470] font-mono tabular-nums whitespace-nowrap shrink-0">
                    {dateLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

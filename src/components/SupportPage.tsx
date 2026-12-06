import { useState } from 'react';
import {
  Check,
  Copy,
  HeartHandshake,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wind,
  X,
} from 'lucide-react';
import type { TrustedContact } from '../types/moodmate';
import { EMERGENCY_HOTLINES, GENERATED_IMAGES } from '../utils/constants';
import { ResilientImage } from './ResilientImage';

interface SupportPageProps {
  trustedContacts: TrustedContact[];
  onOpenBreathing: () => void;
  onGoProfile: () => void;
}

const CONVERSATION_STARTERS = [
  {
    title: 'Gửi giáo viên chủ nhiệm',
    text: 'Thưa thầy/cô, dạo này em đang thấy hơi áp lực về việc học và tâm trạng chưa được ổn lắm. Em có thể xin gặp riêng thầy/cô ít phút sau giờ học để chia sẻ được không ạ?',
  },
  {
    title: 'Gửi phòng tư vấn tâm lý học đường',
    text: 'Chào thầy/cô phòng tư vấn tâm lý ạ. Em muốn đặt lịch trò chuyện riêng vì dạo gần đây em hay lo lắng và khó tập trung. Mong thầy/cô hỗ trợ em ạ.',
  },
  {
    title: 'Mở lời với cha mẹ hoặc người thân',
    text: 'Bố/mẹ ơi, hôm nay con cảm thấy hơi mệt và áp lực. Con chưa cần giải pháp ngay đâu, con chỉ muốn có người lắng nghe con nói chuyện một lát thôi ạ.',
  },
];

export function SupportPage({
  trustedContacts,
  onOpenBreathing,
  onGoProfile,
}: SupportPageProps) {
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleCopyStarter = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      // Fallback silent
    }
  };

  return (
    <div className="space-y-8">
      {/* Warm Hero Banner + Prominent "Tôi cần được giúp đỡ" CTA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl glass-card p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#C23F72]">Bạn không đơn độc</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1B2E] leading-tight">
              Khi lòng quá nặng, tìm người lắng nghe là một điều rất dũng cảm
            </h1>
            <p className="text-sm sm:text-base text-[#5C5470] leading-relaxed">
              Dù bạn đang căng thẳng vì học tập, buồn bã hay cảm thấy quá tải, luôn có thầy cô, gia đình và những người lớn đáng tin cậy sẵn sàng ở bên cạnh bạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setHelpModalOpen(true)}
              className="min-h-[52px] px-7 py-3 rounded-2xl bg-[#D1477A] text-white text-base font-bold hover:bg-[#B83566] transition-colors flex items-center gap-2.5 shadow-sm"
            >
              <HeartHandshake className="w-5 h-5" aria-hidden="true" />
              Tôi cần được giúp đỡ
            </button>

            <button
              type="button"
              onClick={onOpenBreathing}
              className="min-h-[52px] px-5 py-3 rounded-2xl bg-[#EEF2FD] text-[#2B51B3] text-sm font-semibold hover:bg-[#E1E9FC] transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Wind className="w-4 h-4" aria-hidden="true" />
              Thở chậm để bình tĩnh lại
            </button>
          </div>

          <p className="text-xs text-[#5C5470] flex items-start gap-2 pt-2 border-t border-[#F0ECF8]">
            <ShieldCheck className="w-4 h-4 text-[#6B4EE6] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Cam kết bảo mật:</strong> MoodMate không bao giờ tự động gửi nhật ký hay dữ liệu cảm xúc của bạn cho bất kỳ ai. Mọi sự chia sẻ chỉ diễn ra khi chính bạn chủ động lựa chọn.
            </span>
          </p>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-3xl border border-[#E8E2F4] bg-white">
          <ResilientImage
            src={GENERATED_IMAGES.supportWarmth}
            alt="Hai bàn tay nâng niu chiếc đèn lồng ấm áp tượng trưng cho sự đồng hành"
            fallbackTitle="Bạn luôn có người đồng hành"
            className="w-full h-56 lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Trusted People Directory */}
      <section aria-labelledby="trusted-contacts-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 id="trusted-contacts-heading" className="text-xl font-bold text-[#1F1B2E]">
            Những người đáng tin cậy quanh bạn
          </h2>
          <button
            type="button"
            onClick={onGoProfile}
            className="text-sm font-semibold text-[#6B4EE6] hover:underline self-start sm:self-auto"
          >
            Cập nhật thông tin liên hệ của riêng bạn
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {trustedContacts.map((contact) => (
            <article
              key={contact.id}
              className="rounded-3xl glass-card p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#6B4EE6]">{contact.roleLabel}</p>
                <h3 className="text-base font-bold text-[#1F1B2E]">{contact.name}</h3>
                <p className="text-sm text-[#3F3954]">{contact.phoneOrContact}</p>
                <p className="text-xs text-[#5C5470]">{contact.availability}</p>
              </div>
              <p className="text-xs text-[#5C5470] pt-3 border-t border-[#F0ECF8] leading-relaxed">
                {contact.note}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Conversation Starters ("Cách mở lời khi ngại nói") */}
      <section aria-labelledby="starters-heading" className="rounded-3xl glass-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 id="starters-heading" className="text-lg font-bold text-[#1F1B2E]">
            Mẫu tin nhắn mở lời khi bạn thấy khó nói
          </h2>
          <p className="text-sm text-[#5C5470] mt-1">
            Bạn có thể sao chép và tự tay gửi cho người mình tin tưởng — hoàn toàn theo sự chủ động của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CONVERSATION_STARTERS.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-2xl bg-[#FAF9FD] border border-[#ECE7F7] p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#1F1B2E]">{item.title}</h3>
                <p className="text-xs text-[#3F3954] leading-relaxed">“{item.text}”</p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyStarter(item.text, idx)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DFD8F2] text-xs font-semibold text-[#4C2EC2] hover:bg-[#F3EFFB] transition-colors flex items-center justify-center gap-1.5"
              >
                {copiedIdx === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Đã sao chép mẫu tin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Sao chép lời nhắn
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Emergency Hotlines */}
      <section aria-labelledby="hotlines-heading" className="rounded-3xl bg-[#FDF5F8] border border-[#F3D1DF] p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <PhoneCall className="w-5 h-5 text-[#B83566] shrink-0 mt-1" aria-hidden="true" />
          <div>
            <h2 id="hotlines-heading" className="text-lg font-bold text-[#1F1B2E]">
              Hỗ trợ khẩn cấp & Tổng đài miễn phí
            </h2>
            <p className="text-sm text-[#5C5470] mt-0.5">
              Nếu bạn hoặc bạn bè đang gặp nguy hiểm, quá tải tột độ hoặc có ý định tự làm hại bản thân, hãy gọi ngay cho người lớn đáng tin cậy hoặc các số hỗ trợ khẩn cấp dưới đây:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EMERGENCY_HOTLINES.map((hotline) => (
            <div key={hotline.number} className="rounded-2xl bg-white border border-[#F3D9E4] p-4 space-y-2">
              <p className="text-sm font-bold text-[#1F1B2E]">{hotline.name}</p>
              <a
                href={`tel:${hotline.number.replace(/\s+/g, '')}`}
                className="inline-block text-xl font-extrabold text-[#B83566] font-mono tabular-nums hover:underline"
              >
                {hotline.number}
              </a>
              <p className="text-xs text-[#5C5470] leading-relaxed">{hotline.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prominent "Tôi cần được giúp đỡ" Interactive Modal */}
      {helpModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B2E]/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
        >
          <div className="w-full max-w-lg rounded-3xl glass-card p-6 sm:p-8 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="help-modal-title" className="text-xl font-extrabold text-[#1F1B2E]">
                  Mình ở đây cùng bạn — hãy chọn bước nhẹ nhất lúc này
                </h2>
                <p className="mt-1 text-sm text-[#5C5470]">
                  Bạn không cần phải giải quyết tất cả ngay bây giờ. Chỉ cần thực hiện 1 bước nhỏ thôi nhé.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                aria-label="Đóng hộp thoại hỗ trợ"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5C5470] hover:bg-[#F3EFFB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl bg-[#FDF2F6] border border-[#F3CBD9] p-4 space-y-2">
                <p className="text-sm font-bold text-[#8E1F4A] flex items-center gap-2">
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  Nếu bạn đang cảm thấy không an toàn lúc này
                </p>
                <p className="text-xs text-[#5E243C] leading-relaxed">
                  Hãy gọi ngay <strong>111</strong> (Tổng đài Quốc gia Bảo vệ Trẻ em, miễn phí 24/7), <strong>115</strong> (Cấp cứu), hoặc gõ cửa phòng cha mẹ / tìm ngay thầy cô gần nhất.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="tel:111"
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#D1477A] text-white text-xs font-bold hover:bg-[#B83566] inline-flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    Gọi Tổng đài 111
                  </a>
                  <a
                    href="tel:115"
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#E7B5C8] text-[#8E1F4A] text-xs font-bold hover:bg-[#FFF7FA] inline-flex items-center gap-1.5"
                  >
                    Gọi Cấp cứu 115
                  </a>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F6F3FD] p-4 space-y-2">
                <p className="text-sm font-bold text-[#1F1B2E] flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#6B4EE6]" aria-hidden="true" />
                  Trò chuyện với người lớn đáng tin cậy
                </p>
                <ul className="text-xs text-[#3F3954] space-y-1.5">
                  {trustedContacts.map((c) => (
                    <li key={c.id}>
                      <strong>{c.roleLabel}:</strong> {c.name} ({c.phoneOrContact})
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#EEF2FD] p-4 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#2B51B3] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs text-[#2B4380] leading-relaxed">
                    Thử hít thở chậm 1 phút để làm dịu cơ thể trước khi nhắn cho người thân nhé.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHelpModalOpen(false);
                    onOpenBreathing();
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white text-[#2B51B3] text-xs font-semibold hover:bg-[#FAF9FD] whitespace-nowrap shrink-0"
                >
                  Thở 4-4-4
                </button>
              </div>
            </div>

            <p className="text-xs text-[#5C5470]">
              Không có dữ liệu nào của bạn được tự động gửi đi khi bạn bấm nút này.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

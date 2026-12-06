import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Wind, X } from 'lucide-react';

interface BreathingGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const PHASES = [
  { label: 'Hít vào thật chậm bằng mũi', seconds: 4, scale: 'scale-110', tint: 'bg-[#E9E1FC]' },
  { label: 'Giữ nhẹ hơi thở trong lồng ngực', seconds: 4, scale: 'scale-110', tint: 'bg-[#E3ECFD]' },
  { label: 'Thở ra êm ái qua miệng', seconds: 4, scale: 'scale-90', tint: 'bg-[#FBE7F0]' },
  { label: 'Thả lỏng đôi vai một chút', seconds: 2, scale: 'scale-90', tint: 'bg-[#F3EFFB]' },
] as const;

export function BreathingGuideModal({ open, onClose }: BreathingGuideModalProps) {
  const [running, setRunning] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [remaining, setRemaining] = useState<number>(PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!open) return;
    setRunning(true);
    setPhaseIdx(0);
    setRemaining(PHASES[0].seconds);
    setCycles(0);
  }, [open]);

  useEffect(() => {
    if (!open || !running) return;
    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((currentIdx) => {
          const nextIdx = (currentIdx + 1) % PHASES.length;
          if (nextIdx === 0) {
            setCycles((c) => c + 1);
          }
          setRemaining(PHASES[nextIdx].seconds);
          return nextIdx;
        });
        return prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, running]);

  if (!open) return null;

  const phase = PHASES[phaseIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B2E]/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="breathing-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E8E2F4] p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="breathing-modal-title" className="text-xl font-bold text-[#1F1B2E]">
              Thở chậm cùng MoodMate
            </h2>
            <p className="mt-1 text-sm text-[#5C5470]">
              Nhịp thở 4-4-4 giúp làm dịu nhịp tim và giảm áp lực nhanh chóng.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài tập hít thở"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5C5470] hover:bg-[#F3EFFB] hover:text-[#1F1B2E] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-8 flex flex-col items-center justify-center">
          <div
            className={`w-44 h-44 rounded-full flex flex-col items-center justify-center border border-[#DDD4F6] transition-transform duration-1000 ease-out ${phase.scale} ${phase.tint}`}
          >
            <Wind className="w-6 h-6 text-[#6B4EE6] mb-1" aria-hidden="true" />
            <span className="text-4xl font-bold text-[#1F1B2E] font-mono tabular-nums">
              {remaining}s
            </span>
            <span className="mt-1 text-xs font-medium text-[#5C5470] tabular-nums">
              Chu kỳ {cycles + 1}
            </span>
          </div>
          <p className="mt-6 text-center text-base font-semibold text-[#1F1B2E]">
            {phase.label}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#6B4EE6] text-white text-sm font-semibold hover:bg-[#583BD1] transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Tạm dừng' : 'Tiếp tục'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPhaseIdx(0);
              setRemaining(PHASES[0].seconds);
              setCycles(0);
              setRunning(true);
            }}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2DAF5] text-[#1F1B2E] text-sm font-medium hover:bg-[#F3EFFB] transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Làm lại
          </button>
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SmilePlus, TrendingDown, TrendingUp } from 'lucide-react';
import type { MoodCheckIn, StatsRange } from '../types/moodmate';
import { computeMoodAnalytics } from '../utils/analytics';
import { EMOTION_MAP } from '../utils/constants';

interface StatsPageProps {
  checkIns: MoodCheckIn[];
  onGoCheckIn: () => void;
}

export function StatsPage({ checkIns, onGoCheckIn }: StatsPageProps) {
  const [range, setRange] = useState<StatsRange>('7d');

  const summary = useMemo(() => computeMoodAnalytics(checkIns, range), [checkIns, range]);

  const recentNotes = useMemo(() => {
    return [...checkIns]
      .filter((c) => c.note.trim().length > 0)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [checkIns]);

  return (
    <div className="space-y-8">
      {/* Header + Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1F1B2E]">Hành trình cảm xúc</h1>
          <p className="mt-1 text-sm text-[#5C5470]">
            Nhìn lại nhịp cảm xúc theo thời gian để hiểu bản thân hơn và nhận ra điều gì giúp bạn thấy dễ chịu.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3EFFB] self-start sm:self-auto">
          {(
            [
              { id: '7d', label: '7 ngày qua' },
              { id: '30d', label: '30 ngày qua' },
              { id: 'all', label: 'Tất cả' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRange(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                range === tab.id
                  ? 'bg-white text-[#1F1B2E] shadow-xs'
                  : 'text-[#5C5470] hover:text-[#1F1B2E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {summary.totalCheckIns === 0 ? (
        <section className="rounded-3xl glass-card p-10 text-center space-y-4">
          <SmilePlus className="w-10 h-10 text-[#6B4EE6] mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#1F1B2E]">Chưa có dữ liệu trong khoảng thời gian này</h2>
            <p className="text-sm text-[#5C5470] max-w-md mx-auto">
              Hãy check-in cảm xúc hôm nay để bắt đầu vẽ nên biểu đồ hành trình tinh thần của riêng bạn.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoCheckIn}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#6B4EE6] text-white text-sm font-semibold hover:bg-[#583BD1] transition-colors"
          >
            Check-in cảm xúc ngay
          </button>
        </section>
      ) : (
        <>
          {/* 4 KPI Summary Cards */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-[#E8E2F4] p-5">
              <p className="text-xs font-medium text-[#5C5470]">Số ngày đã check-in</p>
              <p className="mt-2 text-2xl font-bold text-[#1F1B2E] font-mono tabular-nums">
                {summary.uniqueCheckInDays}{' '}
                <span className="text-sm font-sans font-normal text-[#5C5470]">ngày</span>
              </p>
              <p className="mt-1 text-xs text-[#5C5470] font-mono tabular-nums">
                Tổng {summary.totalCheckIns} lượt ghi
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8E2F4] p-5">
              <p className="text-xs font-medium text-[#5C5470]">Điểm tâm trạng trung bình</p>
              <p className="mt-2 text-2xl font-bold text-[#6B4EE6] font-mono tabular-nums">
                {summary.averageScore}/10
              </p>
              <p className="mt-1 text-xs text-[#5C5470] flex items-center gap-1">
                {summary.scoreTrendDelta >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5 text-[#2E7D5B]" aria-hidden="true" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5 text-[#C75A3A]" aria-hidden="true" />
                )}
                <span className="font-mono tabular-nums">
                  {summary.scoreTrendDelta >= 0 ? '+' : ''}
                  {summary.scoreTrendDelta}
                </span>{' '}
                so với đầu kỳ
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8E2F4] p-5">
              <p className="text-xs font-medium text-[#5C5470]">Cảm xúc xuất hiện nhiều nhất</p>
              <p className="mt-2 text-lg font-bold text-[#1F1B2E] truncate">
                {summary.mostFrequentEmotion
                  ? `${summary.mostFrequentEmotion.emoji} ${summary.mostFrequentEmotion.label}`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-[#5C5470] font-mono tabular-nums">
                {summary.mostFrequentEmotion
                  ? `${summary.mostFrequentEmotion.count} lần (${summary.mostFrequentEmotion.percentage}%)`
                  : ''}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8E2F4] p-5">
              <p className="text-xs font-medium text-[#5C5470]">Yếu tố nhắc tới nhiều nhất</p>
              <p className="mt-2 text-base font-bold text-[#1F1B2E] truncate">
                {summary.topFactors[0]?.factor ?? 'Chưa gắn yếu tố'}
              </p>
              <p className="mt-1 text-xs text-[#5C5470] font-mono tabular-nums">
                {summary.topFactors[0]
                  ? `Điểm TB ${summary.topFactors[0].avgScore}/10`
                  : 'Tự nguyện chọn khi check-in'}
              </p>
            </div>
          </section>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Mood Score Trajectory Chart */}
            <section className="lg:col-span-7 rounded-3xl glass-card p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#1F1B2E]">
                  Biến đổi điểm tâm trạng theo ngày
                </h2>
                <p className="text-xs text-[#5C5470] mt-0.5">
                  Thang điểm từ 1 đến 10 theo từng ngày bạn đã check-in
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={summary.dailySeries} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="moodAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6B4EE6" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#6B4EE6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF8" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#5C5470' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[1, 10]} ticks={[1, 3, 5, 7, 10]} tick={{ fontSize: 12, fill: '#5C5470' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E8E2F4',
                        borderRadius: '14px',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [`${val}/10`, 'Điểm tâm trạng']}
                      labelFormatter={(label) => `Ngày ${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="avgScore"
                      stroke="#6B4EE6"
                      strokeWidth={2.5}
                      fill="url(#moodAreaGrad)"
                      isAnimationActive={false}
                      activeDot={{ r: 5, fill: '#6B4EE6', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Emotion Distribution Chart */}
            <section className="lg:col-span-5 rounded-3xl glass-card p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#1F1B2E]">Tần suất các cảm xúc</h2>
                <p className="text-xs text-[#5C5470] mt-0.5">
                  Số lần bạn ghi nhận từng trạng thái cảm xúc
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={summary.emotionBreakdown}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF8" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#5C5470' }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={86}
                      tick={{ fontSize: 12, fill: '#1F1B2E' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E8E2F4',
                        borderRadius: '14px',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [`${val} lần`, 'Số lượt']}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={20} isAnimationActive={false}>
                      {summary.emotionBreakdown.map((item) => (
                        <Cell key={item.emotionId} fill={item.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Mood Factors + Voluntary Notes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-6 rounded-3xl glass-card p-6 space-y-4">
              <h2 className="text-base font-bold text-[#1F1B2E]">
                Yếu tố ảnh hưởng đến tâm trạng
              </h2>
              {summary.topFactors.length === 0 ? (
                <p className="text-sm text-[#5C5470]">
                  Khi check-in, bạn có thể tự nguyện chọn các yếu tố như Học tập, Bạn bè, Giấc ngủ để xem chúng tác động ra sao đến tâm trạng nhé.
                </p>
              ) : (
                <div className="divide-y divide-[#F0ECF8]">
                  {summary.topFactors.map((item) => (
                    <div key={item.factor} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[#1F1B2E]">{item.factor}</p>
                        <p className="text-xs text-[#5C5470] font-mono tabular-nums">
                          Xuất hiện {item.count} lần
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#6B4EE6] font-mono tabular-nums">
                        TB {item.avgScore}/10
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="lg:col-span-6 rounded-3xl glass-card p-6 space-y-4">
              <h2 className="text-base font-bold text-[#1F1B2E]">
                Ghi chú gần đây bạn đã lưu
              </h2>
              {recentNotes.length === 0 ? (
                <p className="text-sm text-[#5C5470]">Chưa có ghi chú nào đi kèm các lượt check-in.</p>
              ) : (
                <div className="divide-y divide-[#F0ECF8]">
                  {recentNotes.map((item) => {
                    const em = EMOTION_MAP[item.emotionId];
                    return (
                      <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <p className="text-xs text-[#5C5470] font-mono tabular-nums">
                          {em?.emoji} {em?.label} · {item.score}/10 ·{' '}
                          {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                        </p>
                        <p className="text-sm text-[#1F1B2E] leading-relaxed">{item.note}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

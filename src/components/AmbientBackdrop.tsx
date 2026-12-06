import { useEffect, useState } from 'react';

/**
 * Radiant pastel aurora, twinkling starlight constellation, soft fairy-light bokeh,
 * occasional shooting stars, and gentle interactive stardust sparkles on click.
 * Strictly decorative (aria-hidden, pointer-events-none) and honors prefers-reduced-motion.
 */
const STAR_POINTS: Array<{
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
  color: string;
  glow: string;
}> = [
  { top: '6%', left: '14%', size: 18, delay: '0s', duration: '3.6s', color: '#A78BFA', glow: 'rgba(167,139,250,0.8)' },
  { top: '11%', left: '34%', size: 12, delay: '1.3s', duration: '4.1s', color: '#FBBF24', glow: 'rgba(251,191,36,0.8)' },
  { top: '8%', left: '62%', size: 15, delay: '0.5s', duration: '3.9s', color: '#F472B6', glow: 'rgba(244,114,182,0.85)' },
  { top: '14%', left: '84%', size: 20, delay: '1.8s', duration: '4.4s', color: '#C084FC', glow: 'rgba(192,132,252,0.85)' },
  { top: '22%', left: '93%', size: 14, delay: '2.4s', duration: '3.5s', color: '#60A5FA', glow: 'rgba(96,165,250,0.85)' },
  { top: '27%', left: '6%', size: 16, delay: '0.8s', duration: '4.2s', color: '#F472B6', glow: 'rgba(244,114,182,0.8)' },
  { top: '31%', left: '48%', size: 13, delay: '2.1s', duration: '4.6s', color: '#F59E0B', glow: 'rgba(245,158,11,0.75)' },
  { top: '39%', left: '76%', size: 17, delay: '0.3s', duration: '3.8s', color: '#818CF8', glow: 'rgba(129,140,248,0.85)' },
  { top: '46%', left: '11%', size: 14, delay: '1.5s', duration: '4.5s', color: '#FBBF24', glow: 'rgba(251,191,36,0.8)' },
  { top: '53%', left: '92%', size: 19, delay: '0.9s', duration: '3.7s', color: '#EC4899', glow: 'rgba(236,72,153,0.85)' },
  { top: '62%', left: '25%', size: 13, delay: '2.6s', duration: '4.3s', color: '#A78BFA', glow: 'rgba(167,139,250,0.8)' },
  { top: '68%', left: '81%', size: 16, delay: '1.2s', duration: '3.9s', color: '#38BDF8', glow: 'rgba(56,189,248,0.8)' },
  { top: '74%', left: '9%', size: 18, delay: '0.4s', duration: '4.0s', color: '#C084FC', glow: 'rgba(192,132,252,0.85)' },
  { top: '81%', left: '43%', size: 14, delay: '2.0s', duration: '4.7s', color: '#F472B6', glow: 'rgba(244,114,182,0.8)' },
  { top: '86%', left: '68%', size: 17, delay: '0.7s', duration: '3.6s', color: '#FBBF24', glow: 'rgba(251,191,36,0.85)' },
  { top: '91%', left: '89%', size: 15, delay: '1.9s', duration: '4.2s', color: '#818CF8', glow: 'rgba(129,140,248,0.85)' },
];

const BOKEH_DOTS: Array<{
  top: string;
  left: string;
  size: number;
  color: string;
  delay: string;
  duration: string;
}> = [
  { top: '18%', left: '24%', size: 22, color: 'rgba(251, 191, 36, 0.36)', delay: '0s', duration: '7.5s' },
  { top: '24%', left: '72%', size: 28, color: 'rgba(244, 114, 182, 0.32)', delay: '1.6s', duration: '8.4s' },
  { top: '52%', left: '16%', size: 26, color: 'rgba(167, 139, 250, 0.34)', delay: '2.8s', duration: '9.0s' },
  { top: '65%', left: '64%', size: 24, color: 'rgba(96, 165, 250, 0.34)', delay: '0.9s', duration: '8.0s' },
  { top: '79%', left: '32%', size: 20, color: 'rgba(249, 168, 212, 0.38)', delay: '3.4s', duration: '7.2s' },
  { top: '40%', left: '88%', size: 24, color: 'rgba(253, 224, 71, 0.32)', delay: '2.1s', duration: '8.6s' },
];

interface ClickSparkle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
}

const SPARKLE_COLORS = ['#A78BFA', '#F472B6', '#FBBF24', '#60A5FA', '#E879F9'];

export function AmbientBackdrop() {
  const [sparkles, setSparkles] = useState<ClickSparkle[]>([]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let idSeq = 1;
    const handlePointerDown = (e: PointerEvent) => {
      const batch: ClickSparkle[] = Array.from({ length: 5 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 5 + (Math.random() - 0.5) * 0.5;
        const dist = 20 + Math.random() * 26;
        return {
          id: idSeq++,
          x: e.clientX,
          y: e.clientY,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 8,
          color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
          size: 9 + Math.round(Math.random() * 6),
        };
      });

      setSparkles((prev) => [...prev.slice(-18), ...batch]);
      const batchIds = new Set(batch.map((b) => b.id));
      window.setTimeout(() => {
        setSparkles((prev) => prev.filter((item) => !batchIds.has(item.id)));
      }, 650);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      >
        {/* Radiant iridescent pastel sky canvas */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 10% 6%, rgba(196, 181, 253, 0.72) 0%, transparent 58%), radial-gradient(ellipse 75% 60% at 90% 8%, rgba(251, 182, 224, 0.68) 0%, transparent 56%), radial-gradient(ellipse 65% 50% at 52% 18%, rgba(254, 240, 138, 0.38) 0%, transparent 52%), radial-gradient(ellipse 75% 60% at 85% 90%, rgba(147, 197, 253, 0.64) 0%, transparent 58%), radial-gradient(ellipse 70% 55% at 12% 88%, rgba(233, 213, 255, 0.64) 0%, transparent 55%), #F8F4FF',
          }}
        />

        {/* Flowing radiant aurora clouds */}
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
        <div className="aurora-orb aurora-orb-3" />
        <div className="aurora-orb aurora-orb-4 hidden sm:block" />


        {/* Soft floating fairy-light bokeh orbs */}
        {BOKEH_DOTS.map((dot, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bokeh-float"
            style={{
              top: dot.top,
              left: dot.left,
              width: `${dot.size}px`,
              height: `${dot.size}px`,
              background: `radial-gradient(circle, ${dot.color} 0%, transparent 72%)`,
              animationDelay: dot.delay,
              animationDuration: dot.duration,
            }}
          />
        ))}

        {/* Twinkling 4-point diamond starlight constellation */}
        {STAR_POINTS.filter((_, i) => i % 2 === 0).map((star, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            width={star.size}
            height={star.size}
            className="absolute starlight-twinkle ambient-star"
            style={{
              top: star.top,
              left: star.left,
              animationDelay: star.delay,
              animationDuration: star.duration,
              filter: `drop-shadow(0 0 4px ${star.glow})`,
            }}
          >
            <path
              d="M12 1C12.9 7.2 16.8 11.1 23 12C16.8 12.9 12.9 16.8 12 23C11.1 16.8 7.2 12.9 1 12C7.2 11.1 11.1 7.2 12 1Z"
              fill={star.color}
              fillOpacity="0.55"
            />
          </svg>
        ))}
      </div>

      {/* Gentle interactive click stardust bursts above UI (pointer-events-none) */}
      {sparkles.length > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none overflow-hidden select-none"
        >
          {sparkles.map((sp) => (
            <svg
              key={sp.id}
              viewBox="0 0 24 24"
              width={sp.size}
              height={sp.size}
              className="absolute click-sparkle"
              style={
                {
                  left: `${sp.x}px`,
                  top: `${sp.y}px`,
                  '--dx': `${sp.dx}px`,
                  '--dy': `${sp.dy}px`,
                  filter: `drop-shadow(0 0 5px ${sp.color})`,
                } as React.CSSProperties
              }
            >
              <path
                d="M12 1C12.9 7.2 16.8 11.1 23 12C16.8 12.9 12.9 16.8 12 23C11.1 16.8 7.2 12.9 1 12C7.2 11.1 11.1 7.2 12 1Z"
                fill={sp.color}
              />
            </svg>
          ))}
        </div>
      )}
    </>
  );
}

import React, { useEffect, useState } from 'react';
import logoImg from '../assets/logo.png';

interface LoadingStateProps {
  message?: string;
  subtext?: string;
  variant?: 'default' | 'chart' | 'alerts';
}

const ROTATING_SUBS = [
  'Synthesizing digital elevation & terrain hydrology meshes...',
  'Interrogating Open-Meteo & Doppler precipitation sensors...',
  'Cross-referencing mobility needs & wheelchair accessibility...',
  'Validating road inundation models & shelter readiness...',
];

const CHART_BAR_HEIGHTS = ['42%', '68%', '54%', '82%', '46%', '74%', '60%', '88%', '52%', '64%'];

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Synchronizing Disaster Telemetry...',
  subtext,
  variant = 'default',
}) => {
  const [subIndex, setSubIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSubIndex((prev) => (prev + 1) % ROTATING_SUBS.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6 animate-page-switch select-none">
      {/* Refined Glassmorphic Telemetry Scanner */}
      <div className="telemetry-card rounded-2xl p-7 sm:p-9 flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="pointer-events-none absolute w-72 h-72 rounded-full bg-[#0070FF]/15 blur-3xl animate-dynamic-mesh" />

        {/* Calm Dual-Ring Sonar Emblem */}
        <div className="relative flex items-center justify-center w-20 h-20 mb-4">
          <span className="absolute inset-0 rounded-full border border-[#00E5D4]/30 animate-pulse-halo" />
          <span
            className="absolute -inset-1.5 rounded-full border border-sky-400/25 border-t-[#00E5D4] animate-spin"
            style={{ animationDuration: '2.4s' }}
          />
          <div className="w-14 h-14 rounded-2xl bg-[#061122] border border-sky-400/40 flex items-center justify-center p-1.5 shadow-[0_0_24px_rgba(0,112,255,0.45)] overflow-hidden">
            <img src={logoImg} alt="OCTUS" className="w-full h-full object-contain rounded-xl" />
          </div>
        </div>

        <div className="text-base sm:text-lg font-bold text-white tracking-tight">{message}</div>
        <div className="text-xs sm:text-sm text-sky-300/90 font-mono mt-1.5 max-w-md min-h-[20px]">
          {subtext || ROTATING_SUBS[subIndex]}
        </div>

        {/* Smooth Shimmer Progress Track */}
        <div className="mt-5 w-64 sm:w-80 h-1.5 rounded-full bg-[#060E1C] overflow-hidden border border-sky-400/20">
          <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#0070FF] via-[#00E5D4] to-[#0EA5E9] animate-shimmer-bar" />
        </div>
      </div>

      {/* Contextual Skeleton Preview */}
      {variant === 'chart' ? (
        <div className="telemetry-card rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between">
            <div className="h-5 w-56 rounded-lg bg-slate-800/80 animate-pulse" />
            <div className="h-8 w-44 rounded-xl bg-slate-800/70 animate-pulse" />
          </div>
          <div className="h-64 flex items-end gap-3 pt-4 border-b border-sky-400/15 pb-3">
            {CHART_BAR_HEIGHTS.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-lg bg-gradient-to-t from-[#0070FF]/25 to-[#00E5D4]/35 animate-pulse"
                style={{ height: h, animationDelay: `${i * 90}ms` }}
              />
            ))}
          </div>
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-[#060E1C]/80 border border-sky-400/10 animate-pulse" />
            ))}
          </div>
        </div>
      ) : variant === 'alerts' ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="telemetry-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-6 w-40 rounded-full bg-slate-800/80 animate-pulse" />
                <div className="h-4 w-32 rounded-md bg-slate-800/60 animate-pulse" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="h-20 rounded-xl bg-[#060E1C]/80 border border-sky-400/10 animate-pulse" />
                <div className="h-20 rounded-xl bg-[#060E1C]/80 border border-sky-400/10 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="telemetry-card h-28 rounded-2xl p-5 flex flex-col justify-between"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div className="flex items-center justify-between">
                <div className="h-3 w-28 rounded-md bg-slate-800/80 animate-pulse" />
                <div className="w-6 h-6 rounded-lg bg-sky-500/10 border border-sky-400/20" />
              </div>
              <div className="space-y-2">
                <div className="h-6 w-20 rounded-md bg-slate-800 animate-pulse" />
                <div className="h-2.5 w-36 rounded-md bg-slate-800/60 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

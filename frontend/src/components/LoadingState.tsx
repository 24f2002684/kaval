import React, { useEffect, useState } from 'react';
import { Radio, ShieldCheck, Activity, Cpu } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  subtext?: string;
}

const ROTATING_SUBS = [
  'Synthesizing digital elevation & terrain hydrology meshes...',
  'Interrogating Open-Meteo & Doppler precipitation sensors...',
  'Cross-referencing mobility needs & wheelchair accessibility...',
  'Validating road inundation models & shelter readiness...',
];

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Synchronizing Disaster Telemetry...',
  subtext,
}) => {
  const [subIndex, setSubIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSubIndex((prev) => (prev + 1) % ROTATING_SUBS.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6 animate-page-switch select-none">
      {/* Central Glassmorphic Telemetry Scanner */}
      <div className="telemetry-card rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
        {/* Specular Top Border Rim */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />

        {/* Ambient background glow mesh */}
        <div className="pointer-events-none absolute w-64 h-64 rounded-full bg-[#0070FF]/20 blur-3xl" />
        <div className="pointer-events-none absolute w-48 h-48 rounded-full bg-[#00E5D4]/15 blur-2xl translate-y-6" />

        {/* Multi-Ring High-Tech Radar Emblem */}
        <div className="relative flex items-center justify-center w-24 h-24 mb-5">
          {/* Outer Ping Ring */}
          <span
            className="absolute inset-0 rounded-full border border-[#00E5D4]/40 animate-ping"
            style={{ animationDuration: '2.8s' }}
          />
          {/* Dashed Orbital Spinner */}
          <span
            className="absolute -inset-2 rounded-full border border-dashed border-sky-400/50 animate-spin"
            style={{ animationDuration: '6s' }}
          />
          {/* Middle Counter-Rotating Ring */}
          <span
            className="absolute inset-2 rounded-full border border-[#0070FF]/60 animate-spin"
            style={{ animationDuration: '3.6s', animationDirection: 'reverse' }}
          />
          {/* Center Glowing Core */}
          <div className="w-14 h-14 rounded-2xl bg-[#061122] border border-[#38BDF8]/50 flex items-center justify-center shadow-[0_0_24px_rgba(0,112,255,0.45)] group">
            <Radio className="w-6 h-6 text-[#00E5D4] animate-pulse drop-shadow-[0_0_8px_rgba(0,229,212,0.8)]" />
          </div>
        </div>

        {/* Status Headings */}
        <div className="text-base sm:text-lg font-bold text-white tracking-wide flex items-center gap-2">
          <span>{message}</span>
        </div>
        <div className="text-xs sm:text-sm text-slate-400 font-mono mt-2 max-w-md h-5 flex items-center justify-center">
          <span className="text-sky-300 transition-opacity duration-300">
            {subtext || ROTATING_SUBS[subIndex]}
          </span>
        </div>

        {/* Telemetry Shimmer Progress Bar */}
        <div className="mt-6 w-64 sm:w-80 h-2 rounded-full bg-[#060E1C] overflow-hidden border border-sky-400/25 p-0.5 shadow-inner">
          <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#0070FF] via-[#00E5D4] to-[#0EA5E9] animate-shimmer-bar shadow-[0_0_12px_rgba(0,229,212,0.7)]" />
        </div>

        {/* Mini telemetry badge footer */}
        <div className="mt-5 flex items-center gap-3 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Telemetry Bus Active</span>
          </span>
          <span>&bull;</span>
          <span>Buffer: Latency &lt; 40ms</span>
        </div>
      </div>

      {/* Frosted Telemetry Skeleton Preview Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="telemetry-card h-28 rounded-2xl p-5 flex flex-col justify-between"
            style={{ animationDelay: `${i * 140}ms` }}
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
    </div>
  );
};

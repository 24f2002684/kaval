import React, { useEffect, useState } from 'react';
import logoImg from '../assets/logo.png';
import { Radio, ShieldCheck, MapPin, Waves } from 'lucide-react';

const TELEMETRY_PHASES = [
  'INITIALIZING HYDROMETRIC RADAR TELEMETRY...',
  'CALIBRATING TERRAIN ELEVATION & DRAINAGE MESH...',
  'SYNCHRONIZING PERSONALIZED HOUSEHOLD DEFENSE...',
];

export const IntroSplash: React.FC = () => {
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const p1 = window.setTimeout(() => setPhaseIndex(1), 1000);
    const p2 = window.setTimeout(() => setPhaseIndex(2), 2200);
    const t1 = window.setTimeout(() => setFading(true), 3400);
    const t2 = window.setTimeout(() => setDone(true), 4000);

    return () => {
      window.clearTimeout(p1);
      window.clearTimeout(p2);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (done) return null;

  const handleSkip = () => {
    setFading(true);
    window.setTimeout(() => setDone(true), 350);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#040914] bg-telemetry-grid flex flex-col items-center justify-center transition-all duration-700 ease-out select-none ${
        fading ? 'opacity-0 scale-[1.04] blur-sm pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient Cobalt, Sky & Teal glow meshes */}
      <div className="pointer-events-none absolute w-[580px] h-[580px] rounded-full bg-[#0070FF]/16 blur-[140px]" />
      <div className="pointer-events-none absolute w-96 h-96 rounded-full bg-[#00E5D4]/14 blur-[100px] translate-y-10" />

      {/* Concentric Sonar Pulse Rings */}
      <div
        className="pointer-events-none absolute w-80 h-80 rounded-full border border-sky-400/20 animate-ping"
        style={{ animationDuration: '3.2s' }}
      />
      <div className="pointer-events-none absolute w-[440px] h-[440px] rounded-full border border-sky-500/10" />
      <div className="pointer-events-none absolute w-[580px] h-[580px] rounded-full border border-teal-400/10" />

      <div className="relative flex flex-col items-center text-center px-6 max-w-lg mx-auto">
        {/* Orbital Halo & Enlarged Logo */}
        <div className="relative animate-intro-logo">
          {/* Outer rotating dashed ring */}
          <div
            className="absolute -inset-5 rounded-[2.5rem] border border-dashed border-sky-400/40 animate-spin"
            style={{ animationDuration: '16s' }}
          />
          {/* Inner pulsating glow */}
          <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#0070FF] via-[#0EA5E9] to-[#00E5D4] opacity-50 blur-xl animate-pulse-halo" />

          {/* Logo container */}
          <div className="relative p-2 rounded-3xl bg-[#061122]/90 border border-sky-400/35 shadow-[0_16px_48px_rgba(0,112,255,0.45)]">
            <img
              src={logoImg}
              alt="OCTUS Logo"
              className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl object-contain drop-shadow-[0_12px_30px_rgba(0,112,255,0.6)]"
            />
          </div>
        </div>

        {/* Brand Heading & Typography */}
        <h1
          className="mt-8 text-4xl sm:text-5xl font-black tracking-[0.1em] text-white opacity-0 animate-fade-slide"
          style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-100 to-[#38BDF8]">
            OCTUS
          </span>
        </h1>

        <div
          className="mt-2.5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0070FF]/15 border border-sky-400/35 opacity-0 animate-fade-slide"
          style={{ animationDelay: '0.4s', animationFillMode: 'forwards' }}
        >
          <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#00E5D4]">
            Household Disaster Intelligence
          </span>
        </div>

        {/* Telemetry Stage Ticker */}
        <div
          className="mt-4 text-xs font-mono text-slate-400 tracking-wide h-6 flex items-center justify-center opacity-0 animate-fade-slide"
          style={{ animationDelay: '0.6s', animationFillMode: 'forwards' }}
        >
          <span className="text-sky-300 font-semibold">{TELEMETRY_PHASES[phaseIndex]}</span>
        </div>

        {/* Progress Bar with Shimmer Beam */}
        <div
          className="mt-6 w-64 sm:w-80 h-2 rounded-full bg-[#081527] overflow-hidden border border-sky-400/30 p-0.5 opacity-0 animate-fade-slide shadow-inner"
          style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0070FF] via-[#00E5D4] to-[#0EA5E9] animate-intro-bar shadow-[0_0_14px_rgba(0,229,212,0.6)]"
            style={{ animationDuration: '3.1s' }}
          />
        </div>

        {/* Telemetry metadata tags */}
        <div
          className="mt-5 flex items-center gap-4 text-[11px] font-mono text-slate-500 opacity-0 animate-fade-slide"
          style={{ animationDelay: '0.7s', animationFillMode: 'forwards' }}
        >
          <span>GRID: DISTRICT EOC</span>
          <span>&bull;</span>
          <span>DATUM: WGS84</span>
          <span>&bull;</span>
          <span>STATUS: SECURE</span>
        </div>
      </div>

      {/* Skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-6 right-6 px-4 py-2 rounded-xl bg-[#091526]/90 border border-sky-400/25 hover:border-sky-400/60 text-xs font-mono font-semibold text-slate-400 hover:text-white transition-all shadow-glass-sm hover:scale-105 active:scale-95 cursor-pointer"
      >
        <span>Skip Sequence &rarr;</span>
      </button>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import logoImg from '../assets/logo.png';

interface AuthLoadingOverlayProps {
  isVisible: boolean;
  mode?: 'login' | 'signup' | 'demo';
  targetRole?: 'household' | 'authority';
  customTitle?: string;
  onFinished?: () => void;
}

export const AuthLoadingOverlay: React.FC<AuthLoadingOverlayProps> = ({
  isVisible,
  mode = 'login',
  targetRole = 'household',
  customTitle,
  onFinished,
}) => {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(10);

  const loginMessages = [
    'Verifying credentials...',
    'Establishing secure terminal session...',
    targetRole === 'authority' ? 'Connecting to Command Console...' : 'Loading doorstep radar telemetry...',
    'Authorized. Welcome to OCTUS.',
  ];

  const signupMessages = [
    'Registering doorstep node...',
    'Calibrating terrain & flood sensors...',
    'Configuring household safety profile...',
    'Node online. Welcome to OCTUS.',
  ];

  const messages = mode === 'signup' ? signupMessages : loginMessages;

  useEffect(() => {
    if (!isVisible) {
      setStep(0);
      setProgress(10);
      return;
    }

    // Step 0 -> Step 1 (at 600ms)
    const t1 = setTimeout(() => {
      setStep(1);
      setProgress(40);
    }, 600);

    // Step 1 -> Step 2 (at 1300ms)
    const t2 = setTimeout(() => {
      setStep(2);
      setProgress(75);
    }, 1300);

    // Step 2 -> Step 3 (at 1900ms)
    const t3 = setTimeout(() => {
      setStep(3);
      setProgress(100);
    }, 1900);

    // Complete transition (at 2400ms)
    const t4 = setTimeout(() => {
      if (onFinished) {
        onFinished();
      }
    }, 2400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [isVisible, onFinished]);

  if (!isVisible) return null;

  return (
    <div
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020611]/92 backdrop-blur-2xl transition-all duration-500 select-none"
    >
      {/* Soft ambient center glow */}
      <div className="pointer-events-none absolute w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-[#0070FF]/20 to-[#00E5D4]/20 blur-[110px] animate-pulse" />

      <div className="relative flex flex-col items-center text-center px-6 max-w-sm w-full">
        {/* Minimalist Logo & Ring Loader */}
        <div className="relative w-28 h-28 flex items-center justify-center mb-6">
          {/* Subtle Outer Glowing Spinner Ring */}
          <div className="absolute inset-0 rounded-full border border-sky-400/15" />
          <div
            className="absolute -inset-1 rounded-full border-2 border-transparent border-t-[#00E5D4] border-r-[#0070FF]/60 animate-spin"
            style={{ animationDuration: '1.4s' }}
          />
          <div
            className="absolute -inset-2.5 rounded-full border border-transparent border-b-[#00E5D4]/40 border-l-[#38BDF8]/30 animate-spin"
            style={{ animationDuration: '2.6s', animationDirection: 'reverse' }}
          />

          {/* Logo Center Container */}
          <div className="relative w-20 h-20 rounded-2xl bg-[#061122]/90 border border-sky-400/30 p-2.5 shadow-[0_0_30px_rgba(0,112,255,0.4)] flex items-center justify-center">
            <img
              src={logoImg}
              alt="OCTUS"
              className="w-full h-full object-contain rounded-xl drop-shadow-[0_4px_16px_rgba(0,229,212,0.5)]"
            />
          </div>
        </div>

        {/* Minimal Brand & Subtitle */}
        <h2 className="text-xl font-black tracking-[0.2em] text-white">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-100 to-[#00E5D4]">
            OCTUS
          </span>
        </h2>

        {/* Ultra-Slim Progress Line */}
        <div className="mt-5 w-48 h-1 rounded-full bg-slate-900 border border-sky-400/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0070FF] via-[#00E5D4] to-sky-300 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(0,229,212,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Dynamic Status Text */}
        <div className="mt-4 h-6 flex items-center justify-center">
          <p className="text-xs font-mono text-slate-300 tracking-wide transition-all duration-300 animate-fade-slide">
            {messages[step]}
          </p>
        </div>

        {/* Subtle Node Status Badge */}
        <div className="mt-3 flex items-center gap-2 text-[10px] font-mono text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E5D4] animate-ping" />
          <span className="uppercase tracking-widest text-sky-400/80">
            {targetRole === 'authority' ? 'COMMAND GATEWAY' : 'TELEMETRY SECURE'}
          </span>
        </div>
      </div>
    </div>
  );
};

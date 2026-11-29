import React from 'react';
import logoImg from '../assets/logo.png';

interface BrandLogoProps {
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'sidebar';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ subtitle, size = 'md' }) => {
  const imgSize =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'sidebar'
        ? 'w-16 h-16'
        : size === 'lg'
          ? 'w-20 h-20'
          : 'w-14 h-14';

  const titleSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'sidebar'
        ? 'text-2xl'
        : size === 'lg'
          ? 'text-3xl'
          : 'text-xl';

  return (
    <div className="flex items-center gap-3.5 group">
      <div className="relative shrink-0">
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#0070FF]/40 to-[#00E5D4]/40 blur-sm opacity-60 group-hover:opacity-100 transition-opacity" />
        <img
          src={logoImg}
          alt="OCTUS Logo"
          className={`${imgSize} relative rounded-2xl object-contain drop-shadow-[0_8px_20px_rgba(0,112,255,0.45)] border border-sky-400/25 group-hover:scale-105 group-hover:border-sky-400/50 transition-all duration-300`}
        />
      </div>
      <div className="leading-tight">
        <div className={`font-black tracking-tight text-white ${titleSize} flex items-center gap-2`}>
          <span>OCTUS</span>
          <span className="hidden sm:inline-block font-mono text-[9px] uppercase px-1.5 py-0.5 rounded-md bg-[#0070FF]/20 border border-sky-400/30 text-[#38BDF8] tracking-widest font-semibold">
            v2.4
          </span>
        </div>
        {subtitle && (
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-transparent bg-clip-text bg-gradient-to-r from-[#38BDF8] to-[#00E5D4] mt-0.5">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

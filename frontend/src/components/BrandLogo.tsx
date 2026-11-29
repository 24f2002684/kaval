import React from 'react';
import logoImg from '../assets/logo.png';

interface BrandLogoProps {
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ subtitle, size = 'md' }) => {
  const imgSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5">
      <img
        src={logoImg}
        alt="KAVAL Logo"
        className={`${imgSize} rounded-xl object-contain bg-white border border-slate-200 p-0.5 shadow-sm shrink-0`}
      />
      <div className="leading-tight">
        <div className={`font-extrabold tracking-tight text-navy-900 ${titleSize}`}>KAVAL</div>
        {subtitle && (
          <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

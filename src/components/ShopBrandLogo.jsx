import React from 'react';

/**
 * Minimalist geometric tech logo (Qintis-style modular emblem)
 * paired with wide futuristic VRUX-style Orbitron typography for ARIHANT™
 */
export default function ShopBrandLogo({ shopName, address, size = 'md' }) {
  const isLarge = size === 'lg';
  const raw = String(shopName || 'ARIHANT MOBILE CENTRE').trim();
  const parts = raw.split(/\s+/);
  const primaryName = (parts[0] || 'ARIHANT').toUpperCase();
  const secondaryName = (parts.slice(1).join(' ') || 'MOBILE CENTRE').toUpperCase();

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 shrink-0 select-none">
      {/* Modular Geometric Mark (Qintis-inspired 4-block precision emblem) */}
      <svg
        viewBox="0 0 44 44"
        className={isLarge ? 'w-11 h-11 shrink-0' : 'w-9 h-9 sm:w-10 sm:h-10 shrink-0'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="13" y="3" width="18" height="10" rx="3" fill="#FFFFFF" />
        <rect x="3" y="13" width="10" height="18" rx="3" fill="#FFFFFF" />
        <rect x="31" y="13" width="10" height="18" rx="3" fill="#FFFFFF" />
        <rect x="13" y="31" width="12" height="10" rx="3" fill="#FFFFFF" />
        <path
          d="M27.5 27.5L35 35"
          stroke="#FACC15"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {/* Wide Futuristic Geometric Wordmark (VRUX™ style) */}
      <div className="flex flex-col leading-none">
        <div className="flex items-start">
          <span
            className={`font-brand font-black uppercase tracking-[0.12em] text-white ${
              isLarge ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg md:text-[19px]'
            }`}
          >
            {primaryName}
          </span>
          <span className="font-brand text-[8px] sm:text-[9px] font-bold text-[#FACC15] ml-0.5 mt-0.5">
            TM
          </span>
        </div>

        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
          <span
            className={`font-brand font-bold uppercase tracking-[0.16em] text-[#FACC15] ${
              isLarge ? 'text-[11px] sm:text-xs' : 'text-[9px] sm:text-[10px]'
            }`}
          >
            {secondaryName}
          </span>
          {address && (
            <>
              <span className="text-slate-600 text-[10px]">•</span>
              <span
                className={`font-medium text-slate-400 tracking-wide truncate ${
                  isLarge ? 'text-xs' : 'text-[10px] max-w-[140px] sm:max-w-[180px]'
                }`}
              >
                {address}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

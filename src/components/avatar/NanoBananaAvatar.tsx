'use client';

import { motion } from 'framer-motion';
import { ActiveOutfit } from '@/types/fitmm-api';

interface NanoBananaAvatarProps {
  activeOutfit: ActiveOutfit;
  gender?: 'male' | 'female';
  className?: string;
}

function topSilhouette(topType: string) {
  if (topType.includes('hoodie')) {
    return { shoulder: 1.12, length: 1.18, hood: true };
  }
  if (topType.includes('oversized') || topType.includes('tee')) {
    return { shoulder: 1.18, length: 1.08, hood: false };
  }
  if (topType.includes('shirt') || topType.includes('polo')) {
    return { shoulder: 0.96, length: 0.92, hood: false };
  }
  return { shoulder: 1.02, length: 1, hood: false };
}

function bottomSilhouette(bottomType: string) {
  if (bottomType.includes('cargo')) {
    return { width: 1.1, taper: 0.92, pockets: true };
  }
  if (bottomType.includes('wide') || bottomType.includes('longyi')) {
    return { width: 1.16, taper: 0.98, pockets: false };
  }
  if (bottomType.includes('slim') || bottomType.includes('jeans')) {
    return { width: 0.9, taper: 0.82, pockets: false };
  }
  return { width: 1, taper: 0.88, pockets: false };
}

export default function NanoBananaAvatar({
  activeOutfit,
  gender = 'male',
  className = '',
}: NanoBananaAvatarProps) {
  const top = topSilhouette(activeOutfit.topType);
  const bottom = bottomSilhouette(activeOutfit.bottomType);
  const isFemale = gender === 'female';

  return (
    <div className={`relative flex h-full min-h-[560px] items-center justify-center overflow-hidden bg-[#08080a] ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(201,168,76,0.14),transparent_55%)]" />
      <div className="absolute inset-x-12 bottom-16 h-px bg-gradient-to-r from-transparent via-gold/35 to-transparent" />

      <motion.div
        key={`${activeOutfit.topColor}-${activeOutfit.bottomColor}-${activeOutfit.topType}-${activeOutfit.bottomType}`}
        initial={{ opacity: 0.7, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="relative z-10"
      >
        <svg viewBox="0 0 240 420" className="h-[min(72vh,520px)] w-auto drop-shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          <ellipse cx="120" cy="390" rx="72" ry="14" fill="rgba(201,168,76,0.18)" />

          <g>
            <rect x="102" y="118" width="36" height="24" rx="12" fill="#c58b67" />
            <ellipse cx="120" cy="92" rx="34" ry="38" fill="#c58b67" />
            <ellipse cx="120" cy="88" rx="36" ry="30" fill="#1f1712" opacity="0.92" />
            {top.hood && (
              <path d="M88 96 C88 58 152 58 152 96 L152 118 L88 118 Z" fill={activeOutfit.topColor} opacity="0.95" />
            )}
          </g>

          <motion.g
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d={`M${120 - 54 * top.shoulder} 142
                 L${120 + 54 * top.shoulder} 142
                 L${120 + 46 * top.shoulder} ${142 + 96 * top.length}
                 L${120 - 46 * top.shoulder} ${142 + 96 * top.length} Z`}
              fill={activeOutfit.topColor}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />

            <rect x="58" y="150" width="22" height="72" rx="11" fill={activeOutfit.topColor} />
            <rect x="160" y="150" width="22" height="72" rx="11" fill={activeOutfit.topColor} />
            <circle cx="69" cy="228" r="10" fill="#c58b67" />
            <circle cx="171" cy="228" r="10" fill="#c58b67" />

            <path
              d={`M${120 - 40 * bottom.width} ${142 + 96 * top.length}
                 L${120 + 40 * bottom.width} ${142 + 96 * top.length}
                 L${120 + 28 * bottom.width * bottom.taper} 330
                 L${120 - 28 * bottom.width * bottom.taper} 330 Z`}
              fill={activeOutfit.bottomColor}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />

            {bottom.pockets && (
              <>
                <rect x="92" y="262" width="18" height="14" rx="3" fill="rgba(0,0,0,0.18)" />
                <rect x="130" y="262" width="18" height="14" rx="3" fill="rgba(0,0,0,0.18)" />
              </>
            )}

            <rect x="88" y="332" width="28" height="16" rx="6" fill={activeOutfit.shoeColor} />
            <rect x="124" y="332" width="28" height="16" rx="6" fill={activeOutfit.shoeColor} />
          </motion.g>

          {isFemale && (
            <>
              <ellipse cx="104" cy="168" rx="8" ry="6" fill="#c58b67" opacity="0.85" />
              <ellipse cx="136" cy="168" rx="8" ry="6" fill="#c58b67" opacity="0.85" />
            </>
          )}
        </svg>
      </motion.div>

      <div className="absolute left-4 top-4 z-20 rounded-lg border border-gold/20 bg-black/45 px-3 py-2 backdrop-blur-md">
        <p className="text-[11px] uppercase tracking-wide text-text-muted">Nano Banana</p>
        <p className="text-xs font-semibold text-gold">Live outfit skin</p>
      </div>

      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap gap-2 text-[11px] text-text-muted">
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 capitalize">
          {activeOutfit.topType.replace(/_/g, ' ')}
        </span>
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 capitalize">
          {activeOutfit.bottomType.replace(/_/g, ' ')}
        </span>
      </div>
    </div>
  );
}

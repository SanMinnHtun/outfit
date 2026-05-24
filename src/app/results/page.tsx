'use client';

import { useEffect, useMemo, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useUser } from '@/context/UserContext';
import { calculateAvatarScale } from '@/engine/avatarScaler';
import { getBodyDescription } from '@/engine/bodyCalculator';
import { ClothingItem } from '@/context/types';
import { clothingCatalog } from '@/data/brands';

const AvatarScene = dynamic(() => import('@/components/three/AvatarScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[560px] bg-[#08080a] flex items-center justify-center overflow-hidden relative">
      <div className="absolute inset-x-16 top-24 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent animate-pulse" />
      <div className="w-20 h-20 rounded-full border border-gold/20 border-t-gold animate-spin" />
      <div className="absolute bottom-8 left-8 right-8 h-2 rounded-full bg-surface-3 overflow-hidden">
        <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-gold to-transparent animate-shimmer" />
      </div>
    </div>
  ),
});

export default function ResultsPage() {
  const router = useRouter();
  const {
    bodyInfo,
    bodyType,
    recommendedSize,
    recommendations,
    selectedOutfit,
    selectOutfit,
  } = useUser();

  useEffect(() => {
    if (!bodyInfo) {
      router.replace('/input');
    }
  }, [bodyInfo, router]);

  const avatarScale = useMemo(() => {
    if (!bodyInfo) return null;
    return calculateAvatarScale(bodyInfo);
  }, [bodyInfo]);

  const currentAvatarScale = useMemo(() => {
    if (!avatarScale || !selectedOutfit) return avatarScale;
    return {
      ...avatarScale,
      torsoColor: selectedOutfit.top.colorHex,
      pantsColor: selectedOutfit.bottom.colorHex,
      shoesColor: selectedOutfit.shoes.colorHex,
    };
  }, [avatarScale, selectedOutfit]);

  if (!bodyInfo || !bodyType || !currentAvatarScale) return null;

  const bodyDescription = getBodyDescription(bodyType);
  const matchScore = selectedOutfit ? Math.min(99, Math.round(selectedOutfit.score + 8)) : 92;
  const totalPrice = selectedOutfit
    ? selectedOutfit.top.price + selectedOutfit.bottom.price + selectedOutfit.shoes.price
    : 0;

  return (
    <div className="min-h-screen bg-[#08080a]">
      <div className="border-b border-white/[0.06] bg-black/20">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
                  FitMM Studio
                </span>
                <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-100">
                  {bodyInfo.avatarProfile?.generationMode === 'photo-ai' ? 'Photo AI' : 'Measurement AI'}
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold text-text-primary">
                Your Digital Fit Model
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-text-secondary">
                {bodyDescription}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Metric label="Match" value={`${matchScore}%`} />
              <Metric label="Size" value={recommendedSize ?? 'M'} />
              <Metric label="Avatar" value={`${bodyInfo.avatarProfile?.matchConfidence ?? 86}%`} />
              <Link href="/input" className="btn-ghost text-sm">
                Edit Profile
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.35fr)_520px] gap-7">
          <motion.section
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="min-h-[640px] overflow-hidden rounded-lg border border-white/[0.07] bg-[#0b0b0d] shadow-2xl shadow-black/50"
          >
            <Suspense fallback={<div className="h-[640px] bg-surface-2 animate-pulse" />}>
              <AvatarScene
                avatarScale={currentAvatarScale}
                gender={bodyInfo.gender}
                outfit={selectedOutfit}
              />
            </Suspense>
          </motion.section>

          <motion.aside
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="space-y-5"
          >
            <section className="rounded-lg border border-white/[0.07] bg-white/[0.035] p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase text-text-muted">AI curation</p>
                  <h2 className="mt-1 text-xl font-bold text-text-primary">Myanmar Brand Edit</h2>
                </div>
                <div className="rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-sm font-bold text-gold">
                  {totalPrice.toLocaleString()} MMK
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {recommendations.map((rec, index) => {
                  const active = selectedOutfit === rec;
                  return (
                    <button
                      key={`${rec.top.id}-${rec.bottom.id}-${rec.shoes.id}`}
                      type="button"
                      onClick={() => selectOutfit(rec)}
                      className={`rounded-lg border px-3 py-3 text-left transition-all ${
                        active
                          ? 'border-gold/40 bg-gold/12 text-gold shadow-lg shadow-gold/10'
                          : 'border-white/[0.07] bg-black/20 text-text-secondary hover:border-gold/25 hover:text-text-primary'
                      }`}
                    >
                      <div className="text-xs font-semibold">Look {index + 1}</div>
                      <div className="mt-1 text-lg font-bold">{Math.min(99, Math.round(rec.score + 8))}%</div>
                    </button>
                  );
                })}
              </div>

              {selectedOutfit && (
                <motion.div
                  key={recommendations.indexOf(selectedOutfit)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 rounded-lg border border-cyan-200/10 bg-cyan-200/[0.035] p-4"
                >
                  <div className="flex gap-3">
                    <div className="mt-1 h-8 w-8 rounded-lg border border-cyan-200/20 bg-cyan-200/10 flex items-center justify-center text-cyan-100">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 3l1.8 5.4L19 10.2l-5.2 1.8L12 17l-1.8-5L5 10.2l5.2-1.8L12 3z" />
                      </svg>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary">{selectedOutfit.reason}</p>
                  </div>
                </motion.div>
              )}
            </section>

            {selectedOutfit && (
              <section className="space-y-3">
                <ProductCard label="Top" item={selectedOutfit.top} size={recommendedSize ?? 'M'} score={matchScore} />
                <ProductCard label="Bottom" item={selectedOutfit.bottom} size={recommendedSize ?? 'M'} score={matchScore - 2} />
                <ProductCard label="Sneakers" item={selectedOutfit.shoes} size={bodyInfo.gender === 'female' ? '7' : '9'} score={matchScore - 1} />
              </section>
            )}

            <section className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-5">
              <div className="grid grid-cols-3 gap-3 text-center">
                <FitSignal label="Drape" value={selectedOutfit?.top.fit ?? 'regular'} />
                <FitSignal label="Layers" value="Ready" />
                <FitSignal label="Brands" value={String(new Set(clothingCatalog.map((item) => item.brand)).size)} />
              </div>
            </section>
          </motion.aside>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 min-w-24">
      <div className="text-[11px] uppercase text-text-muted">{label}</div>
      <div className="text-lg font-bold text-text-primary">{value}</div>
    </div>
  );
}

function ProductCard({
  label,
  item,
  size,
  score,
}: {
  label: string;
  item: ClothingItem;
  size: string;
  score: number;
}) {
  return (
    <Link href={`/item/${item.id}`} className="block group">
      <motion.article
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg border border-white/[0.07] bg-white/[0.035] p-4 transition-all group-hover:border-gold/30 group-hover:bg-gold/[0.045]"
      >
        <div className="flex gap-4">
          <div
            className="h-20 w-20 rounded-lg border border-white/10 shrink-0 shadow-inner"
            style={{
              background: `linear-gradient(135deg, ${item.colorHex}, ${item.secondaryColorHex})`,
            }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-text-muted">{label} · {item.brand}</div>
              <div className="rounded-full bg-gold/10 px-2 py-0.5 text-[11px] font-semibold text-gold">
                {score}%
              </div>
            </div>
            <h3 className="mt-1 truncate text-base font-bold text-text-primary group-hover:text-gold transition-colors">
              {item.name}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-white/[0.08] bg-black/20 px-2 py-1 text-xs text-text-secondary">
                Size {size}
              </span>
              <span className="rounded-md border border-white/[0.08] bg-black/20 px-2 py-1 text-xs capitalize text-text-secondary">
                {item.fit}
              </span>
              <span className="text-xs font-semibold text-gold">
                {item.price.toLocaleString()} MMK
              </span>
            </div>
          </div>
          <div className="self-center text-text-muted group-hover:text-gold transition-colors">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" />
            </svg>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}

function FitSignal({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase text-text-muted">{label}</div>
      <div className="mt-1 text-sm font-bold capitalize text-text-primary">{value}</div>
    </div>
  );
}

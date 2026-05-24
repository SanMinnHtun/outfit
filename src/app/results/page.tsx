'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { getBodyDescription } from '@/engine/bodyCalculator';
import { ClothingItem } from '@/context/types';
import NanoBananaAvatar from '@/components/avatar/NanoBananaAvatar';

export default function ResultsPage() {
  const router = useRouter();
  const {
    bodyInfo,
    bodyType,
    recommendedSize,
    recommendations,
    selectedOutfit,
    selectOutfit,
    activeOutfit,
    curationMessage,
    generationError,
  } = useUser();

  useEffect(() => {
    if (!bodyInfo) {
      router.replace('/input');
      return;
    }
    if (recommendations.length === 0) {
      router.replace('/avatar');
    }
  }, [bodyInfo, recommendations.length, router]);

  if (!bodyInfo || !bodyType || !activeOutfit || !selectedOutfit) return null;

  const bodyDescription = getBodyDescription(bodyType);
  const matchScore = selectedOutfit.matchPercentage ?? Math.min(99, Math.round(selectedOutfit.score + 8));
  const totalPrice =
    selectedOutfit.totalPriceMMK ??
    selectedOutfit.top.price + selectedOutfit.bottom.price + selectedOutfit.shoes.price;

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
                  Gemini 2.5 Flash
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
              <Metric label="Looks" value={String(recommendations.length)} />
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
            <NanoBananaAvatar activeOutfit={activeOutfit} gender={bodyInfo.gender} />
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

              {generationError && (
                <p className="mt-3 text-xs text-amber-200/80">{generationError}</p>
              )}

              <div className="mt-5 grid grid-cols-3 gap-2">
                {recommendations.map((rec, index) => {
                  const active = selectedOutfit === rec;
                  const lookMatch = rec.matchPercentage ?? Math.min(99, Math.round(rec.score + 8));
                  return (
                    <button
                      key={rec.lookId ?? `${rec.top.id}-${rec.bottom.id}-${rec.shoes.id}`}
                      type="button"
                      onClick={() => selectOutfit(rec)}
                      className={`rounded-lg border px-3 py-3 text-left transition-all ${
                        active
                          ? 'border-gold/40 bg-gold/12 text-gold shadow-lg shadow-gold/10'
                          : 'border-white/[0.07] bg-black/20 text-text-secondary hover:border-gold/25 hover:text-text-primary'
                      }`}
                    >
                      <div className="text-xs font-semibold">Look {index + 1}</div>
                      <div className="mt-1 text-lg font-bold">{lookMatch}%</div>
                    </button>
                  );
                })}
              </div>

              {curationMessage && (
                <motion.div
                  key={curationMessage}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 rounded-lg border border-cyan-200/10 bg-cyan-200/[0.035] p-4"
                >
                  <p className="text-sm leading-relaxed text-text-secondary">{curationMessage}</p>
                </motion.div>
              )}
            </section>

            <section className="space-y-3">
              <ProductCard label="Top" item={selectedOutfit.top} size={recommendedSize ?? 'M'} score={matchScore} />
              <ProductCard
                label="Bottom"
                item={selectedOutfit.bottom}
                size={recommendedSize ?? 'M'}
                score={matchScore - 2}
              />
              <ProductCard
                label="Sneakers"
                item={selectedOutfit.shoes}
                size={bodyInfo.gender === 'female' ? '7' : '9'}
                score={matchScore - 1}
              />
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
              <div className="text-xs text-text-muted">
                {label} · {item.brand}
              </div>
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
              <span className="text-xs font-semibold text-gold">{item.price.toLocaleString()} MMK</span>
            </div>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}

'use client';

import { use } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useUser } from '@/context/UserContext';
import { clothingCatalog } from '@/data/brands';
import { brands } from '@/data/brands-meta';

export default function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { recommendedSize, bodyType } = useUser();

  const item = clothingCatalog.find(i => i.id === id);
  const brand = item ? brands.find(b => b.id === item.brandId) : null;

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-2">Item Not Found</h1>
          <p className="text-text-muted mb-6">The product you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/results" className="btn-primary px-6 py-3">
            Back to Results
          </Link>
        </div>
      </div>
    );
  }

  // Related items from same brand
  const relatedItems = clothingCatalog
    .filter(i => i.brandId === item.brandId && i.id !== item.id)
    .slice(0, 3);

  return (
    <div className="min-h-screen hero-gradient">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-xs text-text-muted mb-8"
        >
          <Link href="/results" className="hover:text-gold transition-colors">Results</Link>
          <span>/</span>
          <span className="text-text-secondary">{item.name}</span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Product Visual */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="w-full aspect-square rounded-2xl border border-white/5 flex items-center justify-center relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${item.colorHex}22, ${item.secondaryColorHex}33)`,
              }}
            >
              {/* Large color swatch as product placeholder */}
              <div className="text-center">
                <div
                  className="w-40 h-40 rounded-3xl mx-auto mb-6 shadow-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${item.colorHex}, ${item.secondaryColorHex})`,
                    boxShadow: `0 20px 60px ${item.colorHex}40`,
                  }}
                />
                <p className="text-text-muted text-sm">{item.color}</p>
              </div>

              {/* Fit badge */}
              <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full glass text-xs font-medium text-gold">
                {item.fit} fit
              </div>
            </div>
          </motion.div>

          {/* Right: Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            {/* Brand */}
            {brand && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold/20 to-gold-dark/20 flex items-center justify-center border border-gold/10">
                  <span className="text-gold font-bold text-sm">{brand.name[0]}</span>
                </div>
                <div>
                  <div className="text-text-primary text-sm font-medium">{brand.name}</div>
                  <div className="text-text-muted text-xs">{brand.tagline}</div>
                </div>
              </div>
            )}

            {/* Name */}
            <h1 className="text-3xl font-bold text-text-primary">{item.name}</h1>

            {/* Price */}
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gold">{item.price.toLocaleString()}</span>
              <span className="text-text-muted text-sm">MMK</span>
            </div>

            {/* Description */}
            <p className="text-text-secondary text-sm leading-relaxed">{item.description}</p>

            {/* Category & Style */}
            <div className="flex gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-surface-2 text-text-muted text-xs capitalize">
                {item.category}
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-surface-2 text-text-muted text-xs capitalize">
                {item.style}
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-surface-2 text-text-muted text-xs">
                {item.fit} fit
              </span>
            </div>

            {/* Size Recommendation */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-gold">
                  <path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
                AI Size Recommendation
              </h3>
              <div className="flex gap-2">
                {item.sizes.map((size) => (
                  <div
                    key={size}
                    className={`flex-1 py-3 rounded-xl text-center text-sm font-medium transition-all ${
                      size === recommendedSize
                        ? 'bg-gold/15 text-gold border border-gold/30 glow-gold'
                        : 'bg-surface-3 text-text-muted border border-transparent'
                    }`}
                  >
                    {size}
                    {size === recommendedSize && (
                      <div className="text-xs mt-0.5 text-gold/60">Recommended</div>
                    )}
                  </div>
                ))}
              </div>
              {bodyType && (
                <p className="text-xs text-text-muted mt-3">
                  Based on your {bodyType} body type. Size {recommendedSize} should provide the best fit in this item&apos;s {item.fit} cut.
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <a
                href={item.buyLink}
                className="btn-primary flex-1 text-center py-4 flex items-center justify-center gap-2"
              >
                Buy Now
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.25 5.5a.75.75 0 00-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75v-4a.75.75 0 011.5 0v4A2.25 2.25 0 0112.75 17h-8.5A2.25 2.25 0 012 14.75v-8.5A2.25 2.25 0 014.25 4h5a.75.75 0 010 1.5h-5zm7.25-.75a.75.75 0 01.75-.75h3.5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0V6.31l-5.47 5.47a.75.75 0 01-1.06-1.06l5.47-5.47H12.25a.75.75 0 01-.75-.75z" />
                </svg>
              </a>
              <Link href="/results" className="btn-secondary px-6 py-4 flex items-center justify-center">
                ← Back to Try-On
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Related Items */}
        {relatedItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-16"
          >
            <h2 className="text-xl font-semibold text-text-primary mb-6">
              More from <span className="text-gold">{item.brand}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedItems.map((related) => (
                <Link key={related.id} href={`/item/${related.id}`}>
                  <div className="glass-card p-5 group cursor-pointer">
                    <div
                      className="w-full h-24 rounded-xl mb-4"
                      style={{
                        background: `linear-gradient(135deg, ${related.colorHex}, ${related.secondaryColorHex})`,
                      }}
                    />
                    <div className="text-xs text-text-muted mb-1">{related.category}</div>
                    <div className="text-sm font-semibold text-text-primary group-hover:text-gold transition-colors truncate">
                      {related.name}
                    </div>
                    <div className="text-xs text-gold mt-1">{related.price.toLocaleString()} MMK</div>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

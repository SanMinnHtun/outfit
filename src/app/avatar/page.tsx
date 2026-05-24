'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '@/context/UserContext';

const processingSteps = [
  { label: 'Analyzing body measurements...', duration: 800 },
  { label: 'Calculating body proportions...', duration: 700 },
  { label: 'Generating 3D avatar mesh...', duration: 1000 },
  { label: 'Applying body scaling...', duration: 600 },
  { label: 'Running AI recommendation engine...', duration: 900 },
  { label: 'Matching outfits to your profile...', duration: 700 },
  { label: 'Preparing virtual try-on...', duration: 500 },
];

export default function AvatarPage() {
  const router = useRouter();
  const { bodyInfo } = useUser();
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, index) => ({
        x: deterministicUnit(index, 1) * 100,
        y: deterministicUnit(index, 2) * 100,
        duration: 3 + deterministicUnit(index, 3) * 4,
        delay: deterministicUnit(index, 4) * 3,
      })),
    []
  );

  useEffect(() => {
    if (!bodyInfo) {
      router.replace('/input');
      return;
    }

    let stepIndex = 0;
    let totalElapsed = 0;
    const totalDuration = processingSteps.reduce((sum, s) => sum + s.duration, 0);

    const interval = setInterval(() => {
      if (stepIndex < processingSteps.length) {
        totalElapsed += 50;
        setProgress(Math.min((totalElapsed / totalDuration) * 100, 100));

        const currentStepEnd = processingSteps
          .slice(0, stepIndex + 1)
          .reduce((sum, s) => sum + s.duration, 0);

        if (totalElapsed >= currentStepEnd) {
          stepIndex++;
          setCurrentStep(stepIndex);
        }
      } else {
        clearInterval(interval);
        setTimeout(() => router.push('/results'), 300);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [bodyInfo, router]);

  if (!bodyInfo) return null;

  return (
    <div className="min-h-screen flex items-center justify-center hero-gradient relative overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-gold/30"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
            }}
            initial={{
              y: 0,
              opacity: 0,
            }}
            animate={{
              y: [0, -200],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </div>

      {/* Spinning ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-gold/10 animate-spin-slow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full border border-gold/5 animate-spin-slow" style={{ animationDirection: 'reverse', animationDuration: '6s' }} />

      <div className="relative z-10 text-center px-4 max-w-lg">
        {/* Avatar silhouette animation */}
        <motion.div
          className="w-24 h-24 mx-auto mb-8 relative"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="absolute inset-0 rounded-full bg-gold/20 blur-xl" />
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-gold/30 to-gold-dark/30 flex items-center justify-center border border-gold/20">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gold">
              <path d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
            </svg>
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-text-primary mb-2"
        >
          Creating Your <span className="text-gold">Avatar</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-text-muted text-sm mb-8"
        >
          {bodyInfo.height}cm · {bodyInfo.weight}kg · {bodyInfo.gender} · {bodyInfo.stylePreference}
        </motion.p>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-surface-3 rounded-full mb-6 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-gold to-gold-light rounded-full"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>

        {/* Processing steps */}
        <div className="h-8">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="text-sm text-text-secondary"
            >
              {currentStep < processingSteps.length
                ? processingSteps[currentStep].label
                : 'Done! Redirecting...'}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Percentage */}
        <p className="text-xs text-text-muted mt-4 font-mono">
          {Math.round(progress)}%
        </p>
      </div>
    </div>
  );
}

function deterministicUnit(index: number, salt: number): number {
  const value = Math.sin((index + 1) * (salt * 12.9898)) * 43758.5453;
  return value - Math.floor(value);
}

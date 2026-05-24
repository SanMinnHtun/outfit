'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useUser } from '@/context/UserContext';
import { AvatarProfile, FaceShape, Gender, HairStyle, SkinTone, StylePreference } from '@/context/types';

const styleOptions: { value: StylePreference; label: string; icon: string; description: string }[] = [
  { value: 'streetwear', label: 'Streetwear', icon: '🔥', description: 'Bold, oversized, urban' },
  { value: 'casual', label: 'Casual', icon: '☀️', description: 'Relaxed, comfortable, everyday' },
  { value: 'formal', label: 'Formal', icon: '✨', description: 'Smart, tailored, polished' },
  { value: 'traditional', label: 'Traditional', icon: '🏛️', description: 'Heritage, woven, cultural' },
];

const skinToneOptions: { value: SkinTone; label: string; color: string }[] = [
  { value: 'warm', label: 'Warm', color: '#c9a84c' },
  { value: 'cool', label: 'Cool', color: '#6b8cce' },
  { value: 'neutral', label: 'Neutral', color: '#9b9ba4' },
];

export default function InputPage() {
  const router = useRouter();
  const { setBodyInfo } = useUser();

  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(65);
  const [gender, setGender] = useState<Gender>('male');
  const [style, setStyle] = useState<StylePreference>('streetwear');
  const [skinTone, setSkinTone] = useState<SkinTone>('warm');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>();
  const [photoName, setPhotoName] = useState<string | undefined>();
  const [cameraError, setCameraError] = useState<string | null>(null);

  const handlePhotoUpload = (file?: File) => {
    if (!file) return;
    setCameraError(null);

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(String(reader.result));
      setPhotoName(file.name || 'camera-capture.jpg');
    };
    reader.onerror = () => {
      setCameraError('Could not read the selected image. Try another photo.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    setBodyInfo({
      height,
      weight,
      gender,
      stylePreference: style,
      skinTone,
      photoDataUrl: photoPreview,
      avatarProfile: generateAvatarProfile({
        gender,
        style,
        height,
        weight,
        photoPreview,
        photoName,
      }),
    });
    router.push('/avatar');
  };

  return (
    <div className="min-h-screen hero-gradient grid-pattern">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-3">
            Tell Us About <span className="gradient-text">You</span>
          </h1>
          <p className="text-text-secondary max-w-lg mx-auto">
            Enter your measurements and style preference so we can create your personalized avatar and recommendations.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Body Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-card p-8"
          >
            <h2 className="text-lg font-semibold text-text-primary mb-6 flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gold">
                <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Body Measurements
            </h2>

            {/* Gender Toggle */}
            <div className="mb-8">
              <label className="text-sm text-text-secondary mb-3 block">Gender</label>
              <div className="flex gap-2">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-200 ${
                      gender === g
                        ? 'bg-gold/15 text-gold border border-gold/30'
                        : 'bg-surface-2 text-text-muted border border-transparent hover:border-border'
                    }`}
                  >
                    {g === 'male' ? '♂ Male' : '♀ Female'}
                  </button>
                ))}
              </div>
            </div>

            {/* Height Slider */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm text-text-secondary">Height</label>
                <span className="text-lg font-bold text-gold">{height} cm</span>
              </div>
              <input
                type="range"
                min="140"
                max="210"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full h-2 bg-surface-3 rounded-full appearance-none cursor-pointer accent-gold"
                style={{
                  background: `linear-gradient(to right, #c9a84c ${((height - 140) / 70) * 100}%, #232329 ${((height - 140) / 70) * 100}%)`,
                }}
              />
              <div className="flex justify-between text-xs text-text-muted mt-1">
                <span>140 cm</span>
                <span>210 cm</span>
              </div>
            </div>

            {/* Weight Slider */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm text-text-secondary">Weight</label>
                <span className="text-lg font-bold text-gold">{weight} kg</span>
              </div>
              <input
                type="range"
                min="35"
                max="150"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full h-2 bg-surface-3 rounded-full appearance-none cursor-pointer accent-gold"
                style={{
                  background: `linear-gradient(to right, #c9a84c ${((weight - 35) / 115) * 100}%, #232329 ${((weight - 35) / 115) * 100}%)`,
                }}
              />
              <div className="flex justify-between text-xs text-text-muted mt-1">
                <span>35 kg</span>
                <span>150 kg</span>
              </div>
            </div>

            {/* Skin Tone */}
            <div>
              <label className="text-sm text-text-secondary mb-3 block">Skin Tone (for color matching)</label>
              <div className="flex gap-3">
                {skinToneOptions.map((tone) => (
                  <button
                    key={tone.value}
                    onClick={() => setSkinTone(tone.value)}
                    className={`flex-1 py-3 px-3 rounded-xl text-xs font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                      skinTone === tone.value
                        ? 'border-gold/30 bg-gold/10'
                        : 'border-transparent bg-surface-2 hover:border-border'
                    } border`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-white/10"
                      style={{ backgroundColor: tone.color }}
                    />
                    <span className={skinTone === tone.value ? 'text-gold' : 'text-text-muted'}>
                      {tone.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Style Preference */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="glass-card p-8"
          >
            <h2 className="text-lg font-semibold text-text-primary mb-6 flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gold">
                <path d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
              </svg>
              Style Preference
            </h2>

            <div className="space-y-3">
              {styleOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setStyle(option.value)}
                  className={`w-full p-4 rounded-xl text-left transition-all duration-200 flex items-center gap-4 ${
                    style === option.value
                      ? 'bg-gold/10 border border-gold/30'
                      : 'bg-surface-2 border border-transparent hover:border-border'
                  }`}
                >
                  <span className="text-2xl">{option.icon}</span>
                  <div>
                    <div className={`font-semibold text-sm ${style === option.value ? 'text-gold' : 'text-text-primary'}`}>
                      {option.label}
                    </div>
                    <div className="text-xs text-text-muted">{option.description}</div>
                  </div>
                  {style === option.value && (
                    <motion.div
                      layoutId="style-check"
                      className="ml-auto w-6 h-6 rounded-full bg-gold flex items-center justify-center"
                    >
                      <svg width="14" height="14" viewBox="0 0 20 20" fill="#08080a">
                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" />
                      </svg>
                    </motion.div>
                  )}
                </button>
              ))}
            </div>

            {/* Live camera + gallery upload */}
            <div className="mt-8 space-y-3">
              <label className="text-sm text-text-secondary mb-1 block">Live Camera Capture</label>
              <label className="block border border-dashed border-gold/30 rounded-xl p-4 hover:border-gold/50 hover:bg-gold/5 transition-colors cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="sr-only"
                  onChange={(event) => handlePhotoUpload(event.target.files?.[0])}
                />
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-surface-3 overflow-hidden border border-gold/20 flex items-center justify-center shrink-0">
                    {photoPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photoPreview} alt="Camera capture preview" className="w-full h-full object-cover" />
                    ) : (
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gold">
                        <path d="M6.75 4.5h10.5l1.5 2.25H19.5a2.25 2.25 0 012.25 2.25v9.75A2.25 2.25 0 0119.5 21h-15a2.25 2.25 0 01-2.25-2.25V9A2.25 2.25 0 014.5 6.75h1.5L6.75 4.5z" />
                        <circle cx="12" cy="13.5" r="3.25" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0 text-left">
                    <div className="text-sm font-semibold text-text-primary truncate">
                      {photoName ?? 'Open front camera'}
                    </div>
                    <div className="text-xs text-text-muted mt-1">
                      {photoPreview ? 'Capture ready for AI styling' : 'Uses device camera on mobile; file picker on desktop'}
                    </div>
                  </div>
                  <div className="ml-auto w-9 h-9 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center text-gold">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 7h4l2-3h6l2 3h4v12H3V7z" />
                      <circle cx="12" cy="13" r="3.25" />
                    </svg>
                  </div>
                </div>
              </label>

              <label className="text-sm text-text-secondary block">Or upload from gallery</label>
              <label className="block border border-dashed border-border rounded-xl px-4 py-3 hover:border-gold/30 transition-colors cursor-pointer text-sm text-text-secondary">
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => handlePhotoUpload(event.target.files?.[0])}
                />
                Choose an existing photo
              </label>

              {cameraError && (
                <p className="text-xs text-red-300/90">{cameraError}</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Summary & Submit */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8 glass-card p-6"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-text-muted">Height:</span>
                <span className="text-gold font-semibold">{height} cm</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-2">
                <span className="text-text-muted">Weight:</span>
                <span className="text-gold font-semibold">{weight} kg</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-2">
                <span className="text-text-muted">Style:</span>
                <span className="text-gold font-semibold capitalize">{style}</span>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              className="btn-primary text-base px-10 py-4 flex items-center gap-2 whitespace-nowrap"
            >
              Generate My Avatar
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" />
              </svg>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function generateAvatarProfile({
  gender,
  style,
  height,
  weight,
  photoPreview,
  photoName,
}: {
  gender: Gender;
  style: StylePreference;
  height: number;
  weight: number;
  photoPreview?: string;
  photoName?: string;
}): AvatarProfile {
  const bmi = weight / ((height / 100) ** 2);
  const nameHash = Array.from(photoName ?? style).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const faceShapes: FaceShape[] = ['oval', 'heart', 'square', 'round'];
  const faceShape = bmi > 27 ? 'round' : faceShapes[nameHash % faceShapes.length];
  const hairStyle: HairStyle =
    gender === 'female'
      ? style === 'formal' ? 'soft-bob' : 'long-layered'
      : style === 'formal' ? 'side-part' : 'short-textured';

  return {
    sourceImage: photoPreview,
    faceShape,
    hairStyle,
    hairColor: nameHash % 3 === 0 ? '#241611' : nameHash % 3 === 1 ? '#120f0d' : '#2b211b',
    matchConfidence: photoPreview ? 94 : 86,
    generationMode: photoPreview ? 'photo-ai' : 'measurement-ai',
  };
}

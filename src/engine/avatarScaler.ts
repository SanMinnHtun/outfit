import { BodyInfo, BodyType, Gender } from '@/context/types';
import { classifyBodyType } from './bodyCalculator';

export interface AvatarScale {
  overallScale: number;
  stature: number;
  shoulderWidth: number;
  chestWidth: number;
  waistWidth: number;
  hipWidth: number;
  torsoLength: number;
  legLength: number;
  armLength: number;
  neckLength: number;
  headScale: [number, number, number];
  faceDepth: number;
  torsoColor: string;
  pantsColor: string;
  shoesColor: string;
  skinTone: string;
  hairColor: string;
  outfitRoughness: number;
  outfitMetalness: number;
  bodyType: BodyType;
  gender: Gender;
  avatarProfile?: BodyInfo['avatarProfile'];
}

const BASE_HEIGHT = 170;

const SKIN_TONES: Record<string, string> = {
  warm: '#c58d63',
  cool: '#b88a79',
  neutral: '#c2a17a',
};

export type AvatarConfig = AvatarScale;

export function calculateAvatarScale(bodyInfo: BodyInfo): AvatarScale {
  const bodyType = classifyBodyType(bodyInfo);
  const heightRatio = bodyInfo.height / BASE_HEIGHT;
  const bmi = bodyInfo.weight / ((bodyInfo.height / 100) ** 2);
  const bodyWidth = getBodyWidth(bodyType);
  const mass = clamp((bmi - 21) / 18, -0.18, 0.42);
  const isFemale = bodyInfo.gender === 'female';
  const faceShape = bodyInfo.avatarProfile?.faceShape ?? 'oval';

  return {
    overallScale: clamp(heightRatio, 0.82, 1.18),
    stature: heightRatio,
    shoulderWidth: (isFemale ? 0.94 : 1.04) * bodyWidth + mass * 0.16,
    chestWidth: (isFemale ? 0.88 : 0.96) * bodyWidth + mass * 0.2,
    waistWidth: (isFemale ? 0.72 : 0.82) * bodyWidth + mass * 0.28,
    hipWidth: (isFemale ? 1.02 : 0.9) * bodyWidth + mass * 0.22,
    torsoLength: 1.04 + (heightRatio - 1) * 0.34,
    legLength: 1.24 + (heightRatio - 1) * 0.52,
    armLength: 1.08 + (heightRatio - 1) * 0.4,
    neckLength: isFemale ? 0.28 : 0.24,
    headScale: getHeadScale(faceShape, isFemale),
    faceDepth: faceShape === 'round' ? 0.36 : 0.34,
    torsoColor: '#2d2d2d',
    pantsColor: '#1a1a2e',
    shoesColor: '#1a1a1a',
    skinTone: SKIN_TONES[bodyInfo.skinTone] || SKIN_TONES.neutral,
    hairColor: bodyInfo.avatarProfile?.hairColor ?? '#17110e',
    outfitRoughness: 0.78,
    outfitMetalness: 0.02,
    bodyType,
    gender: bodyInfo.gender,
    avatarProfile: bodyInfo.avatarProfile,
  };
}

export function calculateAvatarConfig(bodyInfo: BodyInfo): AvatarConfig {
  return calculateAvatarScale(bodyInfo);
}

function getBodyWidth(bodyType: BodyType): number {
  switch (bodyType) {
    case 'slim': return 0.88;
    case 'average': return 1.0;
    case 'athletic': return 1.1;
    case 'plus': return 1.25;
  }
}

function getHeadScale(faceShape: string, isFemale: boolean): [number, number, number] {
  const base: [number, number, number] = isFemale ? [0.94, 1.03, 0.9] : [1, 1.04, 0.94];

  switch (faceShape) {
    case 'heart':
      return [base[0] * 0.98, base[1] * 1.02, base[2] * 0.96];
    case 'square':
      return [base[0] * 1.06, base[1] * 0.98, base[2] * 0.98];
    case 'round':
      return [base[0] * 1.04, base[1] * 0.96, base[2] * 1.02];
    default:
      return base;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

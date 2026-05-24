import type { ActiveOutfit, AiOutfitItem } from '@/types/fitmm-api';

export type Gender = 'male' | 'female';

export type StylePreference = 'streetwear' | 'casual' | 'formal' | 'traditional';

export type SkinTone = 'warm' | 'cool' | 'neutral';

export type BodyType = 'slim' | 'average' | 'athletic' | 'plus';

export type ClothingCategory = 'top' | 'bottom' | 'shoes' | 'accessory';

export type ClothingFit = 'slim' | 'regular' | 'oversized';

export type FaceShape = 'oval' | 'heart' | 'square' | 'round';

export type HairStyle = 'short-textured' | 'side-part' | 'long-layered' | 'soft-bob';

export interface AvatarProfile {
  sourceImage?: string;
  faceShape: FaceShape;
  hairStyle: HairStyle;
  hairColor: string;
  matchConfidence: number;
  generationMode: 'photo-ai' | 'measurement-ai';
}

export interface BodyInfo {
  height: number; // cm
  weight: number; // kg
  gender: Gender;
  stylePreference: StylePreference;
  skinTone: SkinTone;
  avatarProfile?: AvatarProfile;
  photoDataUrl?: string;
}

export interface SizeRecommendation {
  size: string;
  label: string;
}

export interface ClothingItem {
  id: string;
  name: string;
  brand: string;
  brandId: string;
  category: ClothingCategory;
  style: StylePreference;
  price: number; // MMK
  sizes: string[];
  color: string;
  colorHex: string;
  secondaryColorHex: string;
  image: string;
  buyLink: string;
  description: string;
  fit: ClothingFit;
}

export interface BrandMeta {
  id: string;
  name: string;
  logo: string;
  description: string;
  founded: number;
  tagline: string;
}

export interface OutfitRecommendation {
  top: ClothingItem;
  bottom: ClothingItem;
  shoes: ClothingItem;
  score: number;
  reason: string;
  lookId?: string;
  matchPercentage?: number;
  totalPriceMMK?: number;
  items?: AiOutfitItem[];
}

export interface UserState {
  bodyInfo: BodyInfo | null;
  recommendations: OutfitRecommendation[];
  selectedOutfit: OutfitRecommendation | null;
  bodyType: BodyType | null;
  recommendedSize: string | null;
  curationMessage: string | null;
  activeOutfit: ActiveOutfit | null;
  isGenerating: boolean;
  generationError: string | null;
}

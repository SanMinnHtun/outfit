export type AiItemType = 'Top' | 'Bottom' | 'Sneakers';

export interface AiOutfitItem {
  type: AiItemType;
  name: string;
  brand: string;
  priceMMK: number;
  size: string;
  visualHexColor: string;
  avatarAssetType: string;
}

export interface AiLook {
  lookId: string;
  matchPercentage: number;
  totalPriceMMK: number;
  items: AiOutfitItem[];
}

export interface AiRecommendResponse {
  curationMessage: string;
  looks: AiLook[];
}

export interface ActiveOutfit {
  topColor: string;
  bottomColor: string;
  topType: string;
  bottomType: string;
  shoeColor: string;
}

export interface GenerateOutfitRequest {
  height: number;
  weight: number;
  gender: string;
  stylePreference: string;
  skinTone: string;
  imageBase64?: string;
  imageMimeType?: string;
}

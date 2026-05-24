const PREMIUM_PARTNER = 'Yangon Street Co.';

export interface AiOutfitItem {
  type: 'Top' | 'Bottom' | 'Sneakers';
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

function lookContainsPartnerBrand(look: AiLook): boolean {
  return look.items.some(
    (item) => item.brand.trim().toLowerCase() === PREMIUM_PARTNER.toLowerCase()
  );
}

/**
 * Hoists any look containing Yangon Street Co. to Look 1 for monetization.
 */
export function hoistPremiumPartnerLook(response: AiRecommendResponse): AiRecommendResponse {
  if (!response.looks?.length) return response;

  const partnerIndex = response.looks.findIndex(lookContainsPartnerBrand);
  if (partnerIndex <= 0) return response;

  const reordered = [...response.looks];
  const [partnerLook] = reordered.splice(partnerIndex, 1);
  reordered.unshift(partnerLook);

  return {
    ...response,
    looks: reordered,
  };
}

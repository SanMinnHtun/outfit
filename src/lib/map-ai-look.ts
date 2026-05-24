import { ClothingFit, ClothingItem, OutfitRecommendation } from '@/context/types';
import { ActiveOutfit, AiLook, AiOutfitItem } from '@/types/fitmm-api';

const FIT_BY_ASSET: Record<string, ClothingFit> = {
  oversized_tee: 'oversized',
  boxy_hoodie: 'oversized',
  cropped_hoodie: 'regular',
  mandarin_shirt: 'regular',
  linen_shirt: 'regular',
  slim_polo: 'slim',
  cargo_pants: 'regular',
  wide_leg_trousers: 'oversized',
  slim_jeans: 'slim',
  joggers: 'regular',
  longyi_wrap: 'regular',
};

function inferFit(assetType: string): ClothingFit {
  return FIT_BY_ASSET[assetType] ?? (assetType.includes('oversized') ? 'oversized' : 'regular');
}

function darkenHex(hex: string, amount = 0.18): string {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) return hex;

  const channels = [0, 2, 4].map((offset) => {
    const value = parseInt(normalized.slice(offset, offset + 2), 16);
    return Math.max(0, Math.floor(value * (1 - amount)));
  });

  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function toClothingItem(item: AiOutfitItem, lookId: string, index: number): ClothingItem {
  const category =
    item.type === 'Top' ? 'top' : item.type === 'Bottom' ? 'bottom' : 'shoes';

  return {
    id: `${lookId}-${category}-${index}`,
    name: item.name,
    brand: item.brand,
    brandId: item.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category,
    style: 'streetwear',
    price: item.priceMMK,
    sizes: [item.size],
    color: item.name,
    colorHex: item.visualHexColor,
    secondaryColorHex: darkenHex(item.visualHexColor),
    image: '/images/products/placeholder.jpg',
    buyLink: '#',
    description: `${item.name} by ${item.brand}`,
    fit: inferFit(item.avatarAssetType),
  };
}

export function lookToActiveOutfit(look: AiLook): ActiveOutfit {
  const top = look.items.find((item) => item.type === 'Top');
  const bottom = look.items.find((item) => item.type === 'Bottom');
  const shoes = look.items.find((item) => item.type === 'Sneakers');

  return {
    topColor: top?.visualHexColor ?? '#1A1A24',
    bottomColor: bottom?.visualHexColor ?? '#2B2B35',
    topType: top?.avatarAssetType ?? 'oversized_tee',
    bottomType: bottom?.avatarAssetType ?? 'cargo_pants',
    shoeColor: shoes?.visualHexColor ?? '#3D3D46',
  };
}

export function lookToOutfitRecommendation(look: AiLook, curationMessage: string): OutfitRecommendation {
  const top = look.items.find((item) => item.type === 'Top');
  const bottom = look.items.find((item) => item.type === 'Bottom');
  const shoes = look.items.find((item) => item.type === 'Sneakers');

  if (!top || !bottom || !shoes) {
    throw new Error(`Look ${look.lookId} is missing required garment types`);
  }

  return {
    top: toClothingItem(top, look.lookId, 0),
    bottom: toClothingItem(bottom, look.lookId, 1),
    shoes: toClothingItem(shoes, look.lookId, 2),
    score: look.matchPercentage,
    reason: curationMessage,
    lookId: look.lookId,
    matchPercentage: look.matchPercentage,
    totalPriceMMK: look.totalPriceMMK,
    items: look.items,
  };
}

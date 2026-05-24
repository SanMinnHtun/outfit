import { BodyInfo, BodyType, ClothingItem, OutfitRecommendation, StylePreference } from '@/context/types';
import { classifyBodyType } from './bodyCalculator';
import { clothingCatalog } from '@/data/brands';

export function generateRecommendations(bodyInfo: BodyInfo): OutfitRecommendation[] {
  const bodyType = classifyBodyType(bodyInfo);
  const { stylePreference, skinTone } = bodyInfo;

  const tops = clothingCatalog.filter(item => item.category === 'top');
  const bottoms = clothingCatalog.filter(item => item.category === 'bottom');
  const shoes = clothingCatalog.filter(item => item.category === 'shoes');

  // Score each item based on body type, style, and skin tone compatibility
  const scoredTops = tops.map(item => ({
    item,
    score: scoreItem(item, bodyType, stylePreference, skinTone),
  })).sort((a, b) => b.score - a.score);

  const scoredBottoms = bottoms.map(item => ({
    item,
    score: scoreItem(item, bodyType, stylePreference, skinTone),
  })).sort((a, b) => b.score - a.score);

  const scoredShoes = shoes.map(item => ({
    item,
    score: scoreItem(item, bodyType, stylePreference, skinTone),
  })).sort((a, b) => b.score - a.score);

  // Generate top 3 outfit combinations
  const recommendations: OutfitRecommendation[] = [];

  for (let i = 0; i < Math.min(3, scoredTops.length); i++) {
    const top = scoredTops[i];
    const bottom = scoredBottoms[Math.min(i, scoredBottoms.length - 1)];
    const shoe = scoredShoes[Math.min(i, scoredShoes.length - 1)];

    const totalScore = (top.score + bottom.score + shoe.score) / 3;

    recommendations.push({
      top: top.item,
      bottom: bottom.item,
      shoes: shoe.item,
      score: totalScore,
      reason: generateReason(bodyType, stylePreference, top.item, i),
    });
  }

  return recommendations;
}

function scoreItem(
  item: ClothingItem,
  bodyType: BodyType,
  stylePreference: StylePreference,
  skinTone: string
): number {
  let score = 0;

  // Style match (highest weight)
  if (item.style === stylePreference) {
    score += 40;
  } else if (
    (stylePreference === 'streetwear' && item.style === 'casual') ||
    (stylePreference === 'casual' && item.style === 'streetwear') ||
    (stylePreference === 'formal' && item.style === 'casual') ||
    (stylePreference === 'traditional' && item.style === 'casual')
  ) {
    score += 20; // adjacent styles
  }

  // Body type + fit compatibility
  score += getBodyFitScore(bodyType, item.fit);

  // Skin tone + color compatibility
  score += getSkinToneScore(skinTone, item.colorHex);

  // Small random factor for variety
  score += Math.random() * 5;

  return score;
}

function getBodyFitScore(bodyType: BodyType, fit: string): number {
  const matrix: Record<BodyType, Record<string, number>> = {
    slim: { oversized: 30, regular: 20, slim: 10 },
    average: { regular: 30, slim: 25, oversized: 20 },
    athletic: { regular: 30, slim: 25, oversized: 15 },
    plus: { regular: 30, oversized: 25, slim: 10 },
  };
  return matrix[bodyType]?.[fit] ?? 15;
}

function getSkinToneScore(skinTone: string, colorHex: string): number {
  // Simplified: warm skin tones match warm colors, cool match cool
  const r = parseInt(colorHex.slice(1, 3), 16);
  const b = parseInt(colorHex.slice(5, 7), 16);

  const warmth = (r - b) / 255; // positive = warm, negative = cool

  if (skinTone === 'warm' && warmth > 0) return 15;
  if (skinTone === 'cool' && warmth < 0) return 15;
  if (skinTone === 'neutral') return 10;

  return 5;
}

function generateReason(
  bodyType: BodyType,
  style: StylePreference,
  topItem: ClothingItem,
  rank: number
): string {
  if (rank === 0) {
    const bodyReasons: Record<BodyType, string> = {
      slim: `The ${topItem.fit} fit creates visual volume for your lean frame`,
      average: `A balanced ${topItem.fit} cut complements your proportions perfectly`,
      athletic: `The structured ${topItem.fit} silhouette highlights your build`,
      plus: `This ${topItem.fit} fit creates a clean, streamlined look`,
    };
    return `Best match for your ${style} preference. ${bodyReasons[bodyType]}.`;
  }

  if (rank === 1) {
    return `A versatile alternative that pairs well with your body type. Great for mixing up your rotation.`;
  }

  return `A bold option to step outside your comfort zone while still flattering your frame.`;
}

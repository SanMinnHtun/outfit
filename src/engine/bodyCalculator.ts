import { BodyInfo, BodyType, SizeRecommendation } from '@/context/types';

export function calculateBMI(height: number, weight: number): number {
  const heightM = height / 100;
  return weight / (heightM * heightM);
}

export function classifyBodyType(bodyInfo: BodyInfo): BodyType {
  const bmi = calculateBMI(bodyInfo.height, bodyInfo.weight);

  if (bmi < 18.5) return 'slim';
  if (bmi < 24) return 'average';
  if (bmi < 27) return 'athletic';
  return 'plus';
}

export function recommendSize(bodyInfo: BodyInfo): SizeRecommendation {
  const bmi = calculateBMI(bodyInfo.height, bodyInfo.weight);
  const { height, gender } = bodyInfo;

  // Gender-adjusted sizing
  const heightOffset = gender === 'female' ? 5 : 0;
  const adjustedHeight = height - heightOffset;

  if (bmi < 18.5) {
    if (adjustedHeight < 165) return { size: 'XS', label: 'Extra Small' };
    if (adjustedHeight < 175) return { size: 'S', label: 'Small' };
    return { size: 'M', label: 'Medium' };
  }

  if (bmi < 24) {
    if (adjustedHeight < 165) return { size: 'S', label: 'Small' };
    if (adjustedHeight < 175) return { size: 'M', label: 'Medium' };
    return { size: 'L', label: 'Large' };
  }

  if (bmi < 27) {
    if (adjustedHeight < 165) return { size: 'M', label: 'Medium' };
    if (adjustedHeight < 175) return { size: 'L', label: 'Large' };
    return { size: 'XL', label: 'Extra Large' };
  }

  if (adjustedHeight < 165) return { size: 'L', label: 'Large' };
  if (adjustedHeight < 175) return { size: 'XL', label: 'Extra Large' };
  return { size: 'XXL', label: 'Double Extra Large' };
}

export function getBodyDescription(bodyType: BodyType): string {
  switch (bodyType) {
    case 'slim':
      return 'Lean build — oversized and layered fits create great visual balance';
    case 'average':
      return 'Balanced proportions — most fits work well, try tailored or relaxed styles';
    case 'athletic':
      return 'Strong build — structured fits and straight cuts highlight your frame';
    case 'plus':
      return 'Full build — vertical lines and monochrome outfits create a sleek silhouette';
  }
}

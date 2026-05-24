import { BodyInfo } from '@/context/types';
import { AiRecommendResponse, GenerateOutfitRequest } from '@/types/fitmm-api';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:4000';

function splitDataUrl(dataUrl?: string): { imageBase64?: string; imageMimeType?: string } {
  if (!dataUrl?.startsWith('data:')) return {};

  const [meta, payload] = dataUrl.split(',');
  const mimeMatch = meta.match(/data:(.*?);base64/);

  return {
    imageBase64: payload,
    imageMimeType: mimeMatch?.[1] ?? 'image/jpeg',
  };
}

export function buildGenerateOutfitPayload(bodyInfo: BodyInfo): GenerateOutfitRequest {
  const { imageBase64, imageMimeType } = splitDataUrl(bodyInfo.photoDataUrl ?? bodyInfo.avatarProfile?.sourceImage);

  return {
    height: bodyInfo.height,
    weight: bodyInfo.weight,
    gender: bodyInfo.gender,
    stylePreference: bodyInfo.stylePreference,
    skinTone: bodyInfo.skinTone,
    imageBase64,
    imageMimeType,
  };
}

export async function fetchOutfitRecommendations(bodyInfo: BodyInfo): Promise<AiRecommendResponse> {
  const response = await fetch(`${BACKEND_URL}/api/generate-outfit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildGenerateOutfitPayload(bodyInfo)),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || `Outfit generation failed (${response.status})`);
  }

  return response.json() as Promise<AiRecommendResponse>;
}

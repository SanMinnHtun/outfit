import axios from 'axios';
import type { AiRecommendResponse } from './brand-sorter.js';

export interface GenerateOutfitRequest {
  height: number;
  weight: number;
  gender: string;
  stylePreference: string;
  skinTone: string;
  imageBase64?: string;
  imageMimeType?: string;
}

const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? 'http://localhost:8000';

export async function requestAiRecommendations(
  payload: GenerateOutfitRequest
): Promise<AiRecommendResponse> {
  const { data } = await axios.post<AiRecommendResponse>(
    `${AI_SERVICE_URL}/api/ai/recommend`,
    payload,
    {
      timeout: 60_000,
      headers: { 'Content-Type': 'application/json' },
    }
  );

  return data;
}

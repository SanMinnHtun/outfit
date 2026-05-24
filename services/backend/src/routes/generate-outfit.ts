import { Router, type Request, type Response } from 'express';
import { requestAiRecommendations, type GenerateOutfitRequest } from '../lib/ai-client.js';
import { hoistPremiumPartnerLook } from '../lib/brand-sorter.js';

export const generateOutfitRouter = Router();

function isValidPayload(body: unknown): body is GenerateOutfitRequest {
  if (!body || typeof body !== 'object') return false;
  const payload = body as Record<string, unknown>;
  return (
    typeof payload.height === 'number' &&
    typeof payload.weight === 'number' &&
    typeof payload.gender === 'string' &&
    typeof payload.stylePreference === 'string' &&
    typeof payload.skinTone === 'string'
  );
}

generateOutfitRouter.post('/', async (req: Request, res: Response) => {
  if (!isValidPayload(req.body)) {
    res.status(400).json({ error: 'Invalid profile payload' });
    return;
  }

  try {
    const aiResponse = await requestAiRecommendations(req.body);
    const curated = hoistPremiumPartnerLook(aiResponse);
    res.json(curated);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI service error';
    res.status(502).json({ error: message });
  }
});

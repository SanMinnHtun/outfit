'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from 'react';
import { BodyInfo, OutfitRecommendation, UserState } from './types';
import { classifyBodyType, recommendSize } from '@/engine/bodyCalculator';
import { generateRecommendations } from '@/engine/recommender';
import { fetchOutfitRecommendations } from '@/lib/api-client';
import { lookToActiveOutfit, lookToOutfitRecommendation } from '@/lib/map-ai-look';
import { ActiveOutfit } from '@/types/fitmm-api';

interface UserContextType extends UserState {
  setBodyInfo: (info: BodyInfo) => void;
  generateOutfits: () => Promise<void>;
  selectOutfit: (outfit: OutfitRecommendation) => void;
  setActiveOutfit: (outfit: ActiveOutfit) => void;
  reset: () => void;
}

const defaultState: UserState = {
  bodyInfo: null,
  recommendations: [],
  selectedOutfit: null,
  bodyType: null,
  recommendedSize: null,
  curationMessage: null,
  activeOutfit: null,
  isGenerating: false,
  generationError: null,
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(defaultState);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const setBodyInfo = useCallback((info: BodyInfo) => {
    const bodyType = classifyBodyType(info);
    const size = recommendSize(info);

    setState((prev) => ({
      ...prev,
      bodyInfo: info,
      bodyType,
      recommendedSize: size.size,
      recommendations: [],
      selectedOutfit: null,
      curationMessage: null,
      activeOutfit: null,
      generationError: null,
    }));
  }, []);

  const generateOutfits = useCallback(async () => {
    const profile = stateRef.current.bodyInfo;
    const recommendedSizeSnapshot = stateRef.current.recommendedSize;

    if (!profile) return;

    setState((prev) => ({ ...prev, isGenerating: true, generationError: null }));

    try {
      const aiResponse = await fetchOutfitRecommendations(profile);
      const recommendations = aiResponse.looks.map((look) =>
        lookToOutfitRecommendation(look, aiResponse.curationMessage)
      );
      const selectedOutfit = recommendations[0] ?? null;
      const activeOutfit = aiResponse.looks[0] ? lookToActiveOutfit(aiResponse.looks[0]) : null;

      setState((prev) => ({
        ...prev,
        recommendations,
        selectedOutfit,
        curationMessage: aiResponse.curationMessage,
        activeOutfit,
        isGenerating: false,
        generationError: null,
      }));
    } catch (error) {
      const recommendations = generateRecommendations(profile);
      const selectedOutfit = recommendations[0] ?? null;
      const activeOutfit = selectedOutfit
        ? lookToActiveOutfit({
            lookId: 'fallback-1',
            matchPercentage: Math.round(selectedOutfit.score),
            totalPriceMMK:
              selectedOutfit.totalPriceMMK ??
              selectedOutfit.top.price + selectedOutfit.bottom.price + selectedOutfit.shoes.price,
            items: [
              {
                type: 'Top',
                name: selectedOutfit.top.name,
                brand: selectedOutfit.top.brand,
                priceMMK: selectedOutfit.top.price,
                size: recommendedSizeSnapshot ?? 'M',
                visualHexColor: selectedOutfit.top.colorHex,
                avatarAssetType: 'oversized_tee',
              },
              {
                type: 'Bottom',
                name: selectedOutfit.bottom.name,
                brand: selectedOutfit.bottom.brand,
                priceMMK: selectedOutfit.bottom.price,
                size: recommendedSizeSnapshot ?? 'M',
                visualHexColor: selectedOutfit.bottom.colorHex,
                avatarAssetType: 'cargo_pants',
              },
              {
                type: 'Sneakers',
                name: selectedOutfit.shoes.name,
                brand: selectedOutfit.shoes.brand,
                priceMMK: selectedOutfit.shoes.price,
                size: profile.gender === 'female' ? '7' : '9',
                visualHexColor: selectedOutfit.shoes.colorHex,
                avatarAssetType: 'low_top_sneakers',
              },
            ],
          })
        : null;

      setState((prev) => ({
        ...prev,
        recommendations,
        selectedOutfit,
        activeOutfit,
        curationMessage: 'Local Myanmar catalog curation (AI service offline).',
        isGenerating: false,
        generationError: error instanceof Error ? error.message : 'AI service unavailable',
      }));
    }
  }, []);

  const selectOutfit = useCallback((outfit: OutfitRecommendation) => {
    const activeOutfit =
      outfit.items && outfit.lookId
        ? lookToActiveOutfit({
            lookId: outfit.lookId,
            matchPercentage: outfit.matchPercentage ?? outfit.score,
            totalPriceMMK:
              outfit.totalPriceMMK ?? outfit.top.price + outfit.bottom.price + outfit.shoes.price,
            items: outfit.items,
          })
        : lookToActiveOutfit({
            lookId: outfit.lookId ?? 'selected',
            matchPercentage: outfit.matchPercentage ?? outfit.score,
            totalPriceMMK: outfit.top.price + outfit.bottom.price + outfit.shoes.price,
            items: [
              {
                type: 'Top',
                name: outfit.top.name,
                brand: outfit.top.brand,
                priceMMK: outfit.top.price,
                size: 'M',
                visualHexColor: outfit.top.colorHex,
                avatarAssetType: 'oversized_tee',
              },
              {
                type: 'Bottom',
                name: outfit.bottom.name,
                brand: outfit.bottom.brand,
                priceMMK: outfit.bottom.price,
                size: 'M',
                visualHexColor: outfit.bottom.colorHex,
                avatarAssetType: 'cargo_pants',
              },
              {
                type: 'Sneakers',
                name: outfit.shoes.name,
                brand: outfit.shoes.brand,
                priceMMK: outfit.shoes.price,
                size: '9',
                visualHexColor: outfit.shoes.colorHex,
                avatarAssetType: 'low_top_sneakers',
              },
            ],
          });

    setState((prev) => ({ ...prev, selectedOutfit: outfit, activeOutfit }));
  }, []);

  const setActiveOutfit = useCallback((outfit: ActiveOutfit) => {
    setState((prev) => ({ ...prev, activeOutfit: outfit }));
  }, []);

  const reset = useCallback(() => {
    setState(defaultState);
  }, []);

  return (
    <UserContext.Provider
      value={{
        ...state,
        setBodyInfo,
        generateOutfits,
        selectOutfit,
        setActiveOutfit,
        reset,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

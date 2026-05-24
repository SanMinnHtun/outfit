'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { BodyInfo, OutfitRecommendation, UserState } from './types';
import { classifyBodyType, recommendSize } from '@/engine/bodyCalculator';
import { generateRecommendations } from '@/engine/recommender';

interface UserContextType extends UserState {
  setBodyInfo: (info: BodyInfo) => void;
  selectOutfit: (outfit: OutfitRecommendation) => void;
  reset: () => void;
}

const defaultState: UserState = {
  bodyInfo: null,
  recommendations: [],
  selectedOutfit: null,
  bodyType: null,
  recommendedSize: null,
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(defaultState);

  const setBodyInfo = useCallback((info: BodyInfo) => {
    const bodyType = classifyBodyType(info);
    const size = recommendSize(info);
    const recommendations = generateRecommendations(info);

    setState({
      bodyInfo: info,
      bodyType,
      recommendedSize: size.size,
      recommendations,
      selectedOutfit: recommendations[0] || null,
    });
  }, []);

  const selectOutfit = useCallback((outfit: OutfitRecommendation) => {
    setState(prev => ({ ...prev, selectedOutfit: outfit }));
  }, []);

  const reset = useCallback(() => {
    setState(defaultState);
  }, []);

  return (
    <UserContext.Provider value={{ ...state, setBodyInfo, selectOutfit, reset }}>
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

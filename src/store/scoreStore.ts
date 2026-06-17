import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ScoreState, GameResult } from '../types';

export const useScoreStore = create<ScoreState>()(
  persist(
    (set, get) => ({
      results: [],

      addResult: (result: GameResult) => {
        set(state => {
          const existingIndex = state.results.findIndex(
            r => r.levelId === result.levelId && r.timestamp === result.timestamp
          );
          if (existingIndex >= 0) {
            return state;
          }
          return {
            results: [...state.results, result].sort((a, b) => b.timestamp - a.timestamp),
          };
        });
      },

      getBestResult: (levelId: number) => {
        const levelResults = get().results.filter(r => r.levelId === levelId);
        if (levelResults.length === 0) return null;
        return levelResults.reduce((best, current) =>
          current.totalScore > best.totalScore ? current : best
        );
      },

      getLevelStars: (levelId: number) => {
        const bestResult = get().getBestResult(levelId);
        return bestResult?.stars || 0;
      },

      clearScores: () => {
        set({ results: [] });
      },
    }),
    {
      name: 'market-scheduler-scores',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export const getUnlockedLevelIds = (): number[] => {
  const state = useScoreStore.getState();
  const unlockedLevels: number[] = [1];
  
  for (let i = 1; i < 5; i++) {
    const stars = state.getLevelStars(i);
    if (stars >= 1) {
      unlockedLevels.push(i + 1);
    }
  }
  
  return unlockedLevels;
};

export const isLevelUnlocked = (levelId: number): boolean => {
  if (levelId === 1) return true;
  const unlockedLevels = getUnlockedLevelIds();
  return unlockedLevels.includes(levelId);
};

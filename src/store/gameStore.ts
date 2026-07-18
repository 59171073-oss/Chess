import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelCompletion } from '@/types';
import { CHARACTER_LEVELS } from '@/data/areas';
import { AREAS } from '@/data/areas';

interface GameStore {
  completedLevels: Record<number, LevelCompletion>;
  unlockedLevel: number;

  completeLevel: (levelId: number, stars: number, usedHint: boolean, steps: number) => void;
  resetProgress: () => void;
  isLevelUnlocked: (levelId: number) => boolean;
  getLevelStars: (levelId: number) => number;
  getCompletedCount: () => number;
  getTotalStars: () => number;
  getCharacterLevel: () => number;
  getUnlockedBadges: () => string[];
  isBadgeUnlocked: (areaId: string) => boolean;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      completedLevels: {},
      unlockedLevel: 1,

      completeLevel: (levelId, stars, usedHint, steps) => {
        set((state) => {
          const existing = state.completedLevels[levelId];
          // 只保留更好的成绩
          const newCompletion: LevelCompletion = {
            stars: existing ? Math.max(existing.stars, stars) : stars,
            usedHint: existing ? existing.usedHint && usedHint : usedHint,
            steps: existing ? Math.min(existing.steps, steps) : steps,
          };
          return {
            completedLevels: { ...state.completedLevels, [levelId]: newCompletion },
            unlockedLevel: Math.max(state.unlockedLevel, levelId + 1),
          };
        });
      },

      resetProgress: () => {
        set({ completedLevels: {}, unlockedLevel: 1 });
      },

      isLevelUnlocked: (levelId) => {
        const state = get();
        return levelId <= state.unlockedLevel;
      },

      getLevelStars: (levelId) => {
        const state = get();
        return state.completedLevels[levelId]?.stars ?? 0;
      },

      getCompletedCount: () => {
        return Object.keys(get().completedLevels).length;
      },

      getTotalStars: () => {
        const state = get();
        return Object.values(state.completedLevels).reduce((sum, c) => sum + c.stars, 0);
      },

      getCharacterLevel: () => {
        const completed = get().getCompletedCount();
        let level = 1;
        for (const cl of CHARACTER_LEVELS) {
          if (completed >= cl.unlockCondition) {
            level = cl.level;
          }
        }
        return level;
      },

      isBadgeUnlocked: (areaId) => {
        const area = AREAS.find((a) => a.id === areaId);
        if (!area) return false;
        const state = get();
        for (let i = area.levelRange[0]; i <= area.levelRange[1]; i++) {
          if (!state.completedLevels[i]) return false;
        }
        return true;
      },

      getUnlockedBadges: () => {
        return AREAS.filter((a) => get().isBadgeUnlocked(a.id)).map((a) => a.id);
      },
    }),
    {
      name: 'chess-game-progress',
    },
  ),
);

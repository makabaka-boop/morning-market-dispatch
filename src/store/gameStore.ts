import { create } from 'zustand';
import { GameState, Level, Stall, RestockStep, GameEvent, PlanReference } from '../types';
import { generateDispatchPlan, evaluatePlanReference } from '../utils/gameUtils';

const initialState: Omit<GameState, 'setLevel' | 'updateStallOrder' | 'updateRestockRoute' | 'updateStall' | 'resolveEvent' | 'togglePause' | 'incrementConflict' | 'startGame' | 'completeGame' | 'resetGame' | 'clearLevel' | 'setGameTime' | 'triggerEvent' | 'markPlanViewed' | 'getPlanReference'> = {
  currentLevel: null,
  stalls: [],
  stallOrder: [],
  restockRoute: [],
  events: [],
  isPaused: false,
  gameTime: 0,
  conflictCount: 0,
  conflictIds: [],
  isGameStarted: false,
  isGameComplete: false,
  planViewed: false,
};

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  setLevel: (level: Level) => {
    const stalls = level.stalls.map(s => ({ ...s, status: 'pending' as const }));
    const stallOrder = stalls.map(s => s.id);
    const restockRoute = stalls
      .filter(s => s.needsRestock)
      .map((s, i) => ({
        id: `route-${s.id}`,
        stallId: s.id,
        stallName: s.name,
        order: i + 1,
        distance: s.restockDistance,
        status: 'pending' as const,
      }));
    const events = level.events.map(e => ({ ...e, resolved: false }));

    set({
      currentLevel: level,
      stalls,
      stallOrder,
      restockRoute,
      events,
      isPaused: false,
      gameTime: 0,
      conflictCount: 0,
      conflictIds: [],
      isGameStarted: false,
      isGameComplete: false,
      planViewed: false,
    });
  },

  updateStallOrder: (stallIds: string[]) => {
    set({ stallOrder: stallIds });
  },

  updateRestockRoute: (steps: RestockStep[]) => {
    const updatedSteps = steps.map((step, index) => ({
      ...step,
      order: index + 1,
    }));
    set({ restockRoute: updatedSteps });
  },

  updateStall: (stallId: string, updates: Partial<Stall>) => {
    set(state => ({
      stalls: state.stalls.map(s =>
        s.id === stallId ? { ...s, ...updates } : s
      ),
    }));
  },

  resolveEvent: (eventId: string) => {
    set(state => ({
      events: state.events.map(e =>
        e.id === eventId ? { ...e, resolved: true } : e
      ),
    }));
  },

  togglePause: () => {
    set(state => ({ isPaused: !state.isPaused }));
  },

  incrementConflict: (conflictId: string) => {
    set(state => {
      if (state.conflictIds.includes(conflictId)) return state;
      return {
        conflictCount: state.conflictCount + 1,
        conflictIds: [...state.conflictIds, conflictId],
      };
    });
  },

  startGame: () => {
    set({ isGameStarted: true, isPaused: false });
  },

  completeGame: () => {
    set({ isGameComplete: true, isPaused: true });
  },

  resetGame: () => {
    const { currentLevel } = get();
    if (currentLevel) {
      get().setLevel(currentLevel);
    }
  },

  clearLevel: () => {
    set(initialState);
  },

  setGameTime: (time: number) => {
    set({ gameTime: time });
  },

  triggerEvent: (eventId: string) => {
    set(state => ({
      events: state.events.map(e =>
        e.id === eventId ? { ...e, triggered: true } : e
      ),
    }));
  },

  markPlanViewed: () => {
    set({ planViewed: true });
  },

  getPlanReference: (): PlanReference | null => {
    const state = get();
    if (!state.currentLevel) return null;

    const plan = generateDispatchPlan(state.stalls, state.events);
    return evaluatePlanReference(
      plan,
      state.stallOrder,
      state.restockRoute,
      state.events,
      state.planViewed
    );
  },
}));

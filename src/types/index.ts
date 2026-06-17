export type StallType = 'vegetable' | 'meat' | 'seafood' | 'fruit' | 'drygoods' | 'snack';

export type StallStatus = 'pending' | 'scheduled' | 'completed' | 'delayed' | 'suspended';

export type EventType = 'late_owner' | 'hot_category' | 'low_stock' | 'cleanup' | 'temp_suspend';

export type StepStatus = 'pending' | 'in_progress' | 'completed';

export interface Stall {
  id: string;
  name: string;
  type: StallType;
  position: number;
  setupTime: number;
  restockTime: number;
  restockDistance: number;
  priority: number;
  status: StallStatus;
  isLate?: boolean;
  needsRestock?: boolean;
  isHotCategory?: boolean;
  isMainPath?: boolean;
  restockOrder?: number;
}

export interface GameEvent {
  id: string;
  type: EventType;
  stallId: string;
  timeTrigger: number;
  description: string;
  resolved: boolean;
  triggered?: boolean;
  penaltyTime?: number;
}

export interface RestockStep {
  id: string;
  stallId: string;
  stallName: string;
  order: number;
  distance: number;
  status: StepStatus;
}

export interface Level {
  id: number;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  stalls: Stall[];
  timeLimit: number;
  targetMainPathTime: number;
  targetRestockEfficiency: number;
  events: GameEvent[];
  starThresholds: {
    oneStar: number;
    twoStar: number;
    threeStar: number;
  };
  unlocked: boolean;
}

export interface PlanTip {
  id: string;
  type: 'priority' | 'restock' | 'event' | 'warning';
  title: string;
  description: string;
  targetStallIds?: string[];
  impact: 'high' | 'medium' | 'low';
}

export interface DispatchPlan {
  priorityStalls: string[];
  suggestedRestockOrder: string[];
  criticalEvents: string[];
  tips: PlanTip[];
  summary: string;
}

export interface PlanReference {
  planViewed: boolean;
  priorityStallsFollowed: boolean;
  restockOrderFollowed: boolean;
  eventsHandled: boolean;
  keyObjectivesMet: number;
  totalKeyObjectives: number;
}

export interface GameResult {
  levelId: number;
  timestamp: number;
  mainPathTime: number;
  restockEfficiency: number;
  conflictCount: number;
  delayedStallRatio: number;
  totalScore: number;
  stars: number;
  restockRoute: RestockStep[];
  stallOrder: string[];
  planReference?: PlanReference;
}

export interface GameState {
  currentLevel: Level | null;
  stalls: Stall[];
  stallOrder: string[];
  restockRoute: RestockStep[];
  events: GameEvent[];
  isPaused: boolean;
  gameTime: number;
  conflictCount: number;
  conflictIds: string[];
  isGameStarted: boolean;
  isGameComplete: boolean;
  planViewed: boolean;
  
  setLevel: (level: Level) => void;
  updateStallOrder: (stallIds: string[]) => void;
  updateRestockRoute: (steps: RestockStep[]) => void;
  updateStall: (stallId: string, updates: Partial<Stall>) => void;
  resolveEvent: (eventId: string) => void;
  togglePause: () => void;
  incrementConflict: (conflictId: string) => void;
  startGame: () => void;
  completeGame: () => void;
  resetGame: () => void;
  clearLevel: () => void;
  setGameTime: (time: number) => void;
  triggerEvent: (eventId: string) => void;
  markPlanViewed: () => void;
  getPlanReference: () => PlanReference | null;
}

export interface ScoreState {
  results: GameResult[];
  addResult: (result: GameResult) => void;
  getBestResult: (levelId: number) => GameResult | null;
  getLevelStars: (levelId: number) => number;
  clearScores: () => void;
}

export const STALL_TYPE_CONFIG: Record<StallType, { name: string; emoji: string; color: string }> = {
  vegetable: { name: '蔬菜', emoji: '🥬', color: 'bg-green-100 text-green-700' },
  meat: { name: '肉类', emoji: '🥩', color: 'bg-red-100 text-red-700' },
  seafood: { name: '海鲜', emoji: '🦐', color: 'bg-blue-100 text-blue-700' },
  fruit: { name: '水果', emoji: '🍎', color: 'bg-pink-100 text-pink-700' },
  drygoods: { name: '干货', emoji: '🥜', color: 'bg-amber-100 text-amber-700' },
  snack: { name: '小吃', emoji: '🍢', color: 'bg-orange-100 text-orange-700' },
};

export const EVENT_TYPE_CONFIG: Record<EventType, { name: string; emoji: string }> = {
  late_owner: { name: '摊主迟到', emoji: '⏰' },
  hot_category: { name: '热门抢位', emoji: '🔥' },
  low_stock: { name: '补货不足', emoji: '📦' },
  cleanup: { name: '临时清理', emoji: '🧹' },
  temp_suspend: { name: '临时停售', emoji: '🚫' },
};

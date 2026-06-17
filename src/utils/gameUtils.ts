import { Stall, RestockStep, Level, GameResult, GameEvent, DispatchPlan, PlanTip, PlanReference } from '../types';

export const calculateMainPathTime = (
  stalls: Stall[],
  stallOrder: string[],
  events: GameEvent[]
): number => {
  const mainPathStalls = stalls.filter(s => s.isMainPath);
  const sortedMainPathStalls = stallOrder
    .map(id => stalls.find(s => s.id === id))
    .filter((s): s is Stall => s !== undefined && s.isMainPath);

  let totalTime = 0;
  sortedMainPathStalls.forEach(stall => {
    totalTime += stall.setupTime;
    
    if (stall.isLate) {
      const lateEvent = events.find(e => e.type === 'late_owner' && e.stallId === stall.id);
      totalTime += lateEvent?.penaltyTime || 10;
    }
  });

  const cleanupEvents = events.filter(e => e.type === 'cleanup' && e.triggered && !e.resolved);
  cleanupEvents.forEach(event => {
    totalTime += event.penaltyTime || 5;
  });

  const suspendEvents = events.filter(e => e.type === 'temp_suspend' && e.triggered && !e.resolved);
  suspendEvents.forEach(event => {
    totalTime += event.penaltyTime || 10;
  });

  return totalTime;
};

export const calculateRestockEfficiency = (
  restockRoute: RestockStep[],
  stalls: Stall[]
): number => {
  if (restockRoute.length === 0) return 100;

  const actualDistance = restockRoute.reduce((sum, step) => sum + step.distance, 0);
  
  const restockStalls = stalls.filter(s => s.needsRestock);
  const idealDistance = calculateIdealRestockDistance(restockStalls);

  if (actualDistance === 0) return 100;
  
  const efficiency = (idealDistance / actualDistance) * 100;
  return Math.min(100, Math.round(efficiency * 10) / 10);
};

const calculateIdealRestockDistance = (stalls: Stall[]): number => {
  if (stalls.length <= 1) {
    return stalls.reduce((sum, s) => sum + s.restockDistance, 0);
  }

  const sortedByPosition = [...stalls].sort((a, b) => a.position - b.position);
  let totalDistance = 0;
  
  for (let i = 0; i < sortedByPosition.length - 1; i++) {
    const avgDistance = (sortedByPosition[i].restockDistance + sortedByPosition[i + 1].restockDistance) / 2;
    const positionDiff = Math.abs(sortedByPosition[i].position - sortedByPosition[i + 1].position);
    totalDistance += avgDistance * (1 + positionDiff * 0.1);
  }

  return Math.round(totalDistance);
};

export const calculateDelayedStallRatio = (
  stalls: Stall[],
  stallOrder: string[]
): number => {
  if (stalls.length === 0) return 0;

  const priorityOrder = [...stalls].sort((a, b) => a.priority - b.priority);
  let delayedCount = 0;

  priorityOrder.forEach((stall, idealIndex) => {
    const actualIndex = stallOrder.indexOf(stall.id);
    if (actualIndex > idealIndex + 2) {
      delayedCount++;
    }
  });

  const hotCategoryStalls = stalls.filter(s => s.isHotCategory);
  hotCategoryStalls.forEach(stall => {
    const actualIndex = stallOrder.indexOf(stall.id);
    if (actualIndex >= Math.floor(stallOrder.length / 2)) {
      delayedCount++;
    }
  });

  return Math.round((delayedCount / stalls.length) * 100 * 10) / 10;
};

export const calculateTotalScore = (
  mainPathTime: number,
  targetMainPathTime: number,
  restockEfficiency: number,
  targetRestockEfficiency: number,
  conflictCount: number,
  delayedStallRatio: number,
  unresolvedEvents: number
): number => {
  const mainPathScore = Math.max(0, 100 - Math.max(0, (mainPathTime - targetMainPathTime) / targetMainPathTime * 50));
  
  const efficiencyScore = Math.min(100, (restockEfficiency / targetRestockEfficiency) * 100);
  
  const conflictPenalty = conflictCount * 10;
  
  const delayedPenalty = delayedStallRatio * 0.5;
  
  const eventPenalty = unresolvedEvents * 15;

  const totalScore = 
    mainPathScore * 0.35 +
    efficiencyScore * 0.35 -
    conflictPenalty -
    delayedPenalty -
    eventPenalty;

  return Math.max(0, Math.round(totalScore * 10) / 10);
};

export const calculateStars = (totalScore: number, starThresholds: { oneStar: number; twoStar: number; threeStar: number }): number => {
  if (totalScore >= starThresholds.threeStar) return 3;
  if (totalScore >= starThresholds.twoStar) return 2;
  if (totalScore >= starThresholds.oneStar) return 1;
  return 0;
};

export const generateGameResult = (
  level: Level,
  stalls: Stall[],
  stallOrder: string[],
  restockRoute: RestockStep[],
  events: GameEvent[],
  conflictCount: number,
  planReference?: PlanReference
): GameResult => {
  const mainPathTime = calculateMainPathTime(stalls, stallOrder, events);
  const restockEfficiency = calculateRestockEfficiency(restockRoute, stalls);
  const delayedStallRatio = calculateDelayedStallRatio(stalls, stallOrder);
  const unresolvedEvents = events.filter(e => e.triggered && !e.resolved).length;
  
  const totalScore = calculateTotalScore(
    mainPathTime,
    level.targetMainPathTime,
    restockEfficiency,
    level.targetRestockEfficiency,
    conflictCount,
    delayedStallRatio,
    unresolvedEvents
  );

  const stars = calculateStars(totalScore, level.starThresholds);

  return {
    levelId: level.id,
    timestamp: Date.now(),
    mainPathTime,
    restockEfficiency,
    conflictCount,
    delayedStallRatio,
    totalScore,
    stars,
    restockRoute,
    stallOrder,
    planReference,
  };
};

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const getDifficultyLabel = (difficulty: 'easy' | 'medium' | 'hard'): { label: string; color: string } => {
  const config = {
    easy: { label: '简单', color: 'bg-green-100 text-green-700' },
    medium: { label: '中等', color: 'bg-yellow-100 text-yellow-700' },
    hard: { label: '困难', color: 'bg-red-100 text-red-700' },
  };
  return config[difficulty];
};

export const generateDispatchPlan = (stalls: Stall[], events: GameEvent[]): DispatchPlan => {
  const tips: PlanTip[] = [];
  let tipId = 0;

  const mainPathStalls = stalls.filter(s => s.isMainPath);
  const hotCategoryStalls = stalls.filter(s => s.isHotCategory);
  const lateStalls = stalls.filter(s => s.isLate);
  const restockStalls = stalls.filter(s => s.needsRestock);
  const triggeredEvents = events.filter(e => e.triggered);
  const untriggeredEvents = events.filter(e => !e.triggered);

  const priorityStalls: string[] = [];
  mainPathStalls.forEach(s => {
    if (!lateStalls.find(ls => ls.id === s.id)) {
      priorityStalls.push(s.id);
    }
  });
  hotCategoryStalls.forEach(s => {
    if (!priorityStalls.includes(s.id)) {
      priorityStalls.push(s.id);
    }
  });

  if (mainPathStalls.length > 0) {
    const lateMainPath = mainPathStalls.filter(s => s.isLate);
    if (lateMainPath.length > 0) {
      tips.push({
        id: `tip-${++tipId}`,
        type: 'warning',
        title: '主通道摊主迟到',
        description: `${lateMainPath.map(s => s.name).join('、')} 摊主迟到，建议调整顺序避免主通道堵塞`,
        targetStallIds: lateMainPath.map(s => s.id),
        impact: 'high',
      });
    } else {
      tips.push({
        id: `tip-${++tipId}`,
        type: 'priority',
        title: '优先开启主通道',
        description: `主通道摊位 (${mainPathStalls.map(s => s.name).join('、')}) 建议优先安排，提升主通道开启效率`,
        targetStallIds: mainPathStalls.map(s => s.id),
        impact: 'high',
      });
    }
  }

  if (hotCategoryStalls.length > 0) {
    tips.push({
      id: `tip-${++tipId}`,
      type: 'priority',
      title: '热门品类优先',
      description: `${hotCategoryStalls.map(s => s.name).join('、')} 是今日热门，靠前安排可吸引客流、增加评分`,
      targetStallIds: hotCategoryStalls.map(s => s.id),
      impact: 'high',
    });
  }

  const suggestedRestockOrder = [...restockStalls]
    .sort((a, b) => {
      if (a.isMainPath && !b.isMainPath) return -1;
      if (!a.isMainPath && b.isMainPath) return 1;
      return a.restockDistance - b.restockDistance;
    })
    .map(s => s.id);

  if (restockStalls.length > 0) {
    const mainPathRestock = restockStalls.filter(s => s.isMainPath);
    if (mainPathRestock.length > 0) {
      tips.push({
        id: `tip-${++tipId}`,
        type: 'restock',
        title: '主通道补货优先',
        description: `${mainPathRestock.map(s => s.name).join('、')} 位于主通道，建议优先补货避免影响客流`,
        targetStallIds: mainPathRestock.map(s => s.id),
        impact: 'medium',
      });
    }
    tips.push({
      id: `tip-${++tipId}`,
      type: 'restock',
      title: '优化补货路线',
      description: `按位置远近排序补货：${restockStalls.sort((a, b) => a.restockDistance - b.restockDistance).map(s => s.name).join(' → ')}`,
      targetStallIds: restockStalls.sort((a, b) => a.restockDistance - b.restockDistance).map(s => s.id),
      impact: 'medium',
    });
  }

  triggeredEvents.forEach(event => {
    if (event.resolved) {
      tips.push({
        id: `tip-${++tipId}`,
        type: 'event',
        title: '已处理事件',
        description: `${stalls.find(s => s.id === event.stallId)?.name || '摊位'}：${event.description}`,
        targetStallIds: event.stallId ? [event.stallId] : undefined,
        impact: 'low',
      });
    } else {
      const stall = stalls.find(s => s.id === event.stallId);
      tips.push({
        id: `tip-${++tipId}`,
        type: 'event',
        title: '注意突发事件',
        description: `${stall?.name || '摊位'}：${event.description}`,
        targetStallIds: event.stallId ? [event.stallId] : undefined,
        impact: event.penaltyTime && event.penaltyTime >= 10 ? 'high' : 'medium',
      });
    }
  });

  if (untriggeredEvents.length > 0) {
    tips.push({
      id: `tip-${++tipId}`,
      type: 'warning',
      title: '后续可能有突发事件',
      description: `本关还有 ${untriggeredEvents.length} 个潜在事件，请关注事件面板及时处理`,
      impact: 'medium',
    });
  }

  const criticalEvents = triggeredEvents
    .filter(e => e.type === 'late_owner' || e.type === 'low_stock' || e.type === 'hot_category')
    .map(e => e.id);

  const summary = generatePlanSummary(tips);

  return {
    priorityStalls,
    suggestedRestockOrder,
    criticalEvents,
    tips,
    summary,
  };
};

const generatePlanSummary = (tips: PlanTip[]): string => {
  const priorityCount = tips.filter(t => t.type === 'priority' || t.type === 'warning').length;
  const restockCount = tips.filter(t => t.type === 'restock').length;
  const eventCount = tips.filter(t => t.type === 'event').length;
  const highImpactCount = tips.filter(t => t.impact === 'high').length;

  const parts: string[] = [];
  if (highImpactCount > 0) {
    parts.push(`有 ${highImpactCount} 项高优先级建议`);
  }
  if (priorityCount > 0) {
    parts.push(`${priorityCount} 项摊位排序提示`);
  }
  if (restockCount > 0) {
    parts.push(`${restockCount} 项补货路线建议`);
  }
  if (eventCount > 0) {
    parts.push(`${eventCount} 项事件提醒`);
  }

  return parts.join('，') + '。合理安排可获得更高评分！';
};

export const evaluatePlanReference = (
  plan: DispatchPlan,
  stallOrder: string[],
  restockRoute: RestockStep[],
  events: GameEvent[],
  planViewed: boolean
): PlanReference => {
  let keyObjectivesMet = 0;
  let totalKeyObjectives = 0;

  const priorityStallsFollowed = checkPriorityStallsFollowed(plan.priorityStalls, stallOrder);
  totalKeyObjectives++;
  if (priorityStallsFollowed) keyObjectivesMet++;

  const restockOrderFollowed = checkRestockOrderFollowed(plan.suggestedRestockOrder, restockRoute);
  if (plan.suggestedRestockOrder.length > 0) {
    totalKeyObjectives++;
    if (restockOrderFollowed) keyObjectivesMet++;
  }

  const eventsHandled = checkEventsHandled(plan.criticalEvents, events);
  if (plan.criticalEvents.length > 0) {
    totalKeyObjectives++;
    if (eventsHandled) keyObjectivesMet++;
  }

  return {
    planViewed,
    priorityStallsFollowed,
    restockOrderFollowed,
    eventsHandled,
    keyObjectivesMet,
    totalKeyObjectives,
  };
};

const checkPriorityStallsFollowed = (priorityStalls: string[], stallOrder: string[]): boolean => {
  if (priorityStalls.length === 0) return true;

  const halfPoint = Math.floor(stallOrder.length / 2);
  const highPriorityStalls = priorityStalls.slice(0, Math.ceil(priorityStalls.length / 2));

  let followedCount = 0;
  highPriorityStalls.forEach(stallId => {
    const index = stallOrder.indexOf(stallId);
    if (index < halfPoint) followedCount++;
  });

  return followedCount >= highPriorityStalls.length * 0.6;
};

const checkRestockOrderFollowed = (suggestedOrder: string[], restockRoute: RestockStep[]): boolean => {
  if (suggestedOrder.length <= 1) return true;

  const actualOrder = restockRoute.map(r => r.stallId);
  let matches = 0;

  for (let i = 0; i < suggestedOrder.length - 1; i++) {
    const current = suggestedOrder[i];
    const next = suggestedOrder[i + 1];
    const currentIndex = actualOrder.indexOf(current);
    const nextIndex = actualOrder.indexOf(next);
    if (currentIndex !== -1 && nextIndex !== -1 && currentIndex < nextIndex) {
      matches++;
    }
  }

  return matches >= (suggestedOrder.length - 1) * 0.5;
};

const checkEventsHandled = (criticalEventIds: string[], events: GameEvent[]): boolean => {
  if (criticalEventIds.length === 0) return true;

  const triggeredCriticalIds = criticalEventIds.filter(id => {
    const event = events.find(e => e.id === id);
    return event?.triggered;
  });

  if (triggeredCriticalIds.length === 0) return true;

  const resolvedCount = triggeredCriticalIds.filter(id => {
    const event = events.find(e => e.id === id);
    return event?.resolved;
  }).length;

  return resolvedCount >= triggeredCriticalIds.length * 0.7;
};
